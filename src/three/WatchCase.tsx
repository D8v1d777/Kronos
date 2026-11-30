import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface CaseParams {
  diameter: number; // mm, converted to scene units
  thickness: number;
  lugWidth: number;
  lugLength: number;
  bezelWidth: number;
  crownGuardWidth: number;
  crownGuardHeight: number;
  bevelRadius: number;
  segments: number;
}

export const defaultCaseParams: CaseParams = {
  diameter: 42,
  thickness: 11.2,
  lugWidth: 22,
  lugLength: 48,
  bezelWidth: 2.5,
  crownGuardWidth: 6,
  crownGuardHeight: 12,
  bevelRadius: 0.8,
  segments: 64,
};

// Convert mm to scene units (1 unit = 1mm roughly, but scaled)
const MM_TO_UNIT = 0.05;

export function createWatchCaseGeometry(params: CaseParams = defaultCaseParams): THREE.BufferGeometry {
  const p = { ...defaultCaseParams, ...params };
  const s = MM_TO_UNIT;

  // Main case body: rounded rectangle extruded
  const caseRadius = p.diameter * s * 0.5;
  const caseThickness = p.thickness * s;
  const bezelWidth = p.bezelWidth * s;
  const bevelRadius = p.bevelRadius * s;

  // Create the case shape (rounded rectangle)
  const shape = new THREE.Shape();
  const cornerRadius = caseRadius * 0.15;
  const halfWidth = caseRadius;
  const halfHeight = caseRadius;

  shape.moveTo(-halfWidth + cornerRadius, -halfHeight);
  shape.lineTo(halfWidth - cornerRadius, -halfHeight);
  shape.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + cornerRadius);
  shape.lineTo(halfWidth, halfHeight - cornerRadius);
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - cornerRadius, halfHeight);
  shape.lineTo(-halfWidth + cornerRadius, halfHeight);
  shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - cornerRadius);
  shape.lineTo(-halfWidth, -halfHeight + cornerRadius);
  shape.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + cornerRadius, -halfHeight);

  // Extrude settings
  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: caseThickness,
    bevelEnabled: true,
    bevelSegments: 8,
    bevelSize: bevelRadius,
    bevelThickness: bevelRadius * 0.5,
    steps: 1,
    curveSegments: p.segments,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();

  // Create bezel as separate geometry (thin ring on top)
  const bezelShape = new THREE.Shape();
  const innerRadius = caseRadius - bezelWidth;
  const outerRadius = caseRadius;

  bezelShape.moveTo(-outerRadius + cornerRadius, -outerRadius);
  bezelShape.lineTo(outerRadius - cornerRadius, -outerRadius);
  bezelShape.quadraticCurveTo(outerRadius, -outerRadius, outerRadius, -outerRadius + cornerRadius);
  bezelShape.lineTo(outerRadius, outerRadius - cornerRadius);
  bezelShape.quadraticCurveTo(outerRadius, outerRadius, outerRadius - cornerRadius, outerRadius);
  bezelShape.lineTo(-outerRadius + cornerRadius, outerRadius);
  bezelShape.quadraticCurveTo(-outerRadius, outerRadius, -outerRadius, outerRadius - cornerRadius);
  bezelShape.lineTo(-outerRadius, -outerRadius + cornerRadius);
  bezelShape.quadraticCurveTo(-outerRadius, -outerRadius, -outerRadius + cornerRadius, -outerRadius);

  // Inner cutout
  const innerShape = new THREE.Path();
  innerShape.moveTo(-innerRadius + cornerRadius * 0.5, -innerRadius);
  innerShape.lineTo(innerRadius - cornerRadius * 0.5, -innerRadius);
  innerShape.quadraticCurveTo(innerRadius, -innerRadius, innerRadius, -innerRadius + cornerRadius * 0.5);
  innerShape.lineTo(innerRadius, innerRadius - cornerRadius * 0.5);
  innerShape.quadraticCurveTo(innerRadius, innerRadius, innerRadius - cornerRadius * 0.5, innerRadius);
  innerShape.lineTo(-innerRadius + cornerRadius * 0.5, innerRadius);
  innerShape.quadraticCurveTo(-innerRadius, innerRadius, -innerRadius, innerRadius - cornerRadius * 0.5);
  innerShape.lineTo(-innerRadius, -innerRadius + cornerRadius * 0.5);
  innerShape.quadraticCurveTo(-innerRadius, -innerRadius, -innerRadius + cornerRadius * 0.5, -innerRadius);

  bezelShape.holes.push(innerShape);

  const bezelGeometry = new THREE.ExtrudeGeometry(bezelShape, {
    depth: caseThickness * 0.15,
    bevelEnabled: true,
    bevelSegments: 6,
    bevelSize: bevelRadius * 0.3,
    bevelThickness: bevelRadius * 0.2,
    steps: 1,
    curveSegments: p.segments,
  });
  bezelGeometry.center();
  bezelGeometry.translate(0, 0, caseThickness * 0.5);

  // Crown guards (two protrusions at 3 o'clock)
  const guardWidth = p.crownGuardWidth * s;
  const guardHeight = p.crownGuardHeight * s;
  const guardDepth = caseThickness * 0.6;

  const guardShape = new THREE.Shape();
  const guardCorner = guardWidth * 0.3;
  guardShape.moveTo(-guardWidth * 0.5 + guardCorner, -guardHeight * 0.5);
  guardShape.lineTo(guardWidth * 0.5 - guardCorner, -guardHeight * 0.5);
  guardShape.quadraticCurveTo(guardWidth * 0.5, -guardHeight * 0.5, guardWidth * 0.5, -guardHeight * 0.5 + guardCorner);
  guardShape.lineTo(guardWidth * 0.5, guardHeight * 0.5 - guardCorner);
  guardShape.quadraticCurveTo(guardWidth * 0.5, guardHeight * 0.5, guardWidth * 0.5 - guardCorner, guardHeight * 0.5);
  guardShape.lineTo(-guardWidth * 0.5 + guardCorner, guardHeight * 0.5);
  guardShape.quadraticCurveTo(-guardWidth * 0.5, guardHeight * 0.5, -guardWidth * 0.5, guardHeight * 0.5 - guardCorner);
  guardShape.lineTo(-guardWidth * 0.5, -guardHeight * 0.5 + guardCorner);
  guardShape.quadraticCurveTo(-guardWidth * 0.5, -guardHeight * 0.5, -guardWidth * 0.5 + guardCorner, -guardHeight * 0.5);

  const guardGeometry = new THREE.ExtrudeGeometry(guardShape, {
    depth: guardDepth,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: guardWidth * 0.2,
    bevelThickness: guardWidth * 0.1,
    steps: 1,
    curveSegments: 16,
  });
  guardGeometry.center();

  // Position guards at 3 o'clock (right side)
  const guardOffsetX = caseRadius * 0.85;
  const guardOffsetZ = caseThickness * 0.2;

  const upperGuard = guardGeometry.clone();
  upperGuard.translate(guardOffsetX, -guardHeight * 0.3, guardOffsetZ);

  const lowerGuard = guardGeometry.clone();
  lowerGuard.translate(guardOffsetX, guardHeight * 0.3, guardOffsetZ);

  // Lugs (four attachment points)
  const lugWidth = p.lugWidth * s;
  const lugLength = p.lugLength * s;
  const lugThickness = caseThickness * 0.4;

  const lugShape = new THREE.Shape();
  const lugCorner = lugWidth * 0.25;
  lugShape.moveTo(-lugWidth * 0.5 + lugCorner, -lugLength * 0.5);
  lugShape.lineTo(lugWidth * 0.5 - lugCorner, -lugLength * 0.5);
  lugShape.quadraticCurveTo(lugWidth * 0.5, -lugLength * 0.5, lugWidth * 0.5, -lugLength * 0.5 + lugCorner);
  lugShape.lineTo(lugWidth * 0.5, lugLength * 0.5 - lugCorner);
  lugShape.quadraticCurveTo(lugWidth * 0.5, lugLength * 0.5, lugWidth * 0.5 - lugCorner, lugLength * 0.5);
  lugShape.lineTo(-lugWidth * 0.5 + lugCorner, lugLength * 0.5);
  lugShape.quadraticCurveTo(-lugWidth * 0.5, lugLength * 0.5, -lugWidth * 0.5, lugLength * 0.5 - lugCorner);
  lugShape.lineTo(-lugWidth * 0.5, -lugLength * 0.5 + lugCorner);
  lugShape.quadraticCurveTo(-lugWidth * 0.5, -lugLength * 0.5, -lugWidth * 0.5 + lugCorner, -lugLength * 0.5);

  const lugGeometry = new THREE.ExtrudeGeometry(lugShape, {
    depth: lugThickness,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: lugWidth * 0.15,
    bevelThickness: lugWidth * 0.1,
    steps: 1,
    curveSegments: 16,
  });
  lugGeometry.center();

  // Position four lugs
  const lugPositions = [
    { x: 0, y: -caseRadius * 1.1, z: 0 }, // 12 o'clock
    { x: 0, y: caseRadius * 1.1, z: 0 },  // 6 o'clock
    { x: caseRadius * 1.1, y: 0, z: 0 },  // 3 o'clock
    { x: -caseRadius * 1.1, y: 0, z: 0 }, // 9 o'clock
  ];

  const lugMeshes = lugPositions.map(pos => {
    const g = lugGeometry.clone();
    g.translate(pos.x, pos.y, pos.z);
    return g;
  });

  // Merge all geometries
  const geometries = [geometry, bezelGeometry, upperGuard, lowerGuard, ...lugMeshes];

  // Use BufferGeometryUtils to merge
  const mergedGeometry = mergeGeometries(geometries, false);
  if (mergedGeometry) {
    mergedGeometry.computeVertexNormals();
    return mergedGeometry;
  }

  geometry.computeVertexNormals();
  return geometry;
}

