import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { loadStudioHDRI, createFallbackEnvironment } from './loaders/hdriLoader';

interface ThreeContextValue {
  renderer: THREE.WebGLRenderer | null;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  envMap: THREE.Texture | null;
  webglError: boolean;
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
}

const ThreeContext = createContext<ThreeContextValue | null>(null);

interface ThreeProviderProps {
  children: ReactNode;
  quality?: 'low' | 'medium' | 'high';
}

interface RegisteredCanvas {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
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

export function ThreeProvider({ children, quality = 'medium' }: ThreeProviderProps) {
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);
  const [webglError, setWebglError] = useState(false);
  const registeredCanvases = useRef<Map<HTMLCanvasElement, RegisteredCanvas>>(new Map());
  const mainSceneRef = useRef<THREE.Scene | null>(null);
  const mainCameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const renderLoopRef = useRef<number | null>(null);
  const isInitialized = useRef(false);
  const frameCountRef = useRef(0);

  // Initialize shared renderer, scene, camera
  useEffect(() => {
    if (isInitialized.current) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isMobile = window.matchMedia?.('(max-width: 700px)').matches ?? window.innerWidth < 700;
    const effectiveQuality = prefersReduced || isMobile ? 'low' : quality;

    const qualityPresets = {
      low: { pixelRatio: 1.0, subdivisions: 24, antialias: false, shadowMap: false, maxPixelRatio: 1.0 },
      medium: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.4), subdivisions: 36, antialias: true, shadowMap: true, maxPixelRatio: 1.5 },
      high: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.6), subdivisions: 48, antialias: true, shadowMap: true, maxPixelRatio: 2.0 },
    };

    const preset = qualityPresets[effectiveQuality];

    // Shared scene and camera (created regardless of renderer success for cleanup safety)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 5);

    mainSceneRef.current = scene;
    mainCameraRef.current = camera;

    let newRenderer: THREE.WebGLRenderer | null = null;

    try {
      newRenderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: preset.antialias,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });

      // Verify context was created successfully
      const gl = typeof newRenderer.getContext === 'function' ? newRenderer.getContext() : null;
      if (typeof newRenderer.getContext === 'function' && !gl) {
        throw new Error('WebGL context creation failed');
      }

      newRenderer.setPixelRatio(preset.pixelRatio);
      newRenderer.outputColorSpace = THREE.SRGBColorSpace;
      newRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      newRenderer.toneMappingExposure = 1.0;

      if (preset.shadowMap) {
        newRenderer.shadowMap.enabled = true;
        newRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
        newRenderer.shadowMap.autoUpdate = false; // Manual update for performance
      }

      setRenderer(newRenderer);
      setWebglError(false);

      // Load HDRI once
      const loadEnv = async () => {
        if (!newRenderer) return;
        try {
          const result = await loadStudioHDRI(newRenderer);
          if (result.envMap) {
            scene.environment = result.envMap;
            scene.background = result.background ?? null;
            setEnvMap(result.envMap);
          } else {
            try {
              const fallback = createFallbackEnvironment(newRenderer);
              scene.environment = fallback;
              setEnvMap(fallback);
            } catch {
              // Direct lighting remains available when environment generation is unavailable.
            }
          }
        } catch {
          try {
            const fallback = createFallbackEnvironment(newRenderer);
            scene.environment = fallback;
            setEnvMap(fallback);
          } catch {
            // Direct lighting remains available when the HDRI or fallback cannot be created.
          }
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

        // Render main scene (for fallback/background) - only if needed
        // newRenderer.render(scene, camera); // Disabled - each canvas renders its own scene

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
              entry.renderer.render(entry.scene, entry.camera);
            } catch (e) {
              console.warn('Render error for canvas:', e);
            }
          }
        });
      };
      render();

      isInitialized.current = true;

      return () => {
        if (renderLoopRef.current) {
          cancelAnimationFrame(renderLoopRef.current);
        }
        if (newRenderer) {
          newRenderer.dispose();
        }
        const cleanupScene = mainSceneRef.current;
        if (cleanupScene && typeof cleanupScene.traverse === 'function') {
          cleanupScene.traverse(obj => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose();
              if (Array.isArray(obj.material)) {
                obj.material.forEach(m => m.dispose());
              } else {
                obj.material.dispose();
              }
            }
          });
        }
        envMap?.dispose();
        isInitialized.current = false;
        mainSceneRef.current = null;
        mainCameraRef.current = null;
      };
    } catch {
      setWebglError(true);
      if (newRenderer) {
        try { newRenderer.dispose(); } catch {}
      }
      try {
        scene.traverse(obj => {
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
    }
  }, [quality]);

  const registerCanvas = (
    canvas: HTMLCanvasElement,
    options: { quality: 'low' | 'medium' | 'high'; cameraPosition?: THREE.Vector3; fov?: number; priority?: number }
  ) => {
    if (!renderer || !mainSceneRef.current || !mainCameraRef.current) return;

    const camera = mainCameraRef.current.clone();
    const canvasRenderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: options.quality !== 'low',
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    const pixelRatio = options.quality === 'high'
      ? Math.min(window.devicePixelRatio || 1, 1.6)
      : options.quality === 'medium'
        ? Math.min(window.devicePixelRatio || 1, 1.4)
        : 1;
    canvasRenderer.setPixelRatio(pixelRatio);
    canvasRenderer.outputColorSpace = THREE.SRGBColorSpace;
    canvasRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    canvasRenderer.toneMappingExposure = 1;
    if (options.cameraPosition) camera.position.copy(options.cameraPosition);
    if (options.fov) camera.fov = options.fov;
    camera.updateProjectionMatrix();

    const scene = new THREE.Scene();
    scene.environment = mainSceneRef.current.environment;
    scene.background = mainSceneRef.current.background;

    const entry: RegisteredCanvas = {
      canvas,
      renderer: canvasRenderer,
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
    canvasRenderer.setSize(Math.max(1, entry.width), Math.max(1, entry.height), false);
    registeredCanvases.current.set(canvas, entry);
  };

  const unregisterCanvas = (canvas: HTMLCanvasElement) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      if (entry.frameId) cancelAnimationFrame(entry.frameId);
      entry.renderer.dispose();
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
  };

  const setSize = (canvas: HTMLCanvasElement, width: number, height: number) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.width = width;
      entry.height = height;
      entry.camera.aspect = width / height;
      entry.camera.updateProjectionMatrix();
      entry.renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    }
  };

  const requestRender = (canvas: HTMLCanvasElement, renderFn: () => void) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.renderFn = renderFn;
    }
  };

  const cancelRender = (canvas: HTMLCanvasElement) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry && entry.frameId) {
      cancelAnimationFrame(entry.frameId);
      entry.frameId = null;
    }
  };

  const setAnimateObjects = (canvas: HTMLCanvasElement, animateFn: () => void) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.animateFn = animateFn;
    }
  };

  const setVisibility = (canvas: HTMLCanvasElement, visible: boolean) => {
    const entry = registeredCanvases.current.get(canvas);
    if (entry) {
      entry.visible = visible;
    }
  };

  const value: ThreeContextValue = {
    renderer,
    scene: mainSceneRef.current,
    camera: mainCameraRef.current,
    envMap,
    webglError,
    registerCanvas,
    unregisterCanvas,
    setSize,
    requestRender,
    cancelRender,
    setAnimateObjects,
    setVisibility,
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

      const resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(entries => {
            for (const entry of entries) {
              const { width, height } = entry.contentRect;
              setSize(canvas, width, height);
            }
          })
        : null;
      resizeObserver?.observe(canvas);

      // IntersectionObserver for visibility culling
      if (typeof IntersectionObserver !== 'undefined') {
        observerRef.current = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              setVisibility(canvas, entry.isIntersecting);
            });
          },
          { rootMargin: '100px', threshold: 0.01 }
        );
        observerRef.current.observe(canvas);
      }

      return () => {
        mountedRef.current = false;
        resizeObserver?.disconnect();
        observerRef.current?.disconnect();
        unregisterCanvas(canvas);
      };
    } catch {
      setWebglError(true);
    }
  }, [enabled, quality, cameraPosition, fov, priority, renderer, registerCanvas, unregisterCanvas, setSize, setVisibility]);

  return { canvasRef, webglError };
}
