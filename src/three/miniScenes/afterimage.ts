import * as THREE from 'three';
import { createStudioEnvironment } from '../shaders/environmentMap';
import { createChromeMaterial } from '../shaders/chromeMaterial';

export function createAfterimageScene(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement
): { scene: THREE.Scene; camera: THREE.Camera; animate: (t: number) => void; dispose: () => void } {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 3.5);

  const envMap = createStudioEnvironment(renderer);
  if (envMap) scene.environment = envMap;

  // Group for ribbon structure
  const group = new THREE.Group();
  scene.add(group);

  // Main ribbon - curved tube
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.5, -0.5, 0),
    new THREE.Vector3(-0.5, 0.8, 0.3),
    new THREE.Vector3(0.5, -0.6, -0.2),
    new THREE.Vector3(1.5, 0.4, 0.4),
  ], false, 'centripetal', 0.5);

  const ribbonGeometry = new THREE.TubeGeometry(ribbonCurve, 120, 0.12, 8, false);
  const ribbonMaterial = createChromeMaterial(envMap!, {
    iridescence: 0.9,
    envMapIntensity: 2.1,
    roughness: 0.04,
    metalness: 1.0,
    displacementScale: 0.06,
  });
  const ribbon = new THREE.Mesh(ribbonGeometry, ribbonMaterial);
  group.add(ribbon);

  // Secondary ribbon (afterimage trail)
  const trailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.3, -0.3, -0.2),
    new THREE.Vector3(-0.3, 1.0, 0.1),
    new THREE.Vector3(0.7, -0.4, -0.4),
    new THREE.Vector3(1.7, 0.6, 0.2),
  ], false, 'centripetal', 0.5);

  const trailGeometry = new THREE.TubeGeometry(trailCurve, 100, 0.08, 6, false);
  const trailMaterial = new THREE.MeshPhysicalMaterial({
    color: '#88aaff',
    metalness: 0.8,
    roughness: 0.2,
    envMap,
    envMapIntensity: 1.5,
    iridescence: 0.7,
    transparent: true,
    opacity: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide,
  });
  const trail = new THREE.Mesh(trailGeometry, trailMaterial);
  group.add(trail);

  // Tertiary ribbon (fainter)
  const trail2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.1, -0.1, -0.4),
    new THREE.Vector3(-0.1, 1.2, -0.1),
    new THREE.Vector3(0.9, -0.2, -0.6),
    new THREE.Vector3(1.9, 0.8, 0),
  ], false, 'centripetal', 0.5);

  const trail2Geometry = new THREE.TubeGeometry(trail2Curve, 80, 0.05, 5, false);
  const trail2Material = new THREE.MeshPhysicalMaterial({
    color: '#ff88cc',
    metalness: 0.6,
    roughness: 0.3,
    envMap,
    envMapIntensity: 1.2,
    iridescence: 0.6,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
  });
  const trail2 = new THREE.Mesh(trail2Geometry, trail2Material);
  group.add(trail2);

  // Edge particles along ribbon
  const particleCount = 150;
  const particlesGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const alphas = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const point = ribbonCurve.getPoint(t);
    const tangent = ribbonCurve.getTangent(t);
    const offset = new THREE.Vector3()
      .crossVectors(tangent, new THREE.Vector3(0, 1, 0))
      .normalize()
      .multiplyScalar((Math.random() - 0.5) * 0.3);
    positions[i * 3] = point.x + offset.x;
    positions[i * 3 + 1] = point.y + offset.y;
    positions[i * 3 + 2] = point.z + offset.z;
    sizes[i] = Math.random() * 1.5 + 0.5;
    alphas[i] = Math.random() * 0.5 + 0.3;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  particlesGeometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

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

  return {
    scene,
    camera,
    animate: (t: number) => {
      const speed = 0.3;
      group.rotation.y = t * speed * 0.4;
      group.rotation.x = Math.sin(t * 0.22) * 0.15;
      group.rotation.z = Math.sin(t * 0.18) * 0.08;

      // Ribbon subtle wave - reserved for future shader-based vertex animation
      // const ribbonPositions = ribbonGeometry.attributes.position;

      trail.material.opacity = 0.25 + Math.sin(t * 1.2) * 0.1;
      trail2.material.opacity = 0.15 + Math.sin(t * 1.5 + 1) * 0.08;

      particles.rotation.y = -t * speed * 0.2;
      (particlesMaterial as THREE.PointsMaterial).opacity = 0.5 + Math.sin(t * 0.8) * 0.2;
    },
    dispose: () => {
      ribbonGeometry.dispose();
      ribbonMaterial.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
      trail2Geometry.dispose();
      trail2Material.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      envMap?.dispose();
    },
  };
}