import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface CrownParams {
  diameter: number; // mm
  height: number;
  knurlCount: number;
  knurlDepth: number;
  segments: number;
}

export const defaultCrownParams: CrownParams = {
  diameter: 6,
  height: 7,
  knurlCount: 28,
  knurlDepth: 0.15,
  segments: 64,
};

const MM_TO_UNIT = 0.05;

export function createCrownGeometry(params: CrownParams = defaultCrownParams): THREE.BufferGeometry {
  const p = { ...defaultCrownParams, ...params };
  const s = MM_TO_UNIT;

  const radius = p.diameter * s * 0.5;
  const height = p.height * s;
  const knurlDepth = p.knurlDepth * s;

  // Create a cylinder with knurling on the sides
  // We'll build this manually for precise knurling control

  const segments = p.segments;
  const knurlCount = p.knurlCount;
  const heightSegments = 16;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Generate vertices for knurled cylinder
  for (let h = 0; h <= heightSegments; h++) {
    const v = h / heightSegments;
    const y = (v - 0.5) * height;
    const yNormal = 0; // Side normals point outward

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const angle = u * Math.PI * 2;

      // Knurling pattern: sinusoidal variation in radius
      const knurlPhase = angle * knurlCount;
      const knurl = Math.sin(knurlPhase) * knurlDepth;
      const r = radius + knurl;

      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      positions.push(x, y, z);

      // Normal: mostly radial, slightly up/down for knurl edges
      const nx = Math.cos(angle);
      const nz = Math.sin(angle);
      normals.push(nx, yNormal, nz);

      uvs.push(u, v);
    }
  }

  // Top cap (flat with slight dome)
  const topCenter = positions.length / 3;
  positions.push(0, height * 0.5, 0);
  normals.push(0, 1, 0);
  uvs.push(0.5, 0.5);

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const angle = u * Math.PI * 2;
    const knurlPhase = angle * knurlCount;
    const knurl = Math.sin(knurlPhase) * knurlDepth * 0.3;
    const r = radius + knurl;

    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    positions.push(x, height * 0.5, z);
    normals.push(0, 1, 0);
    uvs.push(u, 0);
  }

  // Bottom cap
  const bottomCenter = positions.length / 3;
  positions.push(0, -height * 0.5, 0);
  normals.push(0, -1, 0);
  uvs.push(0.5, 0.5);

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const angle = u * Math.PI * 2;
    const knurlPhase = angle * knurlCount;
    const knurl = Math.sin(knurlPhase) * knurlDepth * 0.3;
    const r = radius + knurl;

    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    positions.push(x, -height * 0.5, z);
    normals.push(0, -1, 0);
    uvs.push(u, 1);
  }

  // Generate indices for side faces
  for (let h = 0; h < heightSegments; h++) {
    for (let i = 0; i < segments; i++) {
      const a = h * (segments + 1) + i;
      const b = h * (segments + 1) + i + 1;
      const c = (h + 1) * (segments + 1) + i;
      const d = (h + 1) * (segments + 1) + i + 1;

      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Top cap indices
  for (let i = 0; i < segments; i++) {
    const a = topCenter;
    const b = topCenter + 1 + i;
    const c = topCenter + 1 + i + 1;
    indices.push(a, c, b); // Reversed for correct winding
  }

  // Bottom cap indices
  for (let i = 0; i < segments; i++) {
    const a = bottomCenter;
    const b = bottomCenter + 1 + i;
    const c = bottomCenter + 1 + i + 1;
    indices.push(a, b, c);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();

  return geometry;
}

// Crown shaft (the post that goes into the case)
export function createCrownShaftGeometry(params: CrownParams = defaultCrownParams): THREE.BufferGeometry {
  const p = { ...defaultCrownParams, ...params };
  const s = MM_TO_UNIT;

  const radius = p.diameter * s * 0.35; // Shaft is thinner
  const height = p.height * s * 1.2; // Longer shaft

  const geometry = new THREE.CylinderGeometry(radius, radius, height, 32, 4, false);
  geometry.translate(0, -height * 0.5, 0);
  geometry.computeVertexNormals();

  return geometry;
}

// Crown with integrated guards (for 3D printing style)
export function createCrownWithGuardsGeometry(params: CrownParams = defaultCrownParams): THREE.BufferGeometry {
  const crownGeo = createCrownGeometry(params);
  const shaftGeo = createCrownShaftGeometry(params);

  // Merge them
  const merged = mergeGeometries([crownGeo, shaftGeo], false);
  if (merged) {
    merged.computeVertexNormals();
    return merged;
  }

  return crownGeo;
}