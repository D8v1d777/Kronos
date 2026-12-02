import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

export interface HDRILoadResult {
  envMap: THREE.Texture | null;
  background: THREE.Texture | null;
}

let hdriCache: Map<string, HDRILoadResult> = new Map();

export async function loadHDRI(
  renderer: THREE.WebGLRenderer,
  url: string
): Promise<HDRILoadResult> {
  // Check cache first
  if (hdriCache.has(url)) {
    const cached = hdriCache.get(url)!;
    // Clone textures for this renderer's PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envMap = cached.envMap ? cached.envMap.clone() : null;
    const background = cached.background ? cached.background.clone() : null;

    if (envMap) {
      envMap.mapping = THREE.EquirectangularReflectionMapping;
      envMap.colorSpace = THREE.SRGBColorSpace;
    }
    if (background) {
      background.mapping = THREE.EquirectangularReflectionMapping;
      background.colorSpace = THREE.SRGBColorSpace;
    }

    pmrem.dispose();
    return { envMap, background };
  }

  return new Promise((resolve) => {
    const loader = new HDRLoader();
    loader.setDataType(THREE.FloatType);

    loader.load(
      url,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;

        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();

        const envMap = pmrem.fromEquirectangular(texture).texture;
        const background = texture.clone();

        envMap.mapping = THREE.EquirectangularReflectionMapping;
        background.mapping = THREE.EquirectangularReflectionMapping;

        // Cache the original texture
        hdriCache.set(url, { envMap: texture.clone(), background: texture.clone() });

        texture.dispose();
        pmrem.dispose();

        resolve({ envMap, background });
      },
      undefined,
      (error) => {
        console.warn('Failed to load HDRI:', url, error);
        resolve({ envMap: null, background: null });
      }
    );
  });
}

export async function loadStudioHDRI(renderer: THREE.WebGLRenderer): Promise<HDRILoadResult> {
  // Use the existing studio HDRI from the portfolio
  return loadHDRI(renderer, '/hdri/studio_small_07_2k.hdr');
}

export function createFallbackEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  // Create a simple gradient environment as fallback
  const pmrem = new THREE.PMREMGenerator(renderer);

  // Simple lerp helper
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  // Create a simple data texture with gradient
  const size = 256;
  const data = new Float32Array(size * size * 3);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3;
      const v = y / size;
      const h = x / size;

      // Studio-like gradient: bright top, dark bottom, subtle color variation
      const brightness = lerp(0.2, 1.0, 1.0 - v);
      const warmth = lerp(0.95, 1.05, h);

      data[i] = brightness * warmth;       // R
      data[i + 1] = brightness * 0.98;     // G
      data[i + 2] = brightness * 0.9;      // B
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBFormat, THREE.FloatType);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.needsUpdate = true;

  const envMap = pmrem.fromEquirectangular(texture).texture;
  texture.dispose();
  pmrem.dispose();

  return envMap;
}

export function disposeHDRI(url: string): void {
  const cached = hdriCache.get(url);
  if (cached) {
    cached.envMap?.dispose();
    cached.background?.dispose();
    hdriCache.delete(url);
  }
}

export function clearHDRIcache(): void {
  hdriCache.forEach((cached) => {
    cached.envMap?.dispose();
    cached.background?.dispose();
  });
  hdriCache.clear();
}