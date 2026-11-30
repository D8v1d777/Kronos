import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createContactOrbitScene } from './miniScenes/contactOrbit';

interface ContactOrbitProps {
  quality?: 'low' | 'medium' | 'high';
}

export function ContactOrbit({ quality = 'high' }: ContactOrbitProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const small = window.matchMedia('(max-width: 700px)').matches;
    // const reduced = window.matchMedia('prefers-reduced-motion: reduce').matches; // reserved for future use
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
    const miniScene = createContactOrbitScene(renderer, canvas);

    // Animation loop
    let frame = 0;
    const clock = new THREE.Clock();
    const pointer = { x: 0, y: 0 };

    const render = () => {
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      miniScene.animate(t, pointer);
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
      resizeObserver.disconnect();
      miniScene.dispose();
      renderer.dispose();
    };
  }, [quality]);

  if (webglError) {
    return (
      <div
        className="contact-orbit webgl-fallback"
        aria-hidden="true"
        data-testid="contact-orbit"
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at 50% 50%, #1a1820 0%, #0a090c 60%, #040405 100%)',
        }}
      />
    );
  }

  return (
    <div
      className="contact-orbit"
      ref={mountRef}
      aria-hidden="true"
      data-testid="contact-orbit"
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}