// Separate geometry for bezel (for different material)
export function createBezelGeometry(params: CaseParams = defaultCaseParams): THREE.BufferGeometry {
  const p = { ...defaultCaseParams, ...params };
  const s = MM_TO_UNIT;

  const caseRadius = p.diameter * s * 0.5;
  const caseThickness = p.thickness * s;
  const bezelWidth = p.bezelWidth * s;
  const cornerRadius = caseRadius * 0.15;

  const outerRadius = caseRadius;
  const innerRadius = caseRadius - bezelWidth;

  const shape = new THREE.Shape();
  shape.moveTo(-outerRadius + cornerRadius, -outerRadius);
  shape.lineTo(outerRadius - cornerRadius, -outerRadius);
  shape.quadraticCurveTo(outerRadius, -outerRadius, outerRadius, -outerRadius + cornerRadius);
  shape.lineTo(outerRadius, outerRadius - cornerRadius);
  shape.quadraticCurveTo(outerRadius, outerRadius, outerRadius - cornerRadius, outerRadius);
  shape.lineTo(-outerRadius + cornerRadius, outerRadius);
  shape.quadraticCurveTo(-outerRadius, outerRadius, -outerRadius, outerRadius - cornerRadius);
  shape.lineTo(-outerRadius, -outerRadius + cornerRadius);
  shape.quadraticCurveTo(-outerRadius, -outerRadius, -outerRadius + cornerRadius, -outerRadius);

  const innerShape = new THREE.Path();
  innerShape.moveTo(-innerRadius + cornerRadius * 0.5, -innerRadius);
  innerShape.lineTo(innerRadius - cornerRadius * 0.5, -innerRadius);
  innerShape.quadraticCurveTo(innerRadius, -innerRadius, innerRadius, -innerRadius + cornerRadius * 0.5);
  innerShape.lineTo(innerRadius, innerRadius - cornerRadius * 0.5);
  innerShape.quadraticCurveTo(innerRadius, innerRadius, innerRadius - cornerRadius * 0.5, innerRadius);
  innerShape.lineTo(-innerRadius + cornerRadius * 0.5, innerRadius);
  innerShape.quadraticCurveTo(-innerRadius, innerRadius, -innerRadius, innerRadius - cornerRadius * 0.5);
  innerShape.lineTo(-innerRadius, -innerRadius + cornerRadius * 0.5);
  innerShape.quadraticCurveTo(-innerRadius, -innerRadius, -innerRadius + cornerRadius * 0.5, -innerRadius);

  shape.holes.push(innerShape);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: caseThickness * 0.15,
    bevelEnabled: true,
    bevelSegments: 6,
    bevelSize: bezelWidth * 0.2,
    bevelThickness: bezelWidth * 0.1,
    steps: 1,
    curveSegments: p.segments,
  });
  geometry.center();
  geometry.translate(0, 0, caseThickness * 0.5);
  geometry.computeVertexNormals();

  return geometry;
}

