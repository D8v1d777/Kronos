import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16));
global.cancelAnimationFrame = vi.fn((id) => clearTimeout(id));

// Mock HTMLCanvasElement
HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
  fillRect: vi.fn(),
  clearRect: vi.fn(),
  getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4) })),
  putImageData: vi.fn(),
  createImageData: vi.fn(),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  scale: vi.fn(),
  rotate: vi.fn(),
  translate: vi.fn(),
  transform: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  clip: vi.fn(),
  arc: vi.fn(),
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  font: '',
  textAlign: '',
  textBaseline: '',
  createLinearGradient: vi.fn(() => ({
    addColorStop: vi.fn(),
  })),
  createRadialGradient: vi.fn(() => ({
    addColorStop: vi.fn(),
  })),
  shadowBlur: 0,
  shadowColor: '',
  globalCompositeOperation: '',
});

// Create proper Euler mock
const createEulerMock = () => {
  const euler = { x: 0, y: 0, z: 0, order: 'XYZ' };
  return {
    ...euler,
    set: vi.fn(function(x: number, y: number, z: number) {
      this.x = x; this.y = y; this.z = z;
      return this;
    }),
    copy: vi.fn(),
    clone: vi.fn(() => createEulerMock()),
  };
};

// Create proper Vector3 mock
const createVector3Mock = () => {
  const vec = { x: 0, y: 0, z: 0 };
  return {
    ...vec,
    set: vi.fn(function(x: number, y: number, z: number) {
      this.x = x; this.y = y; this.z = z;
      return this;
    }),
    copy: vi.fn(),
    clone: vi.fn(() => createVector3Mock()),
  };
};

// Create proper BufferAttribute mock
const createBufferAttributeMock = () => {
  const attr = {
    array: new Float32Array(100),
    count: 33,
    needsUpdate: false,
  };
  return {
    ...attr,
    setXYZ: vi.fn(function(index: number, x: number, y: number, z: number) {
      const i = index * 3;
      this.array[i] = x;
      this.array[i + 1] = y;
      this.array[i + 2] = z;
    }),
  };
};

// Mock Three.js WebGLRenderer
vi.mock('three', async () => {
  const actual = await vi.importActual('three');
  return {
    ...actual,
    WebGLRenderer: vi.fn().mockImplementation(() => ({
      setPixelRatio: vi.fn(),
      setSize: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
      domElement: document.createElement('canvas'),
      outputColorSpace: null,
      toneMapping: null,
      toneMappingExposure: 1,
      compileEquirectangularShader: vi.fn(),
    })),
    PMREMGenerator: vi.fn().mockImplementation(() => ({
      fromEquirectangular: vi.fn(() => ({ texture: { dispose: vi.fn() } })),
      dispose: vi.fn(),
      compileEquirectangularShader: vi.fn(),
    })),
    CanvasTexture: vi.fn().mockImplementation(() => ({
      mapping: null,
      colorSpace: null,
      needsUpdate: false,
      dispose: vi.fn(),
    })),
    EquirectangularReflectionMapping: 0,
    SRGBColorSpace: 'srgb',
    ACESFilmicToneMapping: 1,
    Scene: vi.fn().mockImplementation(() => ({
      add: vi.fn(),
      remove: vi.fn(),
      environment: null,
    })),
    PerspectiveCamera: vi.fn().mockImplementation(() => ({
      position: createVector3Mock(),
      aspect: 1,
      updateProjectionMatrix: vi.fn(),
    })),
    IcosahedronGeometry: vi.fn().mockImplementation(() => ({
      attributes: {
        position: createBufferAttributeMock(),
      },
      dispose: vi.fn(),
      computeVertexNormals: vi.fn(),
    })),
    TorusGeometry: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    BufferAttribute: vi.fn().mockImplementation(() => createBufferAttributeMock()),
    Mesh: vi.fn().mockImplementation(() => ({
      rotation: createEulerMock(),
      scale: createVector3Mock(),
    })),
    ShaderMaterial: vi.fn().mockImplementation(() => ({
      uniforms: {
        uTime: { value: 0 },
        uDisplacementScale: { value: 0 },
        uNoiseOffset: { value: createVector3Mock() },
        uEnvMap: { value: {} },
        uIridescence: { value: 0 },
        uEnvMapIntensity: { value: 0 },
        uRoughness: { value: 0 },
        uMetalness: { value: 0 },
      },
      dispose: vi.fn(),
    })),
    MeshPhysicalMaterial: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    MeshBasicMaterial: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    Color: vi.fn().mockImplementation(() => ({})),
    Vector3: vi.fn().mockImplementation(() => createVector3Mock()),
    Clock: vi.fn().mockImplementation(() => ({
      getElapsedTime: vi.fn(() => 0),
    })),
  };
});