import { createContext, useContext, useEffect, useRef, useState, type ReactNode, useCallback } from 'react';
import * as THREE from 'three';
import { loadStudioHDRI, createFallbackEnvironment } from './loaders/hdriLoader';
import { detectDeviceCapabilities, getQualityPreset, qualityPresets, type DeviceCapabilities, type QualityPreset } from './adaptiveQuality';

interface ThreeContextValue {
  renderer: THREE.WebGLRenderer | null;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  envMap: THREE.Texture | null;
  webglError: boolean;
  quality: 'low' | 'medium' | 'high';
  preset: QualityPreset;
  capabilities: DeviceCapabilities;
  registerCanvas: (canvas: HTMLCanvasElement, options: {
    quality: 'low' | 'medium' | 'high';
    cameraPosition?: THREE.Vector3;
    fov?: number;
    priority?: number;
  }) => void;
  unregisterCanvas: (canvas: HTMLCanvasElement) => void;
  setSize: (canvas: HTMLCanvasElement, width: number, height: number) => void;
  requestRender: (canvas: HTMLCanvasElement, renderFn: () => void) => void;
  cancelRender: (canvas: HTMLCanvasElement) => void;
  setAnimateObjects: (canvas: HTMLCanvasElement, animateFn: () => void) => void;
  setVisibility: (canvas: HTMLCanvasElement, visible: boolean) => void;
  setQuality: (quality: 'low' | 'medium' | 'high') => void;
}

const ThreeContext = createContext<ThreeContextValue | null>(null);

interface ThreeProviderProps {
  children: ReactNode;
  quality?: 'low' | 'medium' | 'high' | 'auto';
  adaptiveQuality?: boolean;
}

interface RegisteredCanvas {
  canvas: HTMLCanvasElement;
  renderFn: () => void;
  animateFn?: () => void;
  frameId: number | null;
  width: number;
  height: number;
  camera: THREE.PerspectiveCamera;
  scene: THREE.Scene;
  quality: 'low' | 'medium' | 'high';
  priority: number;
  visible: boolean;
  lastRenderTime: number;
}

let contextLossRecoveryAttempts = 0;
const MAX_CONTEXT_LOSS_RECOVERY_ATTEMPTS = 3;

