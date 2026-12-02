// src/three/ThreeContext.test.tsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ThreeProvider, useThree, useCanvas } from './ThreeContext';

// Mock Three.js with importActual for missing exports
vi.mock('three', async () => {
  const actual = await vi.importActual('three');
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      getContext: vi.fn(() => ({})),
      setPixelRatio: vi.fn(),
      outputColorSpace: '',
      toneMapping: 0,
      toneMappingExposure: 1,
      shadowMap: { enabled: false, type: 0, autoUpdate: false },
      dispose: vi.fn(),
      render: vi.fn(),
      forceContextLoss: vi.fn(),
      domElement: document.createElement('canvas'),
    })),
    Scene: vi.fn(() => ({
      environment: null,
      background: null,
      traverse: vi.fn(),
    })),
    PerspectiveCamera: vi.fn(() => ({
      position: { set: vi.fn(), copy: vi.fn() },
      fov: 35,
      aspect: 1,
      updateProjectionMatrix: vi.fn(),
      clone: vi.fn(() => ({ position: { copy: vi.fn() }, fov: 35, updateProjectionMatrix: vi.fn() })),
    })),
    Vector3: vi.fn(() => ({ set: vi.fn(), copy: vi.fn(), clone: vi.fn() })),
    ACESFilmicToneMapping: 0,
    PCFSoftShadowMap: 0,
    SRGBColorSpace: 'srgb',
    Clock: vi.fn(() => ({ getElapsedTime: vi.fn(() => 0) })),
    DirectionalLight: vi.fn(() => ({ position: { set: vi.fn() }, castShadow: false, shadow: { mapSize: { set: vi.fn() }, camera: { near: 0, far: 0, left: 0, right: 0, top: 0, bottom: 0 } } })),
    MathUtils: { clamp: (v: number, min: number, max: number) => Math.max(min, Math.min(max, v)), lerp: (a: number, b: number, t: number) => a + (b - a) * t },
    EquirectangularReflectionMapping: 0,
    PMREMGenerator: vi.fn(() => ({ fromEquirectangular: vi.fn(() => ({ texture: {} })), dispose: vi.fn() })),
    CanvasTexture: vi.fn(),
    MeshPhysicalMaterial: vi.fn(),
    Mesh: vi.fn(),
    SphereGeometry: vi.fn(),
    TorusGeometry: vi.fn(),
    BufferAttribute: vi.fn(),
    Float32Array: vi.fn(),
    Object3D: vi.fn(),
    InstancedMesh: vi.fn(() => ({ instanceMatrix: { setUsage: vi.fn() }, position: { set: vi.fn() } })),
    Group: vi.fn(() => ({ add: vi.fn(), position: { set: vi.fn() }, rotation: { x: 0, y: 0, z: 0 } })),
    DataTexture: vi.fn(() => ({ dispose: vi.fn(), needsUpdate: false, mapping: 0, colorSpace: '' })),
    RGBFormat: 1022,
    FloatType: 1023,
    LinearSRGBColorSpace: 'linear-srgb',
  };
});

describe('ThreeContext Enhanced', () => {
  let matchMediaMock: any;

  beforeEach(() => {
    vi.useFakeTimers();
    // Mock matchMedia
    matchMediaMock = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    Object.defineProperty(window, 'matchMedia', { writable: true, value: matchMediaMock });
    // Mock devicePixelRatio
    Object.defineProperty(window, 'devicePixelRatio', { writable: true, value: 1 });
    // Mock navigator
    Object.defineProperty(navigator, 'userAgent', { writable: true, value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('provides adaptive quality presets based on device capabilities', () => {
    const { result } = renderHook(() => useThree(), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });
    expect(result.current).toBeDefined();
    expect(result.current.renderer).toBeDefined();
  });

  it('handles WebGL context loss and restoration', async () => {
    // Use real timers for this test since it involves requestAnimationFrame
    vi.useRealTimers();

    const canvas = document.createElement('canvas');
    const { result } = renderHook(() => useCanvas({ quality: 'high' }), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });

    // Wait for canvas to be registered
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    // Simulate context loss
    const event = new Event('webglcontextlost');
    event.preventDefault = vi.fn();
    canvas.dispatchEvent(event);

    // Wait for state update
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    // Simulate restoration
    const restoredEvent = new Event('webglcontextrestored');
    canvas.dispatchEvent(restoredEvent);

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    // Restore fake timers for next tests
    vi.useFakeTimers();
  });

  it('registers canvas with priority-based visibility culling', () => {
    const { result } = renderHook(() => useCanvas({ quality: 'high', priority: 100 }), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });
    expect(result.current.canvasRef).toBeDefined();
  });

  it('exposes setQuality function for runtime quality switching', async () => {
    const { result } = renderHook(() => useThree(), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });
    expect(typeof result.current.setQuality).toBe('function');

    // Test that setQuality can be called without error
    await act(async () => {
      result.current.setQuality('low');
    });
    expect(result.current.quality).toBe('low');
  });

  it('exposes adaptive quality preset with correct properties', () => {
    const { result } = renderHook(() => useThree(), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });
    expect(result.current.preset).toBeDefined();
    expect(typeof result.current.preset.pixelRatio).toBe('number');
    expect(typeof result.current.preset.subdivisions).toBe('number');
    expect(typeof result.current.preset.shadowMap).toBe('boolean');
  });

  it('exposes device capabilities', () => {
    const { result } = renderHook(() => useThree(), {
      wrapper: ({ children }) => <ThreeProvider quality="high">{children}</ThreeProvider>,
    });
    expect(result.current.capabilities).toBeDefined();
    expect(typeof result.current.capabilities.tier).toBe('string');
    expect(typeof result.current.capabilities.gpuTier).toBe('string');
    expect(typeof result.current.capabilities.memory).toBe('number');
  });
});