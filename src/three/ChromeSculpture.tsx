import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioEnvironment, createFallbackEnvironment } from './shaders/environmentMap';
import { createChromeMaterial, createRingMaterial } from './shaders/chromeMaterial';

interface ChromeSculptureProps {
  className?: string;
  'aria-label'?: string;
  quality?: 'low' | 'medium' | 'high';
}

export function ChromeSculpture({
  className = '',
  'aria-label': ariaLabel = 'Animated liquid chrome sculpture',
  quality = 'high',
}: ChromeSculptureProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const tempColorRef = useRef(new THREE.Color());

  // Time-based color temperature
  const getTimeColorTemp = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 8) return { warm: 0.3, cool: 1.0 }; // cold dawn
    if (hour >= 8 && hour < 17) return { warm: 0.7, cool: 0.8 }; // bright noon
    if (hour >= 17 && hour < 21) return { warm: 0.9, cool: 0.6 }; // evening
    return { warm: 0.2, cool: 1.0 }; // dark studio night
  };
  const timeColorTempRef = useRef(getTimeColorTemp());

  // Update time color temp periodically
  useEffect(() => {
    const interval = setInterval(() => {
      timeColorTempRef.current = getTimeColorTemp();
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Detect capabilities
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 700px)').matches;

    // Quality presets
    const qualityPresets = {
      low: { pixelRatio: 1.0, subdivisions: 48, ringSegments: 120, shaderComplexity: 'low' },
      medium: { pixelRatio: 1.4, subdivisions: 72, ringSegments: 180, shaderComplexity: 'medium' },
      high: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.8), subdivisions: 112, ringSegments: 240, shaderComplexity: 'high' },
    };

    const preset = small ? qualityPresets.low : (quality === 'high' ? qualityPresets.high : qualityPresets.medium);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !small,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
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
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    // Environment map
    const envMap = createStudioEnvironment(renderer) ?? createFallbackEnvironment();
    if (envMap) scene.environment = envMap;

    // Main sculpture geometry - icosphere for more organic base
    const geometry = new THREE.IcosahedronGeometry(1.5, 8);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const original = position.array.slice() as Float32Array;

    const material = createChromeMaterial(envMap!, {
      iridescence: 0.88,
      envMapIntensity: 2.15,
      roughness: 0.055,
      metalness: 1.0,
      displacementScale: reduced ? 0.04 : 0.11,
    });

    const sculpture = new THREE.Mesh(geometry, material);
    scene.add(sculpture);

    // Outer ring
    const ringGeometry = new THREE.TorusGeometry(2.1, 0.01, 6, preset.ringSegments);
    const ringMaterial = createRingMaterial(envMap!, { iridescence: 0.68, color: '#b0c0dc' });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.set(1.15, 0.25, -0.3);
    ring.scale.set(1.15, 0.68, 1);
    scene.add(ring);

    // Inner ring
    const innerRingGeometry = new THREE.TorusGeometry(1.85, 0.005, 5, 160);
    const innerRingMaterial = new THREE.MeshBasicMaterial({
      color: '#c0cde8',
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeometry, innerRingMaterial);
    innerRing.rotation.set(0.5, 0.95, 0.25);
    scene.add(innerRing);

    // Secondary accent ring
    const accentRingGeometry = new THREE.TorusGeometry(2.4, 0.004, 4, 100);
    const accentRingMaterial = new THREE.MeshBasicMaterial({
      color: '#88aaff',
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    const accentRing = new THREE.Mesh(accentRingGeometry, accentRingMaterial);
    accentRing.rotation.set(-0.6, 0.4, 0.8);
    accentRing.scale.set(1, 0.5, 1);
    scene.add(accentRing);

    // Pointer interaction
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    mount.addEventListener('pointermove', onPointer);
    mount.addEventListener('pointerleave', onLeave);

    // Touch support
    const onTouch = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        const rect = mount.getBoundingClientRect();
        pointer.tx = ((touch.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.ty = ((touch.clientY - rect.top) / rect.height - 0.5) * 2;
      }
    };
    mount.addEventListener('touchmove', onTouch, { passive: true });
    mount.addEventListener('touchend', onLeave);

    // Animation
    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();

      // Smooth pointer following
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      // Apply time-based color temperature
      tempColorRef.current.setHSL(0.58, 0.1, 0.5 + timeColorTempRef.current.warm * 0.3);
      (material as THREE.ShaderMaterial).uniforms.uTimeColor.value = tempColorRef.current;

      // Vertex displacement animation
      const p = geometry.attributes.position as THREE.BufferAttribute;
      const speed = reduced ? 0.08 : 0.45;
      const dispScale = reduced ? 0.04 : 0.11;
      (material as THREE.ShaderMaterial).uniforms.uDisplacementScale.value = dispScale;
      (material as THREE.ShaderMaterial).uniforms.uTime.value = t;

      for (let i = 0; i < p.count; i++) {
        const ix = i * 3;
        const ox = original[ix];
        const oy = original[ix + 1];
        const oz = original[ix + 2];

        // Multi-octave noise for organic liquid motion
        const n1 = Math.sin(ox * 2.2 + t * speed) * Math.cos(oy * 2.5 - t * 0.28);
        const n2 = Math.sin(oz * 3.0 - t * 0.35 + ox * 1.4);
        const n3 = Math.sin((ox + oy) * 1.8 + t * 0.22) * Math.cos((oy + oz) * 2.1 - t * 0.18);
        const wave = 1 + 0.11 * n1 + 0.045 * n2 + 0.025 * n3;

        p.setXYZ(i, ox * wave, oy * wave, oz * wave);
      }
      p.needsUpdate = true;
      geometry.computeVertexNormals();

      // Sculpture rotation with pointer influence
      const baseRotY = t * (reduced ? 0.025 : 0.09);
      const baseRotX = Math.sin(t * 0.18) * 0.1;
      const baseRotZ = Math.sin(t * 0.14) * 0.05;

      sculpture.rotation.y = baseRotY + pointer.x * 0.25;
      sculpture.rotation.x = baseRotX + pointer.y * 0.18;
      sculpture.rotation.z = baseRotZ + pointer.x * 0.04;

      // Ring rotations
      ring.rotation.z = -0.3 + t * (reduced ? 0.008 : 0.038);
      ring.rotation.x = 1.15 + pointer.y * 0.06;
      innerRing.rotation.y = 0.95 - t * (reduced ? 0.006 : 0.028);
      accentRing.rotation.x = -0.6 + t * (reduced ? 0.005 : 0.022);
      accentRing.rotation.z = 0.8 + pointer.x * 0.03;

      renderer.render(scene, camera);
    };
    render();

    // Resize handling
    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          window.innerWidth < 700 ? 1.0 : preset.pixelRatio
        )
      );
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    // Cleanup
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mount.removeEventListener('pointermove', onPointer);
      mount.removeEventListener('pointerleave', onLeave);
      mount.removeEventListener('touchmove', onTouch);
      mount.removeEventListener('touchend', onLeave);
      geometry.dispose();
      material.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      innerRingGeometry.dispose();
      innerRingMaterial.dispose();
      accentRingGeometry.dispose();
      accentRingMaterial.dispose();
      envMap?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [quality]);

  if (webglError) {
    return (
      <div
        className={`chrome-scene webgl-fallback ${className}`}
        role="img"
        aria-label={ariaLabel}
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at 45% 42%, #d9e0ec 0%, #747d8c 12%, #262b37 31%, transparent 65%)',
        }}
      />
    );
  }

  return (
    <div
      className={`chrome-scene ${className}`}
      ref={mountRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%' }}
    />
  );
}