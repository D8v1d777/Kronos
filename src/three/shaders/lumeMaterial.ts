import * as THREE from 'three';

export const lumeVertexShader = `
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

export const lumeFragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  uniform float uTime;
  uniform vec3 uDayColor;
  uniform vec3 uNightColor;
  uniform float uGlowIntensity;
  uniform float uPulseSpeed;
  uniform sampler2D uEnvMap;
  uniform float uEnvMapIntensity;

  // Super-LumiNova glow simulation
  float lumeGlow(vec2 uv, float time, float intensity) {
    // Radial gradient from center
    vec2 center = uv - 0.5;
    float dist = length(center) * 2.0;

    // Soft circular glow
    float glow = smoothstep(1.0, 0.0, dist) * intensity;

    // Subtle pulse
    glow *= 0.8 + 0.2 * sin(time * uPulseSpeed);

    return glow;
  }

  // Chromatic aberration for realistic lume
  vec3 chromaticAberration(vec2 uv, float intensity) {
    vec2 offset = (uv - 0.5) * intensity * 0.01;
    // We'll simulate this with color channel offsets in the glow
    return vec3(1.0); // placeholder
  }

  void main() {
    vec2 uv = vUv;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vWorldPosition);

    // Lume glow
    float glow = lumeGlow(uv, uTime, uGlowIntensity);

    // Day/night color transition (could be driven by time of day)
    // For now, always show the glow
    vec3 lumeColor = mix(uDayColor, uNightColor, 0.0); // Night mode

    // C3 lume = yellow-green, BGW9 = blue-white
    // We'll use a green-yellow for hands (C3)
    vec3 c3Color = vec3(0.7, 1.0, 0.2); // Super-LumiNova C3
    vec3 bgw9Color = vec3(0.4, 0.7, 1.0); // Super-LumiNova BGW9

    // Use C3 for hands/indices
    vec3 finalLumeColor = c3Color;

    // Add subtle environment reflection on the lume surface
    vec3 R = reflect(-V, N);
    vec3 envColor = textureCube(uEnvMap, R).rgb;

    // Combine
    vec3 color = finalLumeColor * glow;
    color += envColor * uEnvMapIntensity * 0.1 * (1.0 - glow);

    // Emission - this will be handled by tone mapping
    gl_FragColor = vec4(color, glow);
  }
`;

export interface LumeMaterialOptions {
  dayColor?: THREE.ColorRepresentation;
  nightColor?: THREE.ColorRepresentation;
  glowIntensity?: number;
  pulseSpeed?: number;
  envMapIntensity?: number;
}

export function createLumeMaterial(
  envMap: THREE.Texture | null,
  options: LumeMaterialOptions = {}
): THREE.ShaderMaterial {
  const {
    dayColor = 0xE8E6E3, // White in daylight
    nightColor = 0x7AFF2A, // Super-LumiNova C3 green-yellow
    glowIntensity = 1.5,
    pulseSpeed = 1.0,
    envMapIntensity = 0.3,
  } = options;

  return new THREE.ShaderMaterial({
    vertexShader: lumeVertexShader,
    fragmentShader: lumeFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uDayColor: { value: new THREE.Color(dayColor) },
      uNightColor: { value: new THREE.Color(nightColor) },
      uGlowIntensity: { value: glowIntensity },
      uPulseSpeed: { value: pulseSpeed },
      uEnvMap: { value: envMap },
      uEnvMapIntensity: { value: envMapIntensity },
    },
    transparent: true,
    side: THREE.FrontSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// Simple MeshBasicMaterial version for fallback
export function createLumeMaterialSimple(
  options: { color?: THREE.ColorRepresentation; opacity?: number } = {}
): THREE.MeshBasicMaterial {
  const { color = 0x7AFF2A, opacity = 0.8 } = options;

  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.FrontSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}