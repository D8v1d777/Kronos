import * as THREE from 'three';

export interface StrapParams {
  type: 'link' | 'leather' | 'rubber' | 'nato';
  width: number; // mm
  length: number; // mm (total length)
  thickness: number; // mm
  linkCount?: number; // for link bracelets
  linkRadius?: number; // for link bracelets
  curvature?: number; // wrist curvature
}

export const defaultStrapParams: Record<string, StrapParams> = {
  link: {
    type: 'link',
    width: 22,
    length: 180,
    thickness: 4.5,
    linkCount: 14,
    linkRadius: 2.5,
    curvature: 0.15,
  },
  leather: {
    type: 'leather',
    width: 22,
    length: 180,
    thickness: 3.5,
    curvature: 0.15,
  },
  rubber: {
    type: 'rubber',
    width: 22,
    length: 180,
    thickness: 3.0,
    curvature: 0.15,
  },
  nato: {
    type: 'nato',
    width: 20,
    length: 260,
    thickness: 1.2,
    curvature: 0.15,
  },
};

const MM_TO_UNIT = 0.05;

export function createLinkStrapGeometry(params: StrapParams = defaultStrapParams.link): THREE.BufferGeometry {
  const p = { ...defaultStrapParams.link, ...params };
  const s = MM_TO_UNIT;

  const width = p.width * s;
  const thickness = p.thickness * s;
  const linkCount = p.linkCount || 14;
  const curvature = p.curvature || 0.15;

  // Single link geometry (figure-8 / hourglass shape)
  const linkShape = new THREE.Shape();
  const linkWidth = width;
  const linkHeight = width * 0.6;
  const waistRatio = 0.45;
  const cornerRadius = linkWidth * 0.15;

  // Figure-8 shape
  linkShape.moveTo(-linkWidth * 0.5 + cornerRadius, -linkHeight * 0.5);
  linkShape.lineTo(linkWidth * 0.5 - cornerRadius, -linkHeight * 0.5);
  linkShape.quadraticCurveTo(linkWidth * 0.5, -linkHeight * 0.5, linkWidth * 0.5, -linkHeight * 0.5 + cornerRadius);

  // Waist curve
  linkShape.lineTo(linkWidth * 0.5, -linkHeight * waistRatio);
  linkShape.quadraticCurveTo(linkWidth * 0.5, 0, linkWidth * waistRatio, 0);
  linkShape.quadraticCurveTo(linkWidth * 0.5, 0, linkWidth * 0.5, linkHeight * waistRatio);

  linkShape.lineTo(linkWidth * 0.5, linkHeight * 0.5 - cornerRadius);
  linkShape.quadraticCurveTo(linkWidth * 0.5, linkHeight * 0.5, linkWidth * 0.5 - cornerRadius, linkHeight * 0.5);
  linkShape.lineTo(-linkWidth * 0.5 + cornerRadius, linkHeight * 0.5);
  linkShape.quadraticCurveTo(-linkWidth * 0.5, linkHeight * 0.5, -linkWidth * 0.5, linkHeight * 0.5 - cornerRadius);

  linkShape.lineTo(-linkWidth * 0.5, linkHeight * waistRatio);
  linkShape.quadraticCurveTo(-linkWidth * 0.5, 0, -linkWidth * waistRatio, 0);
  linkShape.quadraticCurveTo(-linkWidth * 0.5, 0, -linkWidth * 0.5, -linkHeight * waistRatio);

  linkShape.lineTo(-linkWidth * 0.5, -linkHeight * 0.5 + cornerRadius);
  linkShape.quadraticCurveTo(-linkWidth * 0.5, -linkHeight * 0.5, -linkWidth * 0.5 + cornerRadius, -linkHeight * 0.5);

  const linkGeometry = new THREE.ExtrudeGeometry(linkShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: thickness * 0.25,
    bevelThickness: thickness * 0.15,
    steps: 1,
    curveSegments: 24,
  });
  linkGeometry.center();
  linkGeometry.rotateX(Math.PI / 2); // Lay flat

  // Calculate positions along curve
  const totalLength = p.length * s;
  const linkSpacing = totalLength / linkCount;
  const curveRadius = 1 / curvature;

  const positions: THREE.Vector3[] = [];
  const rotations: THREE.Euler[] = [];

  for (let i = 0; i < linkCount; i++) {
    const t = (i / (linkCount - 1)) - 0.5;
    const angle = t * curvature * 2; // Approximate wrist curve

    // Position along arc
    const x = Math.sin(angle) * curveRadius;
    const z = curveRadius - Math.cos(angle) * curveRadius - curveRadius;

    positions.push(new THREE.Vector3(x, 0, z + i * linkSpacing));

    // Rotation to follow curve
    rotations.push(new THREE.Euler(0, angle, 0));
  }

  // We'll use InstancedMesh in the component, return base geometry + layout data
  return {
    baseGeometry: linkGeometry,
    positions,
    rotations,
    linkCount,
  } as any;
}

