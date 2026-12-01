import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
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
let rafId = 0;
global.requestAnimationFrame = vi.fn((cb) => {
  rafId++;
  return setTimeout(cb, 16);
});
global.cancelAnimationFrame = vi.fn((id) => clearTimeout(id));

// Mock HTMLCanvasElement - return 2D context for '2d', null for 'webgl'/'webgl2'
const mock2dContext = {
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
};

HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextType: string) => {
  if (contextType === '2d') {
    return mock2dContext;
  }
  // Return null for webgl/webgl2 - tests will handle WebGL unavailability
  if (contextType === 'webgl' || contextType === 'webgl2' || contextType === 'experimental-webgl') {
    return null;
  }
  return null;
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
  const methods = {
    set: vi.fn(function(x: number, y: number, z: number) {
      this.x = x; this.y = y; this.z = z;
      return this;
    }),
    copy: vi.fn(),
    clone: vi.fn(() => createVector3Mock()),
    distanceToSquared: vi.fn(() => 1),
    add: vi.fn(function() { return this; }),
    sub: vi.fn(function() { return this; }),
    multiplyScalar: vi.fn(function() { return this; }),
    normalize: vi.fn(function() { return this; }),
    cross: vi.fn(function() { return this; }),
    crossVectors: vi.fn(function(a: any, b: any) { return this; }),
    applyMatrix4: vi.fn(function() { return this; }),
    lerp: vi.fn(function() { return this; }),
  };
  return {
    ...vec,
    ...methods,
  };
};

// Create proper Color mock
const createColorMock = () => {
  const color = { r: 1, g: 1, b: 1 };
  return {
    ...color,
    setHSL: vi.fn(function(h: number, s: number, l: number) {
      this.r = h; this.g = s; this.b = l;
      return this;
    }),
    setRGB: vi.fn(),
    clone: vi.fn(() => createColorMock()),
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
      getContext: vi.fn(() => null),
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
      lookAt: vi.fn(),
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
    TorusKnotGeometry: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    SphereGeometry: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    TubeGeometry: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
    })),
    BufferGeometry: vi.fn().mockImplementation(() => ({
      setAttribute: vi.fn(),
      dispose: vi.fn(),
      attributes: {
        position: createBufferAttributeMock(),
      },
    })),
    BufferAttribute: vi.fn().mockImplementation(() => createBufferAttributeMock()),
    CatmullRomCurve3: vi.fn().mockImplementation(() => ({
      getPoint: vi.fn(() => createVector3Mock()),
      getTangent: vi.fn(() => createVector3Mock()),
      getLengths: vi.fn(() => []),
      getUtoTmapping: vi.fn(() => []),
      getTangentAt: vi.fn(() => createVector3Mock()),
      computeFrenetFrames: vi.fn(),
    })),
    Float32BufferAttribute: vi.fn().mockImplementation(() => createBufferAttributeMock()),
    Points: vi.fn().mockImplementation(() => ({
      rotation: createEulerMock(),
      material: { opacity: 1, dispose: vi.fn() },
      geometry: {
        attributes: {
          position: createBufferAttributeMock(),
        },
        dispose: vi.fn(),
      },
    })),
    PointsMaterial: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
      opacity: 1,
    })),
    Mesh: vi.fn().mockImplementation((geometry: any, material: any) => {
      const mat = material && typeof material === 'object' && 'dispose' in material
        ? material
        : { opacity: 1, dispose: vi.fn() };
      const scaleMock = createVector3Mock();
      scaleMock.setScalar = vi.fn(function() { return this; });
      const positionMock = createVector3Mock();
      positionMock.set = vi.fn(function() { return this; });
      return {
        rotation: createEulerMock(),
        scale: scaleMock,
        position: positionMock,
        material: mat,
        geometry: geometry ?? {
          dispose: vi.fn(),
          attributes: {
            position: createBufferAttributeMock(),
          },
        },
      };
    }),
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
      opacity: 1,
    })),
    MeshBasicMaterial: vi.fn().mockImplementation(() => ({
      dispose: vi.fn(),
      opacity: 1,
    })),
    Color: vi.fn().mockImplementation(() => createColorMock()),
    Vector3: vi.fn().mockImplementation(() => createVector3Mock()),
    Clock: vi.fn().mockImplementation(() => ({
      getElapsedTime: vi.fn(() => 0),
    })),
    Group: vi.fn().mockImplementation(() => ({
      add: vi.fn(),
      rotation: createEulerMock(),
      scale: createVector3Mock(),
    })),
  };
});
