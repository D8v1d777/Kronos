import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createFormStudyScene } from './miniScenes/formStudy';
import { createChromaticMatterScene } from './miniScenes/chromaticMatter';
import { createAfterimageScene } from './miniScenes/afterimage';

type MiniSceneType = 'art-form' | 'art-spectrum' | 'art-after';

interface ProjectMiniSceneProps {
  className: MiniSceneType;
  'aria-label': string;
  quality?: 'low' | 'medium' | 'high';
}

interface MiniScene {
  scene: THREE.Scene;
  camera: THREE.Camera;
  animate: (t: number) => void;
  dispose: () => void;
}

const sceneCreators: Record<MiniSceneType, (renderer: THREE.WebGLRenderer, canvas: HTMLCanvasElement) => MiniScene> = {
  'art-form': createFormStudyScene,
  'art-spectrum': createChromaticMatterScene,
  'art-after': createAfterimageScene,
};

export function ProjectMiniScene({
  className,
  'aria-label': ariaLabel,
  quality = 'high',
}: ProjectMiniSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglError, setWebglError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const small = window.matchMedia('(max-width: 700px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const preset = small
      ? { pixelRatio: 1.0, antialias: false }
      : { pixelRatio: Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.5 : 1.2), antialias: !small };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: preset.antialias,
        powerPreference: 'high-performance',
        canvas: canvasRef.current ?? undefined,
      });

      // Check if WebGL context was actually created
      const canvas = renderer.domElement;
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) {
        setWebglError(true);
        renderer.dispose();
        return;
      }
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(preset.pixelRatio);
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Create scene
    const canvas = renderer.domElement;
    const miniScene = sceneCreators[className](renderer, canvas);

    // Intersection Observer for render pooling
    let observer: IntersectionObserver;
    if (!reduced) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            setIsVisible(entry.isIntersecting);
          });
        },
        { rootMargin: '100px', threshold: 0 }
      );
      observer.observe(mount);
    } else {
      setIsVisible(true);
    }

    // Animation loop
    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      frame = requestAnimationFrame(render);
      if (!isVisible && !reduced) return;

      const t = clock.getElapsedTime();
      miniScene.animate(reduced ? 0 : t);
      renderer.render(miniScene.scene, miniScene.camera);
    };
    render();

    // Resize handling
    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      if ('aspect' in miniScene.camera) {
        (miniScene.camera as THREE.PerspectiveCamera).aspect = width / height;
      }
      if ('updateProjectionMatrix' in miniScene.camera) {
        (miniScene.camera as THREE.PerspectiveCamera).updateProjectionMatrix();
      }
      renderer.setSize(width, height);
      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          window.innerWidth < 700 ? 1.0 : preset.pixelRatio
        )
      );
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // Cleanup
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resizeObserver.disconnect();
      miniScene.dispose();
      renderer.dispose();
    };
  }, [className, quality]);

  if (webglError) {
    return (
      <div
        className="project-mini-scene webgl-fallback"
        role="img"
        aria-label={ariaLabel}
        style={{
          width: '100%',
          height: '100%',
          background: className === 'art-form'
            ? 'radial-gradient(ellipse at 48% 52%, #586274 0%, #242a34 24%, #101216 58%, #090a0c 100%)'
            : className === 'art-spectrum'
            ? 'radial-gradient(ellipse at 50% 50%, #24202e, #0a0b10 68%)'
            : 'radial-gradient(ellipse at 55% 45%, #353747, #111218 55%, #08090b)',
        }}
      />
    );
  }

  return (
    <div
      className="project-mini-scene"
      ref={mountRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}