export function createLeatherStrapGeometry(params: StrapParams = defaultStrapParams.leather): THREE.BufferGeometry {
  const p = { ...defaultStrapParams.leather, ...params };
  const s = MM_TO_UNIT;

  const width = p.width * s;
  const length = p.length * s;
  const thickness = p.thickness * s;

  // Main strap body - curved plane with rounded ends
  const shape = new THREE.Shape();
  const cornerRadius = width * 0.3;

  shape.moveTo(-width * 0.5 + cornerRadius, -length * 0.5);
  shape.lineTo(width * 0.5 - cornerRadius, -length * 0.5);
  shape.quadraticCurveTo(width * 0.5, -length * 0.5, width * 0.5, -length * 0.5 + cornerRadius);
  shape.lineTo(width * 0.5, length * 0.5 - cornerRadius);
  shape.quadraticCurveTo(width * 0.5, length * 0.5, width * 0.5 - cornerRadius, length * 0.5);
  shape.lineTo(-width * 0.5 + cornerRadius, length * 0.5);
  shape.quadraticCurveTo(-width * 0.5, length * 0.5, -width * 0.5, length * 0.5 - cornerRadius);
  shape.lineTo(-width * 0.5, -length * 0.5 + cornerRadius);
  shape.quadraticCurveTo(-width * 0.5, -length * 0.5, -width * 0.5 + cornerRadius, -length * 0.5);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 6,
    bevelSize: thickness * 0.3,
    bevelThickness: thickness * 0.2,
    steps: 1,
    curveSegments: 32,
  });
  geometry.center();

  // Add stitching holes
  const holeGeometry = new THREE.CylinderGeometry(thickness * 0.08, thickness * 0.08, thickness * 1.2, 8);
  const holeCount = 8;
  const holeSpacing = (length * 0.7) / (holeCount - 1);
  const holeOffset = width * 0.35;

  for (let i = 0; i < holeCount; i++) {
    const y = -length * 0.35 + i * holeSpacing;
    const hole1 = holeGeometry.clone();
    hole1.translate(-holeOffset, y, 0);
    hole1.rotateX(Math.PI / 2);

    const hole2 = holeGeometry.clone();
    hole2.translate(holeOffset, y, 0);
    hole2.rotateX(Math.PI / 2);

    // We'll handle boolean subtraction in the component via CSG or just render separately
  }

  geometry.computeVertexNormals();
  return geometry;
}

