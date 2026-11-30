import * as THREE from 'three';

export interface CaseMaterialPreset {
  color: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export const caseMaterials: Record<string, CaseMaterialPreset> = {
  titanium: {
    color: 0xB8B4AF,
    roughness: 0.35,
    metalness: 0.9,
    clearcoat: 0.1,
    clearcoatRoughness: 0.3,
  },
  steel: {
    color: 0xE8E6E3,
    roughness: 0.15,
    metalness: 1.0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  },
  gold: {
    color: 0xD4BA7A,
    roughness: 0.1,
    metalness: 1.0,
    clearcoat: 0.5,
    clearcoatRoughness: 0.15,
  },
  ceramic: {
    color: 0x1A1A1A,
    roughness: 0.02,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  },
};

export function createWatchCaseMaterial(
  envMap: THREE.Texture | null,
  preset: CaseMaterialPreset,
  options: {
    iridescence?: number;
    envMapIntensity?: number;
  } = {}
): THREE.MeshPhysicalMaterial {
  const {
    iridescence = 0.3,
    envMapIntensity = 1.5,
  } = options;

  return new THREE.MeshPhysicalMaterial({
    color: preset.color,
    roughness: preset.roughness,
    metalness: preset.metalness,
    clearcoat: preset.clearcoat,
    clearcoatRoughness: preset.clearcoatRoughness,
    envMap,
    envMapIntensity,
    iridescence,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [100, 400],
    side: THREE.FrontSide,
    reflectivity: 1,
  });
}

export function createBevelMaterial(
  envMap: THREE.Texture | null,
  baseColor: number,
  options: { roughness?: number; metalness?: number } = {}
): THREE.MeshPhysicalMaterial {
  const { roughness = 0.08, metalness = 1.0 } = options;

  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness,
    metalness,
    envMap,
    envMapIntensity: 1.8,
    iridescence: 0.4,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [50, 300],
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    side: THREE.FrontSide,
  });
}