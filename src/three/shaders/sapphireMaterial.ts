import * as THREE from 'three';

export const sapphireVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vViewPosition = (viewMatrix * vec4(vWorldPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
  }
`;

export const sapphireFragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewPosition;

  uniform float uTime;
  uniform float uIOR; // Index of refraction ~1.77 for sapphire
  uniform float uThickness; // Thin film thickness in nm (~150 for AR coating)
  uniform vec3 uBaseTint; // Subtle sapphire tint
  uniform sampler2D uEnvMap;
  uniform float uEnvMapIntensity;
  uniform float uFresnelPower;

  // Thin-film interference (iridescence)
  vec3 thinFilm(vec3 viewDir, vec3 normal, float thickness, float ior) {
    // Simplified thin-film interference
    float cosTheta = dot(viewDir, normal);
    float phase = 2.0 * 3.14159 * thickness * ior * cosTheta / 550.0; // 550nm reference

    // RGB phase shifts for interference colors
    vec3 phases = vec3(phase * 1.0, phase * 0.85, phase * 0.7);
    vec3 interference = 0.5 + 0.5 * cos(phases);

    return interference * 0.15; // Subtle iridescence
  }

  // Fresnel-Schlick approximation
  float fresnel(vec3 viewDir, vec3 normal, float ior) {
    float cosTheta = max(dot(viewDir, normal), 0.0);
    float r0 = pow((1.0 - ior) / (1.0 + ior), 2.0);
    return r0 + (1.0 - r0) * pow(1.0 - cosTheta, 5.0);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vViewPosition);
    vec3 R = reflect(-V, N);

    // Environment reflection
    vec3 envColor = textureCube(uEnvMap, R).rgb;

    // Thin-film interference (AR coating iridescence)
    vec3 filmColor = thinFilm(V, N, uThickness, uIOR);

    // Fresnel
    float F = fresnel(V, N, uIOR);

    // Base sapphire tint (very subtle blue)
    vec3 baseColor = uBaseTint;

    // Refraction simulation (we fake it with env map)
    // For true refraction we'd need a separate render target
    // Here we blend reflection with base color using Fresnel
    vec3 reflectionColor = envColor * uEnvMapIntensity;

    // Combine: mostly transparent with subtle reflection and iridescence
    vec3 color = mix(baseColor, reflectionColor, F * 0.6);
    color += filmColor * (1.0 - F) * 0.5;

    // Alpha based on viewing angle (more transparent head-on)
    float alpha = mix(0.05, 0.3, F);

    gl_FragColor = vec4(color, alpha);
  }
`;

export interface SapphireMaterialOptions {
  ior?: number;
  thickness?: number;
  baseTint?: THREE.ColorRepresentation;
  envMapIntensity?: number;
  fresnelPower?: number;
}

export function createSapphireMaterial(
  envMap: THREE.Texture | null,
  options: SapphireMaterialOptions = {}
): THREE.ShaderMaterial {
  const {
    ior = 1.77, // Sapphire IOR
    thickness = 150.0, // AR coating thickness in nm
    baseTint = 0x0A1A2E, // Very dark subtle blue
    envMapIntensity = 1.2,
    fresnelPower = 5.0,
  } = options;

  return new THREE.ShaderMaterial({
    vertexShader: sapphireVertexShader,
    fragmentShader: sapphireFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uIOR: { value: ior },
      uThickness: { value: thickness },
      uBaseTint: { value: new THREE.Color(baseTint) },
      uEnvMap: { value: envMap },
      uEnvMapIntensity: { value: envMapIntensity },
      uFresnelPower: { value: fresnelPower },
    },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}

// Simple fallback using MeshPhysicalMaterial
export function createSapphireMaterialSimple(
  envMap: THREE.Texture | null
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0x0A1A2E,
    roughness: 0.0,
    metalness: 0.0,
    transmission: 1.0,
    thickness: 2.0,
    ior: 1.77,
    envMap,
    envMapIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.0,
    side: THREE.DoubleSide,
  });
}