export function createRubberStrapGeometry(params: StrapParams = defaultStrapParams.rubber): THREE.BufferGeometry {
  const p = { ...defaultStrapParams.rubber, ...params };
  const s = MM_TO_UNIT;

  const width = p.width * s;
  const length = p.length * s;
  const thickness = p.thickness * s;

  // Rubber strap with texture details (holes, keeper loops)
  const shape = new THREE.Shape();
  const cornerRadius = width * 0.25;

  shape.moveTo(-width * 0.5 + cornerRadius, -length * 0.5);
  shape.lineTo(width * 0.5 - cornerRadius, -length * 0.5);
  shape.quadraticCurveTo(width * 0.5, -length * 0.5, width * 0.5, -length * 0.5 + cornerRadius);
  shape.lineTo(width * 0.5, length * 0.5 - cornerRadius);
  shape.quadraticCurveTo(width * 0.5, length * 0.5, width * 0.5 - cornerRadius, length * 0.5);
  shape.lineTo(-width * 0.5 + cornerRadius, length * 0.5);
  shape.quadraticCurveTo(-width * 0.5, length * 0.5, -width * 0.5, length * 0.5 - cornerRadius);
  shape.lineTo(-width * 0.5, -length * 0.5 + cornerRadius);
  shape.quadraticCurveTo(-width * 0.5, -length * 0.5, -width * 0.5 + cornerRadius, -length * 0.5);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: thickness * 0.4,
    bevelThickness: thickness * 0.3,
    steps: 1,
    curveSegments: 32,
  });
  geometry.center();

  // Add buckle holes
  const holeRadius = width * 0.08;
  const holeGeometry = new THREE.CylinderGeometry(holeRadius, holeRadius, thickness * 1.5, 12);
  const holePositions = [-0.3, -0.1, 0.1, 0.3]; // Relative positions

  for (const pos of holePositions) {
    const y = pos * length * 0.3;
    const hole = holeGeometry.clone();
    hole.translate(0, y, 0);
    hole.rotateX(Math.PI / 2);
    // Merge or render separately
  }

  geometry.computeVertexNormals();
  return geometry;
}

export function createNatoStrapGeometry(params: StrapParams = defaultStrapParams.nato): THREE.BufferGeometry {
  const p = { ...defaultStrapParams.nato, ...params };
  const s = MM_TO_UNIT;

  const width = p.width * s;
  const length = p.length * s; // Longer for NATO (goes under case)
  const thickness = p.thickness * s;

  // NATO is a single long strap with keeper loops
  const shape = new THREE.Shape();
  const cornerRadius = width * 0.2;

  shape.moveTo(-width * 0.5 + cornerRadius, -length * 0.5);
  shape.lineTo(width * 0.5 - cornerRadius, -length * 0.5);
  shape.quadraticCurveTo(width * 0.5, -length * 0.5, width * 0.5, -length * 0.5 + cornerRadius);
  shape.lineTo(width * 0.5, length * 0.5 - cornerRadius);
  shape.quadraticCurveTo(width * 0.5, length * 0.5, width * 0.5 - cornerRadius, length * 0.5);
  shape.lineTo(-width * 0.5 + cornerRadius, length * 0.5);
  shape.quadraticCurveTo(-width * 0.5, length * 0.5, -width * 0.5, length * 0.5 - cornerRadius);
  shape.lineTo(-width * 0.5, -length * 0.5 + cornerRadius);
  shape.quadraticCurveTo(-width * 0.5, -length * 0.5, -width * 0.5 + cornerRadius, -length * 0.5);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 32,
  });
  geometry.center();

  geometry.computeVertexNormals();
  return geometry;
}

// Clasp/buckle geometry
export function createClaspGeometry(strapWidth: number): THREE.BufferGeometry {
  const s = MM_TO_UNIT;
  const width = strapWidth * s;
  const height = width * 1.2;
  const depth = width * 0.4;

  // Deployant clasp (butterfly)
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, -height * 0.5);
  shape.lineTo(width * 0.5, -height * 0.5);
  shape.lineTo(width * 0.5, height * 0.5);
  shape.lineTo(-width * 0.5, height * 0.5);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: depth * 0.2,
    bevelThickness: depth * 0.15,
    steps: 1,
    curveSegments: 16,
  });
  geometry.center();
  geometry.computeVertexNormals();

  return geometry;
}

// Spring bar geometry (lug attachment)
export function createSpringBarGeometry(lugWidth: number): THREE.BufferGeometry {
  const s = MM_TO_UNIT;
  const diameter = 1.5 * s;
  const length = lugWidth * s * 1.1;

  const geometry = new THREE.CylinderGeometry(diameter, diameter, length, 12);
  geometry.rotateZ(Math.PI / 2);
  geometry.computeVertexNormals();

  return geometry;
}