export function ThreeProvider({ children, quality = 'auto', adaptiveQuality = true }: ThreeProviderProps) {
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [currentQuality, setCurrentQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [currentPreset, setCurrentPreset] = useState<QualityPreset>(qualityPresets.medium as QualityPreset);
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() => detectDeviceCapabilities());
  const registeredCanvases = useRef<Map<HTMLCanvasElement, RegisteredCanvas>>(new Map());
  const mainSceneRef = useRef<THREE.Scene | null>(null);
  const mainCameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const renderLoopRef = useRef<number | null>(null);
  const isInitialized = useRef(false);
  const frameCountRef = useRef(0);
  const contextLossTimerRef = useRef<number | null>(null);

  // Detect capabilities and set quality on mount
  useEffect(() => {
    if (adaptiveQuality) {
      const caps = detectDeviceCapabilities();
      setCapabilities(caps);
      const resolvedQuality = getQualityPreset(caps, quality);
      setCurrentQuality(resolvedQuality);
      setCurrentPreset(qualityPresets[resolvedQuality] as QualityPreset);
    } else {
      const resolvedQuality = quality === 'auto' ? 'medium' : quality;
      setCurrentQuality(resolvedQuality);
      setCurrentPreset(qualityPresets[resolvedQuality] as QualityPreset);
    }
  }, [quality, adaptiveQuality]);

  // Initialize shared renderer, scene, camera
  useEffect(() => {
    if (isInitialized.current) return;

    const preset = currentPreset;

    let newRenderer: THREE.WebGLRenderer | null = null;
    let newScene: THREE.Scene | null = null;
    let newCamera: THREE.PerspectiveCamera | null = null;

    const initRenderer = () => {
      // Pre-check: verify WebGL is available before attempting renderer creation
      // This avoids Three.js internal errors in headless environments
      const testCanvas = document.createElement('canvas');
      const testGl = testCanvas.getContext('webgl2', { alpha: true }) || testCanvas.getContext('webgl', { alpha: true });
      if (!testGl) {
        // WebGL not available - silently set error state, no console spam
        setWebglError(true);
        return;
      }

      try {
        // Create scene and camera first (needed for cleanup in catch)
        newScene = new THREE.Scene();
        newCamera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        newCamera.position.set(0, 0, 5);

        mainSceneRef.current = newScene;
        mainCameraRef.current = newCamera;

        newRenderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: preset.antialias,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        });

        // Verify context was created successfully
        const gl = newRenderer.getContext();
        if (!gl) {
          throw new Error('WebGL context creation failed');
        }

        newRenderer.setPixelRatio(preset.pixelRatio);
        newRenderer.outputColorSpace = THREE.SRGBColorSpace;
        newRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        newRenderer.toneMappingExposure = preset.exposure;

        if (preset.shadowMap) {
          newRenderer.shadowMap.enabled = true;
          newRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
          newRenderer.shadowMap.autoUpdate = false; // Manual update for performance
        }

        setRenderer(newRenderer);
        setWebglError(false);
        contextLossRecoveryAttempts = 0;

        // Set up context loss/restoration handlers
        const canvas = newRenderer.domElement;
        canvas.addEventListener('webglcontextlost', handleContextLost);
        canvas.addEventListener('webglcontextrestored', handleContextRestored);

        // Load HDRI once
        const loadEnv = async () => {
          if (!newRenderer || !newScene) return;
          try {
            const result = await loadStudioHDRI(newRenderer);
            if (result.envMap) {
              newScene.environment = result.envMap;
              newScene.background = result.background ?? null;
              setEnvMap(result.envMap);
            } else {
              const fallback = createFallbackEnvironment(newRenderer);
              newScene.environment = fallback;
              setEnvMap(fallback);
            }
          } catch {
            const fallback = createFallbackEnvironment(newRenderer);
            if (newScene) newScene.environment = fallback;
            setEnvMap(fallback);
          }
        };
        loadEnv();

        // Optimized shared render loop with visibility culling
        const render = () => {
          renderLoopRef.current = requestAnimationFrame(render);
          if (!newRenderer) return;

          frameCountRef.current++;

          // Sort by priority (higher = more important)
          const entries = Array.from(registeredCanvases.current.entries())
            .filter(([, entry]) => entry.visible)
            .sort((a, b) => b[1].priority - a[1].priority);

          // Render each registered canvas
          entries.forEach(([, entry]) => {
            // Throttle low-priority canvases to 30fps when not in focus
            const now = performance.now();
            const targetFps = entry.priority > 50 ? 60 : 30;
            const frameInterval = 1000 / targetFps;

            if (now - entry.lastRenderTime >= frameInterval) {
              entry.lastRenderTime = now;
              try {
                entry.animateFn?.();
                newRenderer?.render(entry.scene, entry.camera);
              } catch (e) {
                console.warn('Render error for canvas:', e);
              }
            }
          });
        };
        render();

        isInitialized.current = true;
      } catch (error) {
        // Only log unexpected errors, not WebGL unavailability
        if (error instanceof Error && error.message !== 'WebGL not supported in this environment') {
          console.error('Three.js initialization failed:', error);
        }
        setWebglError(true);
        if (newRenderer) {
          try { newRenderer.dispose(); } catch {}
          newRenderer = null;
        }
        if (newScene) {
          try {
            newScene.traverse(obj => {
              if (obj instanceof THREE.Mesh) {
                obj.geometry.dispose();
                if (Array.isArray(obj.material)) {
                  obj.material.forEach(m => m.dispose());
                } else {
                  obj.material.dispose();
                }
              }
            });
          } catch {}
          newScene = null;
        }
        if (newCamera) {
          newCamera = null;
        }
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      console.warn('WebGL context lost');
      setWebglError(true);

      // Stop render loop
      if (renderLoopRef.current) {
        cancelAnimationFrame(renderLoopRef.current);
        renderLoopRef.current = null;
      }

      // Dispose renderer
      if (newRenderer) {
        try { newRenderer.dispose(); } catch {}
        newRenderer = null;
      }

      // Attempt recovery with exponential backoff
      attemptContextRecovery();
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored');
      contextLossRecoveryAttempts = 0;
      initRenderer();
    };

    const attemptContextRecovery = () => {
      if (contextLossRecoveryAttempts >= MAX_CONTEXT_LOSS_RECOVERY_ATTEMPTS) {
        console.error('Max WebGL context recovery attempts reached');
        return;
      }

      contextLossRecoveryAttempts++;
      const delay = Math.min(1000 * Math.pow(2, contextLossRecoveryAttempts - 1), 10000);

      contextLossTimerRef.current = window.setTimeout(() => {
        if (!isInitialized.current) return;
        initRenderer();
      }, delay);
    };

    initRenderer();

    return () => {
      if (renderLoopRef.current) {
        cancelAnimationFrame(renderLoopRef.current);
      }
      if (contextLossTimerRef.current) {
        clearTimeout(contextLossTimerRef.current);
      }
      const canvas = newRenderer?.domElement;
      if (canvas) {
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      }
      if (newRenderer) {
        newRenderer.dispose();
        newRenderer = null;
      }
      if (newScene && typeof newScene.traverse === 'function') {
        newScene.traverse(obj => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
        newScene = null;
      }
      if (newCamera) {
        newCamera = null;
      }
      envMap?.dispose();
      isInitialized.current = false;
      mainSceneRef.current = null;
      mainCameraRef.current = null;
    };
  }, [currentPreset]);

  const setQuality = useCallback((newQuality: 'low' | 'medium' | 'high') => {
    setCurrentQuality(newQuality);
    setCurrentPreset(qualityPresets[newQuality] as QualityPreset);

    // Update pixel ratio on existing renderer
    if (renderer) {
      renderer.setPixelRatio(qualityPresets[newQuality].pixelRatio);
      renderer.toneMappingExposure = qualityPresets[newQuality].exposure;

      // Update shadow map settings
      if (qualityPresets[newQuality].shadowMap) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      } else {
        renderer.shadowMap.enabled = false;
      }
    }

    // Re-register all canvases with new quality
    registeredCanvases.current.forEach((entry, _canvas) => {
      entry.quality = newQuality;
      // Recreate camera with new settings if needed
      entry.camera.aspect = entry.width / entry.height;
      entry.camera.updateProjectionMatrix();
    });
  }, [renderer]);

  const registerCanvas = useCallback((
    canvas: HTMLCanvasElement,
    options: { quality: 'low' | 'medium' | 'high'; cameraPosition?: THREE.Vector3; fov?: number; priority?: number }
  ) => {
    if (!renderer || !mainSceneRef.current || !mainCameraRef.current) return;

    const camera = mainCameraRef.current.clone();
    if (options.cameraPosition) camera.position.copy(options.cameraPosition);
    if (options.fov) camera.fov = options.fov;
    camera.updateProjectionMatrix();

    const scene = new THREE.Scene();
    scene.environment = mainSceneRef.current.environment;
    scene.background = mainSceneRef.current.background;

    const entry: RegisteredCanvas = {
      canvas,
      renderFn: () => {},
      frameId: null,
      width: canvas.clientWidth,
      height: canvas.clientHeight,
      camera,
      scene,
      quality: options.quality,
      priority: options.priority ?? 50,
      visible: true,
      lastRenderTime: 0,
    };
    registeredCanvases.current.set(canvas, entry);
  }, [renderer]);

  const unregisterCanvas = useCallback((canvas: HTMLCanvasElement) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      if (entry.frameId) cancelAnimationFrame(entry.frameId);
      entry.scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      registeredCanvases.current.delete(canvas);
    }
  }, []);

  const setSize = useCallback((canvas: HTMLCanvasElement, width: number, height: number) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.width = width;
      entry.height = height;
      entry.camera.aspect = width / height;
      entry.camera.updateProjectionMatrix();
    }
  }, []);

  const requestRender = useCallback((canvas: HTMLCanvasElement, renderFn: () => void) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.renderFn = renderFn;
    }
  }, []);

  const cancelRender = useCallback((canvas: HTMLCanvasElement) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry && entry.frameId) {
      cancelAnimationFrame(entry.frameId);
      entry.frameId = null;
    }
  }, []);

  const setAnimateObjects = useCallback((canvas: HTMLCanvasElement, animateFn: () => void) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.animateFn = animateFn;
    }
  }, []);

  const setVisibility = useCallback((canvas: HTMLCanvasElement, visible: boolean) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.visible = visible;
    }
  }, []);

  const value: ThreeContextValue = {
    renderer,
    scene: mainSceneRef.current,
    camera: mainCameraRef.current,
    envMap,
    webglError,
    quality: currentQuality,
    preset: currentPreset,
    capabilities,
    registerCanvas,
    unregisterCanvas,
    setSize,
    requestRender,
    cancelRender,
    setAnimateObjects,
    setVisibility,
    setQuality,
  };

  return (
    <ThreeContext.Provider value={value}>
      {children}
    </ThreeContext.Provider>
  );
}

