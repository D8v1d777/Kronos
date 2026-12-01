import * as THREE from 'three';

export const chromeVertexShader = `
  varying vec3 vWorldPosition;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec2 vUv2;

  uniform float uTime;
  uniform float uDisplacementScale;
  uniform vec3 uNoiseOffset;

  // Simplex 3D noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  // Curl noise for organic flow
  vec3 curlNoise(vec3 p) {
    const float eps = 0.01;
    float n1 = snoise(p);
    float n2 = snoise(p + vec3(eps, 0.0, 0.0));
    float n3 = snoise(p + vec3(0.0, eps, 0.0));
    float n4 = snoise(p + vec3(0.0, 0.0, eps));
    vec3 grad = vec3(n2 - n1, n3 - n1, n4 - n1) / eps;
    return normalize(cross(grad, p));
  }

  void main() {
    vUv = uv;
    vUv2 = uv2;
    vNormal = normalize(normalMatrix * normal);

    vec3 displaced = position;

    // Multi-octave displacement for organic liquid feel - ALL ON GPU
    float time = uTime * 0.15;
    vec3 noisePos = position * 1.8 + uNoiseOffset;

    float disp = 0.0;
    disp += snoise(noisePos + time * 0.3) * 1.0;
    disp += snoise(noisePos * 2.1 - time * 0.22) * 0.5;
    disp += snoise(noisePos * 4.3 + time * 0.15) * 0.25;
    disp += snoise(noisePos * 8.5 - time * 0.08) * 0.12;

    // Curl noise for tangential flow
    vec3 curl = curlNoise(noisePos + time * 0.25) * 0.03;

    displaced = position + normal * disp * uDisplacementScale + curl * uDisplacementScale;

    vWorldPosition = (modelMatrix * vec4(displaced, 1.0)).xyz;
    vViewPosition = (viewMatrix * vec4(vWorldPosition, 1.0)).xyz;

    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
  }
`;

export const chromeFragmentShader = `
  varying vec3 vWorldPosition;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec2 vUv2;

  uniform sampler2D uEnvMap;
  uniform float uTime;
  uniform float uIridescence;
  uniform float uEnvMapIntensity;
  uniform float uRoughness;
  uniform float uMetalness;
  uniform vec3 uTimeColor;

  // Fresnel-Schlick approximation
  float fresnelSchlick(float cosTheta, float F0) {
    return F0 + (1.0 - F0) * pow(1.0 - cosTheta, 5.0);
  }

  // Anisotropic GGX
  float ggxAniso(float NdotH, float NdotV, float roughnessX, float roughnessY) {
    float a = roughnessX * roughnessY;
    float a2 = a * a;
    float NdotH2 = NdotH * NdotH;
    float denom = NdotH2 * (a2 - 1.0) + 1.0;
    return a2 / (PI * denom * denom);
  }

  // Thin-film iridescence
  vec3 thinFilmIridescence(float NdotV, float thickness) {
    float eta = 1.33;
    float cosThetaT = sqrt(1.0 - (1.0 - NdotV * NdotV) / (eta * eta));
    float phase = 2.0 * PI * 2.0 * thickness * cosThetaT / 550.0;

    vec3 R = vec3(0.04, 0.04, 0.04);
    vec3 irid = vec3(0.0);

    for (int i = 0; i < 3; i++) {
      float lambda = 650.0 - float(i) * 150.0; // 650, 500, 350 nm
      float phaseLambda = 2.0 * PI * 2.0 * thickness * cosThetaT / lambda;
      float intensity = (1.0 + cos(phaseLambda)) * 0.5;
      irid[i] = intensity;
    }

    return irid * uIridescence;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vViewPosition);
    vec3 R = reflect(-V, N);

    // Environment map sampling
    vec3 envColor = textureCube(uEnvMap, R).rgb;

    // Fresnel
    float NdotV = max(dot(N, V), 0.001);
    float F0 = mix(0.04, 1.0, uMetalness);
    float F = fresnelSchlick(NdotV, F0);

    // Anisotropic roughness (brushed metal feel)
    float roughnessX = uRoughness * 0.7;
    float roughnessY = uRoughness * 1.3;
    vec3 tangent = normalize(cross(N, vec3(0.0, 1.0, 0.0)));
    vec3 bitangent = cross(N, tangent);
    vec3 H = normalize(V + vec3(0.0, 0.0, 1.0)); // Approximate light direction
    float NdotH = max(dot(N, H), 0.0);

    // Base chrome color with time-based temperature
    // uTimeColor.r = warm factor, uTimeColor.g = cool factor
    vec3 coolSilver = vec3(0.92, 0.94, 0.98);
    vec3 warmSilver = vec3(0.98, 0.95, 0.90);
    vec3 baseColor = mix(coolSilver, warmSilver, uTimeColor.r);
    baseColor = mix(baseColor, vec3(0.75, 0.8, 0.9), vUv.y);

    // Iridescence
    float thickness = mix(180.0, 680.0, vUv.x) + sin(uTime * 0.5 + vWorldPosition.x * 2.0) * 80.0;
    vec3 iridescenceColor = thinFilmIridescence(NdotV, thickness);

    // Specular highlight
    float spec = ggxAniso(NdotH, NdotV, roughnessX, roughnessY);
    vec3 specular = vec3(spec) * F * uEnvMapIntensity * 2.5;

    // Combine
    vec3 color = baseColor * (1.0 - F) * 0.15; // Subtle diffuse
    color += envColor * F * uEnvMapIntensity;
    color += specular;
    color += iridescenceColor * (1.0 - NdotV) * 0.6;

    // Edge glow with time color influence
    float edge = pow(1.0 - NdotV, 3.0);
    vec3 edgeColor = mix(vec3(0.3, 0.4, 0.6), vec3(0.6, 0.5, 0.3), uTimeColor.r);
    color += edgeColor * edge * 0.4 * uEnvMapIntensity;

    // Tone mapping will be handled by renderer
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createChromeMaterial(
  envMap: THREE.Texture,
  options: {
    iridescence?: number;
    envMapIntensity?: number;
    roughness?: number;
    metalness?: number;
    displacementScale?: number;
  } = {}
): THREE.ShaderMaterial {
  const {
    iridescence = 0.85,
    envMapIntensity = 2.2,
    roughness = 0.06,
    metalness = 1.0,
    displacementScale = 0.12,
  } = options;

  return new THREE.ShaderMaterial({
    vertexShader: chromeVertexShader,
    fragmentShader: chromeFragmentShader,
    uniforms: {
      uEnvMap: { value: envMap },
      uTime: { value: 0 },
      uTimeColor: { value: new THREE.Vector3(0.5, 0.8, 0) }, // warm, cool, reserved
      uIridescence: { value: iridescence },
      uEnvMapIntensity: { value: envMapIntensity },
      uRoughness: { value: roughness },
      uMetalness: { value: metalness },
      uDisplacementScale: { value: displacementScale },
      uNoiseOffset: { value: new THREE.Vector3(
        Math.random() * 100,
        Math.random() * 100,
        Math.random() * 100
      ) },
    },
    side: THREE.DoubleSide,
  });
}

export function createRingMaterial(
  envMap: THREE.Texture,
  options: { iridescence?: number; color?: THREE.ColorRepresentation } = {}
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options.color ?? '#F2F4F7',
    metalness: 1,
    roughness: 0.08,
    envMap,
    envMapIntensity: 1.6,
    iridescence: options.iridescence ?? 0.7,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [100, 600],
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    side: THREE.DoubleSide,
  });
}