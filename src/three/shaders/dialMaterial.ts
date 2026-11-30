import * as THREE from 'three';

export const dialVertexShader = `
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

export const dialFragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform float uSunburstIntensity;
  uniform float uGuillocheScale;
  uniform sampler2D uEnvMap;
  uniform float uEnvMapIntensity;

  // Hash function for noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  // Value noise
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // FBM noise
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  // Sunburst pattern
  float sunburst(vec2 uv, float rays, float sharpness) {
    vec2 centered = uv - 0.5;
    float angle = atan(centered.y, centered.x);
    float radius = length(centered) * 2.0;

    // Base sunburst - radial lines
    float pattern = sin(angle * rays) * 0.5 + 0.5;

    // Modulate by radius for falloff
    pattern = mix(1.0, pattern, smoothstep(0.1, 0.9, radius));

    // Sharpen
    pattern = smoothstep(0.5 - sharpness, 0.5 + sharpness, pattern);

    return pattern;
  }

  // Guilloché pattern (engine-turning)
  float guilloche(vec2 uv, float scale, float rotation) {
    vec2 centered = uv - 0.5;
    float angle = atan(centered.y, centered.x) + rotation;
    float radius = length(centered);

    // Concentric wave pattern
    float wave = sin(radius * scale + angle * 12.0) * 0.5 + 0.5;
    return wave;
  }

  void main() {
    vec2 uv = vUv;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vWorldPosition);
    vec3 R = reflect(-V, N);

    // Environment reflection
    vec3 envColor = textureCube(uEnvMap, R).rgb;

    // Center for patterns
    vec2 centerUV = uv - 0.5;
    float radius = length(centerUV) * 2.0;
    float angle = atan(centerUV.y, centerUV.x);

    // Sunburst rays (60 rays typical for watch dials)
    float sunburstPattern = sunburst(uv, 60.0, 0.15);

    // Guilloché engine-turning
    float guillochePattern = guilloche(uv, uGuillocheScale, uTime * 0.1);

    // Combine patterns
    float pattern = mix(sunburstPattern, guillochePattern, 0.3);

    // Subtle noise for organic feel
    float noiseVal = fbm(uv * 200.0 + uTime * 0.02) * 0.02;

    // Base dial color with pattern modulation
    vec3 dialColor = mix(uBaseColor, uAccentColor, pattern * 0.4);
    dialColor += noiseVal;

    // Darken towards edges for depth
    float vignette = 1.0 - smoothstep(0.7, 1.0, radius);
    dialColor *= vignette;

    // Fresnel for edge highlight
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - NdotV, 3.0);
    vec3 edgeHighlight = uAccentColor * fresnel * 0.3;

    // Environment reflection with roughness
    float roughness = 0.15;
    vec3 reflectColor = envColor * uEnvMapIntensity * (1.0 - roughness);

    // Final color
    vec3 color = dialColor * (1.0 - roughness * 0.5);
    color += reflectColor * 0.3;
    color += edgeHighlight;

    // Subsurface scattering simulation for depth
    color += uBaseColor * 0.1 * (1.0 - NdotV);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export interface DialMaterialOptions {
  baseColor?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  sunburstIntensity?: number;
  guillocheScale?: number;
  envMapIntensity?: number;
}

export function createDialMaterial(
  envMap: THREE.Texture | null,
  options: DialMaterialOptions = {}
): THREE.ShaderMaterial {
  const {
    baseColor = 0x1A1A2E,
    accentColor = 0xD4BA7A,
    sunburstIntensity = 0.5,
    guillocheScale = 80.0,
    envMapIntensity = 0.8,
  } = options;

  return new THREE.ShaderMaterial({
    vertexShader: dialVertexShader,
    fragmentShader: dialFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uAccentColor: { value: new THREE.Color(accentColor) },
      uSunburstIntensity: { value: sunburstIntensity },
      uGuillocheScale: { value: guillocheScale },
      uEnvMap: { value: envMap },
      uEnvMapIntensity: { value: envMapIntensity },
    },
    side: THREE.FrontSide,
  });
}

// Simpler MeshPhysicalMaterial version for fallback/low quality
export function createDialMaterialSimple(
  envMap: THREE.Texture | null,
  options: DialMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  const {
    baseColor = 0x1A1A2E,
    envMapIntensity = 0.8,
  } = options;

  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: 0.15,
    metalness: 0.2,
    envMap,
    envMapIntensity,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    side: THREE.FrontSide,
  });
}