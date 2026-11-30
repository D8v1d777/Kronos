import * as THREE from 'three';
import { createStudioEnvironment } from '../shaders/environmentMap';
import { createChromeMaterial } from '../shaders/chromeMaterial';

export function createChromaticMatterScene(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement
): { scene: THREE.Scene; camera: THREE.Camera; animate: (t: number) => void; dispose: () => void } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 3.5);

  const envMap = createStudioEnvironment(renderer);
  if (envMap) scene.environment = envMap;

  // Group for prism-like structure
  const group = new THREE.Group();
  scene.add(group);

  // Main prism - icosahedron with dispersion
  const prismGeometry = new THREE.IcosahedronGeometry(0.95, 2);
  const prismMaterial = createChromeMaterial(envMap!, {
    iridescence: 0.95,
    envMapIntensity: 2.2,
    roughness: 0.03,
    metalness: 1.0,
    displacementScale: 0.05,
  });
  const prism = new THREE.Mesh(prismGeometry, prismMaterial);
  group.add(prism);

  // Spectral dispersion rings
  const ringCount = 5;
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < ringCount; i++) {
    const ringGeometry = new THREE.TorusGeometry(1.2 + i * 0.18, 0.006, 6, 120);
    const hue = (i / ringCount) * 360;
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(hue / 360, 0.7, 0.6),
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.set(
      Math.PI / 2 + i * 0.3,
      i * 0.5,
      i * 0.2
    );
    group.add(ring);
    rings.push(ring);
  }

  // Central core
  const coreGeometry = new THREE.SphereGeometry(0.35, 32, 32);
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.4,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  // Particle field
  const particleCount = 200;
  const particlesGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const colors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const radius = 1.5 + Math.random() * 1.0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
    sizes[i] = Math.random() * 2 + 0.5;
    const hue = Math.random();
    const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  group.add(particles);

  return {
    scene,
    camera,
    animate: (t: number) => {
      const speed = 0.25;
      group.rotation.y = t * speed * 0.5;
      group.rotation.x = Math.sin(t * 0.18) * 0.1;

      rings.forEach((ring, i) => {
        ring.rotation.z = t * speed * (0.3 + i * 0.1);
        ring.rotation.x = Math.PI / 2 + i * 0.3 + Math.sin(t * 0.5 + i) * 0.1;
      });

      core.scale.setScalar(1 + Math.sin(t * 2) * 0.1);
      core.material.opacity = 0.3 + Math.sin(t * 1.5) * 0.15;

      particles.rotation.y = -t * speed * 0.3;
      particles.rotation.x = Math.sin(t * 0.12) * 0.05;
    },
    dispose: () => {
      prismGeometry.dispose();
      prismMaterial.dispose();
      rings.forEach(r => {
        r.geometry.dispose();
        (r.material as THREE.Material).dispose();
      });
      coreGeometry.dispose();
      coreMaterial.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      envMap?.dispose();
    },
  };
}