import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from './ThreeContext';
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { renderer, scene, envMap, registerCanvas, unregisterCanvas, setAnimateObjects, webglError: contextWebglError } = useThree();
  const [localWebglError, setLocalWebglError] = useState(false);
  const webglError = contextWebglError || localWebglError;
  const [state, setState] = useState<'molten' | 'forming' | 'polished' | 'still'>('molten');

  // Refs for frequently changing values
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
  const initializedRef = useRef(false);
  const disposeRefs = useRef({
    geometries: [] as THREE.BufferGeometry[],
    materials: [] as THREE.Material[],
  });

  // Scene object refs
  const crownMeshRef = useRef<THREE.Mesh | null>(null);
  const ringMeshRef = useRef<THREE.Mesh | null>(null);
  const innerRingMeshRef = useRef<THREE.Mesh | null>(null);
  const accentRingMeshRef = useRef<THREE.Mesh | null>(null);
  const particlesMeshRef = useRef<THREE.Points | null>(null);

  // Update refs when props change
  useEffect(() => { morphProgressRef.current = morphProgress; }, [morphProgress]);
  useEffect(() => { currentHourRef.current = currentHour; }, [currentHour]);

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

  // Time-based color temperature
  useEffect(() => {
    const hour = currentHour;
    if (hour >= 5 && hour < 8) timeColorTempRef.current = { warm: 0.3, cool: 1.0 };
    else if (hour >= 8 && hour < 17) timeColorTempRef.current = { warm: 0.7, cool: 0.8 };
    else if (hour >= 17 && hour < 21) timeColorTempRef.current = { warm: 0.9, cool: 0.6 };
    else timeColorTempRef.current = { warm: 0.2, cool: 1.0 };
  }, [currentHour]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || initializedRef.current) return;

    const ctx = canvas.getContext('webgl2', { alpha: true }) || canvas.getContext('webgl', { alpha: true });
    if (!ctx) {
      setLocalWebglError(true);
      return;
    }
    if (!renderer || !scene || !envMap) return;

    const mount = canvas.parentElement;
    if (!mount) return;

    if (webglError) return;

    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = window.matchMedia('(max-width: 700px)').matches;

      const qualityPresets = {
        low: { subdivisions: 2, ringSegments: 48 },
        medium: { subdivisions: 3, ringSegments: 80 },
        high: { subdivisions: 4, ringSegments: 120 },
      };

      const preset = small ? qualityPresets.low : (quality === 'high' ? qualityPresets.high : qualityPresets.medium);

      // Crown geometry - torus knot for crown-like shape with reduced subdivisions
      const geometry = new THREE.TorusKnotGeometry(1.2, 0.35, 120, 16, 3, 4);
      const position = geometry.attributes.position as THREE.BufferAttribute;

      // Normalize positions for displacement reference
      const original = position.array.slice() as Float32Array;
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

      // Add UV2 for noise texture coordinate
      const uv2 = new Float32Array(position.count * 2);
      for (let i = 0; i < position.count; i++) {
        const x = position.array[i * 3];
        const y = position.array[i * 3 + 1];
        const z = position.array[i * 3 + 2];
        uv2[i * 2] = Math.atan2(z, x) * 0.5 + 0.5;
        uv2[i * 2 + 1] = Math.asin(y / 1.5) * 0.5 + 0.5;
      }
      geometry.setAttribute('uv2', new THREE.BufferAttribute(uv2, 2));

      disposeRefs.current.geometries.push(geometry);

      // Initial material with default params
      const initialParams = stateParamsRef.current;
      const material = createChromeMaterial(envMap!, {
        iridescence: initialParams.iridescence,
        envMapIntensity: initialParams.envMapIntensity,
        roughness: initialParams.roughness,
        metalness: initialParams.metalness,
        displacementScale: reduced ? initialParams.displacementScale * 0.5 : initialParams.displacementScale,
      });

      disposeRefs.current.materials.push(material);

      const crown = new THREE.Mesh(geometry, material);
      scene.add(crown);
      crownMeshRef.current = crown;

      // Outer ring (watch bezel style) - reduced segments
      const ringGeometry = new THREE.TorusGeometry(1.85, 0.025, 6, preset.ringSegments);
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
      ringMeshRef.current = ring;

      disposeRefs.current.geometries.push(ringGeometry);
      disposeRefs.current.materials.push(ringMaterial);

      // Inner ring - reduced segments
      const innerRingGeometry = new THREE.TorusGeometry(1.55, 0.012, 5, 60);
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
      innerRingMeshRef.current = innerRing;

      disposeRefs.current.geometries.push(innerRingGeometry);
      disposeRefs.current.materials.push(innerRingMaterial);

      // Accent highlight ring - reduced segments
      const accentRingGeometry = new THREE.TorusGeometry(2.1, 0.006, 4, 50);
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
      accentRingMeshRef.current = accentRing;

      disposeRefs.current.geometries.push(accentRingGeometry);
      disposeRefs.current.materials.push(accentRingMaterial);

      // Particles for molten state - significantly reduced
      const particleGeometry = new THREE.BufferGeometry();
      const particleCount = 100;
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
      particlesMeshRef.current = particles;

      disposeRefs.current.geometries.push(particleGeometry);
      disposeRefs.current.materials.push(particleMaterial);

      // Pointer interaction
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      const onLeave = () => {
        pointer.tx = 0;
        pointer.ty = 0;
      };
      const onTouch = (event: TouchEvent) => {
        if (event.touches.length > 0) {
          const touch = event.touches[0];
          const rect = canvas.getBoundingClientRect();
          pointer.tx = ((touch.clientX - rect.left) / rect.width - 0.5) * 2;
          pointer.ty = ((touch.clientY - rect.top) / rect.height - 0.5) * 2;
        }
      };
      canvas.addEventListener('pointermove', onPointer);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('touchmove', onTouch, { passive: true });
      canvas.addEventListener('touchend', onLeave);

      // Register canvas with animate function
      registerCanvas(canvas, { quality, priority: 70 });

      // Animation - GPU-driven displacement
      let lastMorphProgress = morphProgress;
      const clock = new THREE.Clock();

      const animate = () => {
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

        // Apply time-based color temperature
        tempColorRef.current.setHSL(0.58, 0.1, 0.5 + timeColorTempRef.current.warm * 0.3);
        (material as THREE.ShaderMaterial).uniforms.uTimeColor.value = tempColorRef.current;

        // Vertex displacement - GPU only, just update uniforms
        const stateParams = stateParamsRef.current;
        if (stateParams.vertexNoise || lastMorphProgress < 0.7) {
          const dispScale = reduced ? params.displacementScale * 0.5 : params.displacementScale;

          (material as THREE.ShaderMaterial).uniforms.uDisplacementScale.value = dispScale;
          (material as THREE.ShaderMaterial).uniforms.uTime.value = t;
          (material as THREE.ShaderMaterial).uniforms.uRoughness.value = params.roughness;
          (material as THREE.ShaderMaterial).uniforms.uMetalness.value = params.metalness;
          (material as THREE.ShaderMaterial).uniforms.uIridescence.value = params.iridescence;
          (material as THREE.ShaderMaterial).uniforms.uEnvMapIntensity.value = params.envMapIntensity;
        }

        // Crown rotation with pointer influence
        const baseRotY = t * (reduced ? 0.015 : stateParams.rotationSpeed);
        const baseRotX = Math.sin(t * 0.12) * 0.08 * (1 - lastMorphProgress * 0.7);
        const baseRotZ = Math.sin(t * 0.09) * 0.04 * (1 - lastMorphProgress * 0.7);

        if (crownMeshRef.current) {
          crownMeshRef.current.rotation.y = baseRotY + pointer.x * 0.15 * (1 - lastMorphProgress * 0.5);
          crownMeshRef.current.rotation.x = baseRotX + pointer.y * 0.1 * (1 - lastMorphProgress * 0.5);
          crownMeshRef.current.rotation.z = baseRotZ + pointer.x * 0.03 * (1 - lastMorphProgress * 0.5);
        }

        // Ring rotations
        if (ringMeshRef.current) {
          ringMeshRef.current.rotation.z = t * (reduced ? 0.005 : 0.025) * (1 - lastMorphProgress * 0.6);
          ringMeshRef.current.rotation.y = pointer.x * 0.04;
        }
        if (innerRingMeshRef.current) {
          innerRingMeshRef.current.rotation.z = -t * (reduced ? 0.003 : 0.018) * (1 - lastMorphProgress * 0.6);
        }
        if (accentRingMeshRef.current) {
          accentRingMeshRef.current.rotation.z = t * (reduced ? 0.002 : 0.012);
        }

        // Particles - only visible in molten/forming states, simplified
        if (particlesMeshRef.current) {
          if (lastMorphProgress < 0.6) {
            const fadeFactor = 1 - lastMorphProgress / 0.6;
            particleMaterial.opacity = 0.6 * fadeFactor;
            particlesMeshRef.current.rotation.y = t * 0.02;
            particlesMeshRef.current.rotation.x = t * 0.01;
          } else {
            particleMaterial.opacity = 0;
          }
        }
      };

      // Register animate function with ThreeContext
      setAnimateObjects(canvas, animate);

      initializedRef.current = true;

      // Cleanup
      return () => {
        canvas.removeEventListener('pointermove', onPointer);
        canvas.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('touchmove', onTouch);
        canvas.removeEventListener('touchend', onLeave);

        unregisterCanvas(canvas);

        // Dispose geometries
        disposeRefs.current.geometries.forEach(g => g.dispose());
        disposeRefs.current.geometries = [];

        // Dispose materials
        disposeRefs.current.materials.forEach(m => m.dispose());
        disposeRefs.current.materials = [];

        initializedRef.current = false;
      };
    } catch {
      // ThreeContext handles webglError state
    }
  }, [quality, envMap, renderer, scene, registerCanvas, unregisterCanvas]);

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
    <canvas
      className={`kronos-crown ${className}`}
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
