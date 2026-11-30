import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioEnvironment, createFallbackEnvironment } from './shaders/environmentMap';
import { createChromeMaterial } from './shaders/chromeMaterial';

interface KronosCrownProps {
  className?: string;
  'aria-label'?: string;
  quality?: 'low' | 'medium' | 'high';
  /** Scroll progress 0-1 for morphing through 4 states */
  morphProgress?: number;
  /** Current hour (0-23) for time-based reflections */
  currentHour?: number;
}

export function KronosCrown({
  className = '',
  'aria-label': ariaLabel = 'Kronos liquid chrome crown morphing through time',
  quality = 'high',
  morphProgress = 0,
  currentHour = 12,
}: KronosCrownProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const [state, setState] = useState<'molten' | 'forming' | 'polished' | 'still'>('molten');

  // Refs for frequently changing values - avoid rebuilding scene
  const morphProgressRef = useRef(morphProgress);
  const currentHourRef = useRef(currentHour);
  const stateRef = useRef(state);
  const timeColorTempRef = useRef({ warm: 0.7, cool: 0.8 });
  const stateParamsRef = useRef({
    displacementScale: 0.18,
    roughness: 0.35,
    metalness: 0.9,
    iridescence: 0.6,
    envMapIntensity: 1.8,
    rotationSpeed: 0.12,
    noiseSpeed: 0.6,
    vertexNoise: true,
  });
  const tempColorRef = useRef(new THREE.Color());

  // Update refs when props change (without triggering effect)
  useEffect(() => {
    morphProgressRef.current = morphProgress;
  }, [morphProgress]);

  useEffect(() => {
    currentHourRef.current = currentHour;
  }, [currentHour]);

  // Determine state from morphProgress
  useEffect(() => {
    if (morphProgress < 0.25) setState('molten');
    else if (morphProgress < 0.5) setState('forming');
    else if (morphProgress < 0.75) setState('polished');
    else setState('still');
  }, [morphProgress]);

  // State-specific parameters - update ref when state changes
  useEffect(() => {
    switch (state) {
      case 'molten':
        stateParamsRef.current = {
          displacementScale: 0.18,
          roughness: 0.35,
          metalness: 0.9,
          iridescence: 0.6,
          envMapIntensity: 1.8,
          rotationSpeed: 0.12,
          noiseSpeed: 0.6,
          vertexNoise: true,
        };
        break;
      case 'forming':
        stateParamsRef.current = {
          displacementScale: 0.1,
          roughness: 0.18,
          metalness: 0.95,
          iridescence: 0.75,
          envMapIntensity: 2.0,
          rotationSpeed: 0.08,
          noiseSpeed: 0.35,
          vertexNoise: true,
        };
        break;
      case 'polished':
        stateParamsRef.current = {
          displacementScale: 0.03,
          roughness: 0.05,
          metalness: 1.0,
          iridescence: 0.9,
          envMapIntensity: 2.3,
          rotationSpeed: 0.04,
          noiseSpeed: 0.15,
          vertexNoise: true,
        };
        break;
      case 'still':
        stateParamsRef.current = {
          displacementScale: 0.01,
          roughness: 0.02,
          metalness: 1.0,
          iridescence: 0.95,
          envMapIntensity: 2.5,
          rotationSpeed: 0.01,
          noiseSpeed: 0.05,
          vertexNoise: false,
        };
        break;
    }
    stateRef.current = state;
  }, [state]);

  // Time-based color temperature (cold dawn, bright noon, dark studio at night)
  useEffect(() => {
    const hour = currentHour;
    if (hour >= 5 && hour < 8) timeColorTempRef.current = { warm: 0.3, cool: 1.0 }; // cold dawn
    else if (hour >= 8 && hour < 17) timeColorTempRef.current = { warm: 0.7, cool: 0.8 }; // bright noon
    else if (hour >= 17 && hour < 21) timeColorTempRef.current = { warm: 0.9, cool: 0.6 }; // evening
    else timeColorTempRef.current = { warm: 0.2, cool: 1.0 }; // dark studio night
  }, [currentHour]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 700px)').matches;

    const qualityPresets = {
      low: { pixelRatio: 1.0, subdivisions: 4, ringSegments: 80 },
      medium: { pixelRatio: 1.4, subdivisions: 5, ringSegments: 120 },
      high: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.8), subdivisions: 6, ringSegments: 160 },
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
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 6.5);

    // Environment map
    const envMap = createStudioEnvironment(renderer) ?? createFallbackEnvironment();
    if (envMap) scene.environment = envMap;

    // Crown geometry - torus knot for crown-like shape
    const geometry = new THREE.TorusKnotGeometry(1.2, 0.35, 180, 24, 3, 4);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const original = position.array.slice() as Float32Array;

    // Normalize positions for displacement reference
    const normalizedPositions = new Float32Array(original.length);
    for (let i = 0; i < original.length; i += 3) {
      const len = Math.sqrt(original[i]**2 + original[i+1]**2 + original[i+2]**2);
      if (len > 0) {
        normalizedPositions[i] = original[i] / len;
        normalizedPositions[i+1] = original[i+1] / len;
        normalizedPositions[i+2] = original[i+2] / len;
      }
    }
    geometry.setAttribute('normalized', new THREE.BufferAttribute(normalizedPositions, 3));

    // Initial material with default params
    const initialParams = stateParamsRef.current;
    const material = createChromeMaterial(envMap!, {
      iridescence: initialParams.iridescence,
      envMapIntensity: initialParams.envMapIntensity,
      roughness: initialParams.roughness,
      metalness: initialParams.metalness,
      displacementScale: reduced ? initialParams.displacementScale * 0.5 : initialParams.displacementScale,
    });

    const crown = new THREE.Mesh(geometry, material);
    scene.add(crown);

    // Outer ring (watch bezel style)
    const ringGeometry = new THREE.TorusGeometry(1.85, 0.025, 8, preset.ringSegments);
    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xF2F4F7,
      metalness: 1,
      roughness: 0.08,
      envMap,
      envMapIntensity: 1.8,
      iridescence: 0.7,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [100, 500],
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    // Inner ring
    const innerRingGeometry = new THREE.TorusGeometry(1.55, 0.012, 6, 120);
    const innerRingMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xC9CDD3,
      metalness: 1,
      roughness: 0.12,
      envMap,
      envMapIntensity: 1.5,
      iridescence: 0.5,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeometry, innerRingMaterial);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.rotation.z = 0.3;
    scene.add(innerRing);

    // Accent highlight ring
    const accentRingGeometry = new THREE.TorusGeometry(2.1, 0.006, 5, 100);
    const accentRingMaterial = new THREE.MeshBasicMaterial({
      color: 0xDDE8FF,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const accentRing = new THREE.Mesh(accentRingGeometry, accentRingMaterial);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.rotation.y = 0.5;
    scene.add(accentRing);

    // Particles for molten state
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 300;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);
    const particleAlphas = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.5 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
      particleSizes[i] = Math.random() * 2 + 0.5;
      particleAlphas[i] = Math.random() * 0.5 + 0.1;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
    particleGeometry.setAttribute('alpha', new THREE.BufferAttribute(particleAlphas, 1));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xDDE8FF,
      size: 1,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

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
    let lastMorphProgress = morphProgress;

    const render = () => {
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();

      // Smooth pointer following
      pointer.x += (pointer.tx - pointer.x) * 0.03;
      pointer.y += (pointer.ty - pointer.y) * 0.03;

      // Smooth morph progress interpolation
      lastMorphProgress += (morphProgressRef.current - lastMorphProgress) * 0.05;

      // Interpolate material params based on morph progress
      const params = {
        displacementScale: THREE.MathUtils.lerp(0.18, 0.01, lastMorphProgress),
        roughness: THREE.MathUtils.lerp(0.35, 0.02, lastMorphProgress),
        metalness: THREE.MathUtils.lerp(0.9, 1.0, lastMorphProgress),
        iridescence: THREE.MathUtils.lerp(0.6, 0.95, lastMorphProgress),
        envMapIntensity: THREE.MathUtils.lerp(1.8, 2.5, lastMorphProgress),
      };

      // Apply time-based color temperature - reuse tempColorRef
      tempColorRef.current.setHSL(0.58, 0.1, 0.5 + timeColorTempRef.current.warm * 0.3);
      (material as THREE.ShaderMaterial).uniforms.uTimeColor.value = tempColorRef.current;

      // Vertex displacement
      const stateParams = stateParamsRef.current;
      if (stateParams.vertexNoise || lastMorphProgress < 0.7) {
        const p = geometry.attributes.position as THREE.BufferAttribute;
        const norm = geometry.attributes.normalized as THREE.BufferAttribute;
        const speed = reduced ? 0.05 : stateParams.noiseSpeed;
        const dispScale = reduced ? params.displacementScale * 0.5 : params.displacementScale;

        (material as THREE.ShaderMaterial).uniforms.uDisplacementScale.value = dispScale;
        (material as THREE.ShaderMaterial).uniforms.uTime.value = t;
        (material as THREE.ShaderMaterial).uniforms.uRoughness.value = params.roughness;
        (material as THREE.ShaderMaterial).uniforms.uMetalness.value = params.metalness;
        (material as THREE.ShaderMaterial).uniforms.uIridescence.value = params.iridescence;
        (material as THREE.ShaderMaterial).uniforms.uEnvMapIntensity.value = params.envMapIntensity;

        for (let i = 0; i < p.count; i++) {
          const ix = i * 3;
          const ox = original[ix];
          const oy = original[ix + 1];
          const oz = original[ix + 2];
          const nx = norm.array[ix];
          const ny = norm.array[ix + 1];
          const nz = norm.array[ix + 2];

          // Multi-octave noise for organic liquid motion
          const n1 = Math.sin(nx * 2.5 + t * speed) * Math.cos(ny * 2.8 - t * 0.3);
          const n2 = Math.sin(nz * 3.2 - t * 0.4 + nx * 1.5);
          const n3 = Math.sin((nx + ny) * 2.0 + t * 0.25) * Math.cos((ny + nz) * 2.3 - t * 0.2);

          // Morph from chaotic to calm
          const morphFactor = 1 - lastMorphProgress;
          const wave = 1 + morphFactor * (0.15 * n1 + 0.06 * n2 + 0.035 * n3);

          p.setXYZ(i, ox * wave, oy * wave, oz * wave);
        }
        p.needsUpdate = true;
        geometry.computeVertexNormals();
      }

      // Crown rotation with pointer influence
      const baseRotY = t * (reduced ? 0.015 : stateParams.rotationSpeed);
      const baseRotX = Math.sin(t * 0.12) * 0.08 * (1 - lastMorphProgress * 0.7);
      const baseRotZ = Math.sin(t * 0.09) * 0.04 * (1 - lastMorphProgress * 0.7);

      crown.rotation.y = baseRotY + pointer.x * 0.15 * (1 - lastMorphProgress * 0.5);
      crown.rotation.x = baseRotX + pointer.y * 0.1 * (1 - lastMorphProgress * 0.5);
      crown.rotation.z = baseRotZ + pointer.x * 0.03 * (1 - lastMorphProgress * 0.5);

      // Ring rotations
      ring.rotation.z = t * (reduced ? 0.005 : 0.025) * (1 - lastMorphProgress * 0.6);
      ring.rotation.y = pointer.x * 0.04;
      innerRing.rotation.z = -t * (reduced ? 0.003 : 0.018) * (1 - lastMorphProgress * 0.6);
      accentRing.rotation.z = t * (reduced ? 0.002 : 0.012);

      // Particles - only visible in molten/forming states
      if (lastMorphProgress < 0.6) {
        const particlePositions = particleGeometry.attributes.position as THREE.BufferAttribute;
        const fadeFactor = 1 - lastMorphProgress / 0.6;

        particleMaterial.opacity = 0.6 * fadeFactor;

        for (let i = 0; i < particleCount; i++) {
          const ix = i * 3;
          // Slow orbital motion
          particlePositions.array[ix] *= 1.0001;
          particlePositions.array[ix + 1] *= 1.0001;
          particlePositions.array[ix + 2] *= 1.0001;

          // Fade out
          const dist = Math.sqrt(
            particlePositions.array[ix]**2 +
            particlePositions.array[ix + 1]**2 +
            particlePositions.array[ix + 2]**2
          );
          if (dist > 4) {
            particlePositions.array[ix] *= 0.5;
            particlePositions.array[ix + 1] *= 0.5;
            particlePositions.array[ix + 2] *= 0.5;
          }
        }
        particlePositions.needsUpdate = true;
        particles.rotation.y = t * 0.02;
        particles.rotation.x = t * 0.01;
      } else {
        particleMaterial.opacity = 0;
      }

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
      particleGeometry.dispose();
      particleMaterial.dispose();
      envMap?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [quality]); // Only rebuild when quality changes

  if (webglError) {
    return (
      <div
        className={`kronos-crown webgl-fallback ${className}`}
        role="img"
        aria-label={ariaLabel}
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at 45% 42%, #F2F4F7 0%, #9AA0A8 15%, #3A3E44 35%, transparent 70%)',
        }}
      />
    );
  }

  return (
    <div
      className={`kronos-crown ${className}`}
      ref={mountRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%' }}
    />
  );
}