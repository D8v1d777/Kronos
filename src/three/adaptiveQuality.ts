// src/three/adaptiveQuality.ts
export interface DeviceCapabilities {
  tier: 'low' | 'medium' | 'high';
  gpuTier: 'low' | 'medium' | 'high';
  memory: number; // GB estimate
  pixelRatio: number;
  prefersReducedMotion: boolean;
  supportsWebGL2: boolean;
  supportsWebGPU: boolean;
  maxTextureSize: number;
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return {
      tier: 'medium',
      gpuTier: 'medium',
      memory: 4,
      pixelRatio: 1,
      prefersReducedMotion: false,
      supportsWebGL2: true,
      supportsWebGPU: false,
      maxTextureSize: 2048,
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  const isLowEnd = /Narzo|Redmi|Galaxy A[0-9]{2}|Moto G/i.test(navigator.userAgent);

  // GPU detection via WebGL
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  let gpuTier: 'low' | 'medium' | 'high' = 'medium';
  let maxTextureSize = 2048;
  let supportsWebGL2 = !!canvas.getContext('webgl2');

  if (gl) {
    const renderer = gl.getParameter(gl.RENDERER) || '';
    const vendor = gl.getParameter(gl.VENDOR) || '';
    const gpuString = `${vendor} ${renderer}`.toLowerCase();

    maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;

    // Classify GPU tier
    if (/adreno (5|6)[0-9]{2}|mali-g[0-9]{2}|powervr|videocore/.test(gpuString)) {
      gpuTier = 'low';
    } else if (/adreno 7|mali-g7[0-9]{2}|apple gpu|amd radeon|nvidia (rtx|gtx)|intel (arc|iris|uhd 7)/.test(gpuString)) {
      gpuTier = 'high';
    }
  }

  // Memory estimate
  const memory = (navigator as any).deviceMemory || (isMobile ? 4 : 8);

  // Determine overall tier
  let tier: 'low' | 'medium' | 'high' = 'medium';
  if (prefersReducedMotion || isLowEnd || gpuTier === 'low' || memory < 4) {
    tier = 'low';
  } else if (!isMobile && gpuTier === 'high' && memory >= 8) {
    tier = 'high';
  }

  return {
    tier,
    gpuTier,
    memory,
    pixelRatio,
    prefersReducedMotion,
    supportsWebGL2,
    supportsWebGPU: 'gpu' in navigator,
    maxTextureSize,
  };
}

export function getQualityPreset(capabilities: DeviceCapabilities, requestedQuality: 'low' | 'medium' | 'high' | 'auto' = 'auto') {
  if (requestedQuality !== 'auto') {
    return requestedQuality;
  }
  return capabilities.tier;
}

export const qualityPresets = {
  low: {
    pixelRatio: 1.0,
    subdivisions: 16,
    antialias: false,
    shadowMap: false,
    shadowMapSize: 256,
    postProcessing: false,
    particleCount: 0,
    envMapResolution: 256,
    toneMapping: 'ACESFilmic' as const,
    exposure: 1.0,
  },
  medium: {
    pixelRatio: 1.35,
    subdivisions: 24,
    antialias: true,
    shadowMap: true,
    shadowMapSize: 512,
    postProcessing: false,
    particleCount: 500,
    envMapResolution: 512,
    toneMapping: 'ACESFilmic' as const,
    exposure: 1.1,
  },
  high: {
    pixelRatio: 1.6,
    subdivisions: 32,
    antialias: true,
    shadowMap: true,
    shadowMapSize: 1024,
    postProcessing: true,
    particleCount: 2000,
    envMapResolution: 1024,
    toneMapping: 'ACESFilmic' as const,
    exposure: 1.22,
  },
} as const;

export type QualityPreset = typeof qualityPresets.low | typeof qualityPresets.medium | typeof qualityPresets.high;