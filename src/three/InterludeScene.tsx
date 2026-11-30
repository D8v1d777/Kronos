import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createInterludeScene } from './miniScenes/interlude';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface InterludeSceneProps {
  quality?: 'low' | 'medium' | 'high';
}

export function InterludeScene({ quality = 'high' }: InterludeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglError, setWebglError] = useState(false);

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

    const canvas = renderer.domElement;
    const miniScene = createInterludeScene(renderer, canvas);

    // Animation loop driven by scroll progress
    let frame = 0;
    const clock = new THREE.Clock();
    let scrollProgress = 0;

    const render = () => {
      frame = requestAnimationFrame(render);
      clock.getElapsedTime(); // keep clock running for internal timing
      miniScene.animate(scrollProgress);
      renderer.render(miniScene.scene, miniScene.camera);
    };
    render();

    // ScrollTrigger to drive progress
    const st = ScrollTrigger.create({
      trigger: mount,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (!reduced) {
          scrollProgress = self.progress;
        }
      },
    });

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
      st.kill();
      resizeObserver.disconnect();
      miniScene.dispose();
      renderer.dispose();
    };
  }, [quality]);

  if (webglError) {
    return (
      <div
        className="interlude-scene webgl-fallback"
        aria-hidden="true"
        data-testid="interlude-scene"
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at 50% 50%, #1a1a2e 0%, #0a0a12 60%, #040408 100%)',
        }}
      />
    );
  }

  return (
    <div
      className="interlude-scene"
      ref={mountRef}
      aria-hidden="true"
      data-testid="interlude-scene"
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}