import * as THREE from 'three';

export interface StrapMaterialOptions {
  type: 'link' | 'leather' | 'rubber' | 'nato';
  color?: THREE.ColorRepresentation;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
}

export function createLinkStrapMaterial(
  envMap: THREE.Texture | null,
  options: { color?: THREE.ColorRepresentation; metalness?: number; roughness?: number } = {}
): THREE.MeshPhysicalMaterial {
  const { color = 0xB8B4AF, metalness = 0.95, roughness = 0.2 } = options;

  return new THREE.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    envMap,
    envMapIntensity: 1.5,
    iridescence: 0.2,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [100, 500],
    clearcoat: 0.5,
    clearcoatRoughness: 0.15,
    side: THREE.FrontSide,
  });
}

export function createLeatherStrapMaterial(
  envMap: THREE.Texture | null,
  options: { color?: THREE.ColorRepresentation; roughness?: number } = {}
): THREE.MeshPhysicalMaterial {
  const { color = 0x1A1A1A, roughness = 0.85 } = options;

  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    envMap,
    envMapIntensity: 0.3,
    clearcoat: 0.1,
    clearcoatRoughness: 0.6,
    side: THREE.FrontSide,
  });
}

export function createRubberStrapMaterial(
  envMap: THREE.Texture | null,
  options: { color?: THREE.ColorRepresentation; roughness?: number } = {}
): THREE.MeshPhysicalMaterial {
  const { color = 0x0A0A0A, roughness = 0.9 } = options;

  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    envMap,
    envMapIntensity: 0.2,
    side: THREE.FrontSide,
  });
}

export function createNatoStrapMaterial(
  envMap: THREE.Texture | null,
  options: { color?: THREE.ColorRepresentation; roughness?: number } = {}
): THREE.MeshPhysicalMaterial {
  const { color = 0x1A2A1A, roughness = 0.8 } = options;

  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    envMap,
    envMapIntensity: 0.25,
    side: THREE.FrontSide,
  });
}

export function createStrapMaterial(
  envMap: THREE.Texture | null,
  options: StrapMaterialOptions
): THREE.MeshPhysicalMaterial {
  switch (options.type) {
    case 'link':
      return createLinkStrapMaterial(envMap, options);
    case 'leather':
      return createLeatherStrapMaterial(envMap, options);
    case 'rubber':
      return createRubberStrapMaterial(envMap, options);
    case 'nato':
      return createNatoStrapMaterial(envMap, options);
    default:
      return createLinkStrapMaterial(envMap, options);
  }
}

// Procedural leather texture shader (for high quality)
export const leatherVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
  }
`;

export const leatherFragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform float uGrainScale;
  uniform float uGrainIntensity;
  uniform sampler2D uEnvMap;
  uniform float uEnvMapIntensity;

  // Simulated leather grain noise
  float leatherGrain(vec2 uv) {
    // Voronoi-like noise for leather pores
    vec2 i = floor(uv);
    vec2 f = fract(uv);

    float minDist = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 neighbor = vec2(float(x), float(y));
        vec2 point = fract(sin(i + neighbor + vec2(123.4, 567.8)) * 43758.5453);
        point = point * 2.0 - 1.0;
        float dist = length(f - neighbor - point * 0.5);
        minDist = min(minDist, dist);
      }
    }
    return 1.0 - smoothstep(0.0, 0.5, minDist);
  }

  void main() {
    vec2 uv = vUv;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vWorldPosition);
    vec3 R = reflect(-V, N);

    // Environment
    vec3 envColor = textureCube(uEnvMap, R).rgb;

    // Leather grain
    float grain = leatherGrain(uv * uGrainScale) * uGrainIntensity;

    // Base color with grain modulation
    vec3 color = uBaseColor * (1.0 - grain * 0.3);
    color += grain * 0.15; // Highlights on grain

    // Subtle reflection
    color += envColor * uEnvMapIntensity * 0.1;

    // Fresnel for edges
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - NdotV, 3.0);
    color += uBaseColor * fresnel * 0.1;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createLeatherMaterialProcedural(
  envMap: THREE.Texture | null,
  options: { color?: THREE.ColorRepresentation; grainScale?: number; grainIntensity?: number; envMapIntensity?: number } = {}
): THREE.ShaderMaterial {
  const {
    color = 0x1A1A1A,
    grainScale = 80.0,
    grainIntensity = 0.5,
    envMapIntensity = 0.5,
  } = options;

  return new THREE.ShaderMaterial({
    vertexShader: leatherVertexShader,
    fragmentShader: leatherFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(color) },
      uGrainScale: { value: grainScale },
      uGrainIntensity: { value: grainIntensity },
      uEnvMap: { value: envMap },
      uEnvMapIntensity: { value: envMapIntensity },
    },
    side: THREE.FrontSide,
  });
}