export function useThree() {
  const context = useContext(ThreeContext);
  if (!context) {
    throw new Error('useThree must be used within a ThreeProvider');
  }
  return context;
}

export function useCanvas(options: {
  quality?: 'low' | 'medium' | 'high';
  cameraPosition?: THREE.Vector3;
  fov?: number;
  enabled?: boolean;
  priority?: number;
} = {}) {
  const {
    quality = 'medium',
    cameraPosition,
    fov,
    enabled = true,
    priority = 50
  } = options;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { registerCanvas, unregisterCanvas, setSize, renderer, setVisibility } = useThree();
  const [webglError, setWebglError] = useState(false);
  const mountedRef = useRef(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas || !renderer) return;

    try {
      const ctx = canvas.getContext('webgl2', { alpha: true }) || canvas.getContext('webgl', { alpha: true });
      if (!ctx) {
        setWebglError(true);
        return;
      }

      registerCanvas(canvas, { quality, cameraPosition, fov, priority });
      mountedRef.current = true;

      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          setSize(canvas, width, height);
        }
      });
      resizeObserver.observe(canvas);

      // IntersectionObserver for visibility culling
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            setVisibility(canvas, entry.isIntersecting);
          });
        },
        { rootMargin: '100px', threshold: 0.01 }
      );
      observerRef.current.observe(canvas);

      return () => {
        mountedRef.current = false;
        resizeObserver.disconnect();
        observerRef.current?.disconnect();
        unregisterCanvas(canvas);
      };
    } catch {
      setWebglError(true);
    }
  }, [enabled, quality, cameraPosition, fov, priority, renderer, registerCanvas, unregisterCanvas, setSize, setVisibility]);

  return { canvasRef, webglError };
}

export { detectDeviceCapabilities, getQualityPreset, qualityPresets, type DeviceCapabilities, type QualityPreset } from './adaptiveQuality';