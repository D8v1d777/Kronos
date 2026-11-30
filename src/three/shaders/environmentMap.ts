import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

let cachedEnvMap: THREE.Texture | null = null;

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture | null {
  // Return cached environment map if available
  if (cachedEnvMap) return cachedEnvMap;

  // In production build, load from public/hdri/
  // For now, return null to use fallback, then load async
  loadHDRIEnvironment(renderer).then((envMap) => {
    cachedEnvMap = envMap;
  }).catch(() => {
    // Silently fail, fallback will be used
  });

  return null;
}

async function loadHDRIEnvironment(renderer: THREE.WebGLRenderer): Promise<THREE.Texture | null> {
  try {
    const loader = new RGBELoader();
    const texture = await loader.loadAsync('/hdri/studio_small_07_2k.hdr');

    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const target = pmrem.fromEquirectangular(texture);
    texture.dispose();
    pmrem.dispose();

    return target.texture;
  } catch {
    return null;
  }
}

export function createFallbackEnvironment(): THREE.Texture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0a0c14');
  grad.addColorStop(0.3, '#1a2030');
  grad.addColorStop(0.5, '#2a3048');
  grad.addColorStop(0.7, '#1a2030');
  grad.addColorStop(1, '#0a0c14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return texture;
}