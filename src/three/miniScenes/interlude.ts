import * as THREE from 'three';
import { createStudioEnvironment } from '../shaders/environmentMap';
import { createChromeMaterial } from '../shaders/chromeMaterial';

export function createInterludeScene(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement
): { scene: THREE.Scene; camera: THREE.Camera; animate: (progress: number) => void; dispose: () => void } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 4);

  const envMap = createStudioEnvironment(renderer);
  if (envMap) scene.environment = envMap;

  const group = new THREE.Group();
  scene.add(group);

  // Central sculptural form - morphing geometry
  const coreGeometry = new THREE.IcosahedronGeometry(0.8, 2);
  const coreMaterial = createChromeMaterial(envMap!, {
    iridescence: 0.85,
    envMapIntensity: 2.0,
    roughness: 0.04,
    metalness: 1.0,
    displacementScale: 0.12,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  // Orbiting satellite elements
  const satelliteCount = 6;
  const satellites: THREE.Mesh[] = [];
  for (let i = 0; i < satelliteCount; i++) {
    const size = 0.15 + Math.random() * 0.1;
    const satGeometry = new THREE.TorusKnotGeometry(size, size * 0.3, 64, 12, 2, 3);
    const satMaterial = createChromeMaterial(envMap!, {
      iridescence: 0.9,
      envMapIntensity: 2.5,
      roughness: 0.03,
      metalness: 1.0,
      displacementScale: 0.08,
    });
    const satellite = new THREE.Mesh(satGeometry, satMaterial);
    const radius = 1.8 + i * 0.15;
    const angle = (i / satelliteCount) * Math.PI * 2;
    satellite.position.set(
      Math.cos(angle) * radius,
      (Math.random() - 0.5) * 0.6,
      Math.sin(angle) * radius
    );
    group.add(satellite);
    satellites.push(satellite);
  }

  // Atmospheric particle field
  const particleCount = 300;
  const particlesGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const alphas = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const radius = 2.0 + Math.random() * 2.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
    sizes[i] = Math.random() * 2 + 0.5;
    alphas[i] = Math.random() * 0.4 + 0.1;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  particlesGeometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

  const particlesMaterial = new THREE.PointsMaterial({
    size: 0.03,
    color: '#ffffff',
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
    vertexColors: false,
  });
  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  group.add(particles);

  // Ring structure - refraction planes
  const ringCount = 3;
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < ringCount; i++) {
    const ringGeometry = new THREE.RingGeometry(1.5 + i * 0.4, 1.7 + i * 0.4, 64);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(0.6 - i * 0.05, 0.6, 0.5),
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2 + i * 0.15;
    group.add(ring);
    rings.push(ring);
  }

  return {
    scene,
    camera,
    animate: (progress: number) => {
      // progress goes 0 → 1 as user scrolls through interlude
      // const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic - reserved for future use

      // Core morphing
      core.rotation.y = progress * Math.PI * 2;
      core.rotation.x = Math.sin(progress * Math.PI * 4) * 0.3;
      core.scale.setScalar(1 + Math.sin(progress * Math.PI * 2) * 0.15);
      coreMaterial.uniforms.uDisplacementScale.value = 0.08 + Math.sin(progress * Math.PI * 4) * 0.04;

      // Satellites orbit at different speeds
      satellites.forEach((sat, i) => {
        const orbitSpeed = 0.5 + i * 0.15;
        const angle = progress * Math.PI * 2 * orbitSpeed + i * 0.8;
        const radius = 1.8 + i * 0.15;
        sat.position.x = Math.cos(angle) * radius;
        sat.position.z = Math.sin(angle) * radius;
        sat.position.y = Math.sin(progress * Math.PI * 3 + i) * 0.4;
        sat.rotation.y = progress * Math.PI * 4;
        sat.rotation.x = progress * Math.PI * 2;
      });

      // Rings rotate and fade based on progress
      rings.forEach((ring, i) => {
        ring.rotation.z = progress * Math.PI * (0.5 + i * 0.3);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.08 * (1 - progress * 0.7);
      });

      // Particles subtle drift
      particles.rotation.y = progress * 0.4;
      particles.rotation.x = Math.sin(progress * Math.PI) * 0.1;
      particlesMaterial.opacity = 0.5 * (1 - progress * 0.3);

      // Camera slight parallax
      camera.position.x = Math.sin(progress * Math.PI) * 0.2;
      camera.position.y = Math.cos(progress * Math.PI * 2) * 0.1;
      camera.lookAt(0, 0, 0);
    },
    dispose: () => {
      coreGeometry.dispose();
      coreMaterial.dispose();
      satellites.forEach(s => {
        s.geometry.dispose();
        (s.material as THREE.Material).dispose();
      });
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      rings.forEach(r => {
        r.geometry.dispose();
        (r.material as THREE.Material).dispose();
      });
      envMap?.dispose();
    },
  };
}