// Crystal geometry (sapphire)
export function createCrystalGeometry(params: CaseParams = defaultCaseParams): THREE.BufferGeometry {
  const p = { ...defaultCaseParams, ...params };
  const s = MM_TO_UNIT;

  const caseRadius = p.diameter * s * 0.5;
  const crystalThickness = p.thickness * s * 0.12;
  const innerRadius = caseRadius - p.bezelWidth * s * 1.2;
  const cornerRadius = innerRadius * 0.1;

  const shape = new THREE.Shape();
  shape.moveTo(-innerRadius + cornerRadius, -innerRadius);
  shape.lineTo(innerRadius - cornerRadius, -innerRadius);
  shape.quadraticCurveTo(innerRadius, -innerRadius, innerRadius, -innerRadius + cornerRadius);
  shape.lineTo(innerRadius, innerRadius - cornerRadius);
  shape.quadraticCurveTo(innerRadius, innerRadius, innerRadius - cornerRadius, innerRadius);
  shape.lineTo(-innerRadius + cornerRadius, innerRadius);
  shape.quadraticCurveTo(-innerRadius, innerRadius, -innerRadius, innerRadius - cornerRadius);
  shape.lineTo(-innerRadius, -innerRadius + cornerRadius);
  shape.quadraticCurveTo(-innerRadius, -innerRadius, -innerRadius + cornerRadius, -innerRadius);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: crystalThickness,
    bevelEnabled: true,
    bevelSegments: 8,
    bevelSize: innerRadius * 0.05,
    bevelThickness: innerRadius * 0.03,
    steps: 1,
    curveSegments: p.segments,
  });
  geometry.center();
  geometry.translate(0, 0, p.thickness * s * 0.5 + crystalThickness * 0.5);
  geometry.computeVertexNormals();

  return geometry;
}