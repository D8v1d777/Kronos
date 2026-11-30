import * as THREE from 'three';
import { createStudioEnvironment } from '../shaders/environmentMap';
import { createChromeMaterial } from '../shaders/chromeMaterial';

export function createContactOrbitScene(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement
): { scene: THREE.Scene; camera: THREE.Camera; animate: (t: number, pointer: { x: number; y: number }) => void; dispose: () => void } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 4);

  const envMap = createStudioEnvironment(renderer);
  if (envMap) scene.environment = envMap;

  const group = new THREE.Group();
  scene.add(group);

  // Central attractor - the core
  const coreGeometry = new THREE.SphereGeometry(0.35, 48, 48);
  const coreMaterial = createChromeMaterial(envMap!, {
    iridescence: 0.95,
    envMapIntensity: 2.5,
    roughness: 0.02,
    metalness: 1.0,
    displacementScale: 0.15,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  // Inner glow
  const innerGlowGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const innerGlowMaterial = new THREE.MeshBasicMaterial({
    color: '#88aaff',
    transparent: true,
    opacity: 0.15,
    side: THREE.BackSide,
  });
  const innerGlow = new THREE.Mesh(innerGlowGeometry, innerGlowMaterial);
  group.add(innerGlow);

  // Orbiting rings - multiple orbital paths
  const orbitCount = 4;
  const orbits: {
    mesh: THREE.Mesh;
    radius: number;
    speed: number;
    tilt: number;
    phase: number;
    particles: THREE.Points;
  }[] = [];

  for (let i = 0; i < orbitCount; i++) {
    const radius = 0.9 + i * 0.45;
    const ringGeometry = new THREE.TorusGeometry(radius, 0.006, 8, 120);
    const hue = 0.55 + i * 0.08;
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(hue, 0.6, 0.55),
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2 + (i % 2) * 0.4;
    group.add(ring);

    // Particles on this orbit
    const particleCount = 30;
    const particlesGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const alphas = new Float32Array(particleCount);
    const orbitIndices = new Float32Array(particleCount);

    for (let j = 0; j < particleCount; j++) {
      const angle = (j / particleCount) * Math.PI * 2;
      positions[j * 3] = Math.cos(angle) * radius;
      positions[j * 3 + 1] = (Math.random() - 0.5) * 0.1;
      positions[j * 3 + 2] = Math.sin(angle) * radius;
      sizes[j] = Math.random() * 1.5 + 0.8;
      alphas[j] = Math.random() * 0.5 + 0.3;
      orbitIndices[j] = i;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    particlesGeometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    particlesGeometry.setAttribute('orbitIndex', new THREE.BufferAttribute(orbitIndices, 1));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.025,
      color: '#ffffff',
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
      vertexColors: false,
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    group.add(particles);

    orbits.push({
      mesh: ring,
      radius,
      speed: 0.3 + i * 0.15,
      tilt: (i % 2) * 0.4,
      phase: i * 0.8,
      particles,
    });
  }

  // Atmospheric particle field
  const particleCount = 200;
  const atmoGeometry = new THREE.BufferGeometry();
  const atmoPositions = new Float32Array(particleCount * 3);
  const atmoSizes = new Float32Array(particleCount);
  const atmoAlphas = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const radius = 2.0 + Math.random() * 2.0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    atmoPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    atmoPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    atmoPositions[i * 3 + 2] = radius * Math.cos(phi);
    atmoSizes[i] = Math.random() * 1.5 + 0.5;
    atmoAlphas[i] = Math.random() * 0.3 + 0.05;
  }

  atmoGeometry.setAttribute('position', new THREE.BufferAttribute(atmoPositions, 3));
  atmoGeometry.setAttribute('size', new THREE.BufferAttribute(atmoSizes, 1));
  atmoGeometry.setAttribute('alpha', new THREE.BufferAttribute(atmoAlphas, 1));

  const atmoMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: '#ffffff',
    transparent: true,
    opacity: 0.4,
    sizeAttenuation: true,
  });
  const atmoParticles = new THREE.Points(atmoGeometry, atmoMaterial);
  group.add(atmoParticles);

  // Pointer tracking
  const pointer = { x: 0, y: 0 };
  const pointerTarget = { x: 0, y: 0 };

  const handlePointerMove = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerTarget.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerTarget.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const handleTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    pointerTarget.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    pointerTarget.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
  };

  canvas.addEventListener('mousemove', handlePointerMove);
  canvas.addEventListener('touchmove', handleTouchMove, { passive: true });

  return {
    scene,
    camera,
    animate: (t: number, _pointer: { x: number; y: number }) => {
      // Smooth pointer following
      pointer.x += (pointerTarget.x - pointer.x) * 0.08;
      pointer.y += (pointerTarget.y - pointer.y) * 0.08;

      // Core breathing animation
      core.rotation.y = t * 0.15;
      core.rotation.x = t * 0.08;
      coreMaterial.uniforms.uDisplacementScale.value = 0.1 + Math.sin(t * 1.5) * 0.05;

      innerGlow.scale.setScalar(1 + Math.sin(t * 2) * 0.08);
      innerGlowMaterial.opacity = 0.12 + Math.sin(t * 1.8) * 0.04;

      // Orbits animate
      orbits.forEach((orbit, i) => {
        // Rotate ring
        orbit.mesh.rotation.z = t * orbit.speed * 0.5;
        orbit.mesh.rotation.x = Math.PI / 2 + orbit.tilt + Math.sin(t * 0.5 + orbit.phase) * 0.15;

        // Animate particles along orbit
        const positions = orbit.particles.geometry.attributes.position;
        const count = positions.count;
        for (let j = 0; j < count; j++) {
          const angle = (j / count) * Math.PI * 2 + t * orbit.speed + orbit.phase;
          const radius = orbit.radius + Math.sin(t * 2 + j * 0.5) * 0.05;
          positions.setXYZ(j, Math.cos(angle) * radius, Math.sin(t * 0.7 + j * 0.3) * 0.15, Math.sin(angle) * radius);
        }
        positions.needsUpdate = true;
        (orbit.particles.material as THREE.PointsMaterial).opacity = 0.6 + Math.sin(t * 1.2 + i) * 0.15;
      });

      // Atmospheric particles subtle drift
      atmoParticles.rotation.y = t * 0.02;
      atmoParticles.rotation.x = Math.sin(t * 0.15) * 0.03;
      atmoMaterial.opacity = 0.3 + Math.sin(t * 0.8) * 0.1;

      // Camera follows pointer subtly
      camera.position.x = pointer.x * 0.3;
      camera.position.y = pointer.y * 0.2;
      camera.lookAt(0, 0, 0);
    },
    dispose: () => {
      canvas.removeEventListener('mousemove', handlePointerMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      coreGeometry.dispose();
      coreMaterial.dispose();
      innerGlowGeometry.dispose();
      innerGlowMaterial.dispose();
      orbits.forEach(o => {
        o.mesh.geometry.dispose();
        (o.mesh.material as THREE.Material).dispose();
        o.particles.geometry.dispose();
        (o.particles.material as THREE.Material).dispose();
      });
      atmoGeometry.dispose();
      atmoMaterial.dispose();
      envMap?.dispose();
    },
  };
}