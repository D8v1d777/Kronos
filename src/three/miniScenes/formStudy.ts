import * as THREE from 'three';
import { createStudioEnvironment } from '../shaders/environmentMap';
import { createChromeMaterial } from '../shaders/chromeMaterial';

export function createFormStudyScene(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement
): { scene: THREE.Scene; camera: THREE.Camera; animate: (t: number) => void; dispose: () => void } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 3.5);

  const envMap = createStudioEnvironment(renderer);
  if (envMap) scene.environment = envMap;

  // Twisted torus knot - tension geometry
  const geometry = new THREE.TorusKnotGeometry(0.85, 0.22, 180, 24, 3, 4);
  const material = createChromeMaterial(envMap!, {
    iridescence: 0.85,
    envMapIntensity: 2.0,
    roughness: 0.05,
    metalness: 1.0,
    displacementScale: 0.08,
  });

  const knot = new THREE.Mesh(geometry, material);
  scene.add(knot);

  // Edge highlight ring
  const ringGeometry = new THREE.TorusGeometry(1.15, 0.008, 8, 200);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  // Inner glow sphere
  const glowGeometry = new THREE.SphereGeometry(0.55, 32, 32);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: '#88aaff',
    transparent: true,
    opacity: 0.1,
    side: THREE.BackSide,
  });
  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  scene.add(glow);

  return {
    scene,
    camera,
    animate: (t: number) => {
      const speed = 0.35;
      knot.rotation.y = t * speed * 0.6;
      knot.rotation.x = Math.sin(t * 0.25) * 0.15;
      knot.rotation.z = t * speed * 0.3;
      ring.rotation.z = -t * speed * 0.4;
      glow.scale.setScalar(1 + Math.sin(t * 1.5) * 0.05);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      glowGeometry.dispose();
      glowMaterial.dispose();
      envMap?.dispose();
    },
  };
}