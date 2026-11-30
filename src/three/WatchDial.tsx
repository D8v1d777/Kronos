import * as THREE from 'three';

export interface DialParams {
  diameter: number; // mm
  thickness: number;
  centerHoleDiameter: number;
  subdialCount: number;
  subdialPositions: Array<{ angle: number; radius: number; size: number }>;
  hourMarkers: boolean;
  appliedIndices: boolean;
}

export const defaultDialParams: DialParams = {
  diameter: 36,
  thickness: 1.2,
  centerHoleDiameter: 2.5,
  subdialCount: 2,
  subdialPositions: [
    { angle: -Math.PI / 2, radius: 0.35, size: 0.2 }, // 6 o'clock - seconds
    { angle: Math.PI / 6, radius: 0.35, size: 0.18 }, // 2 o'clock - date/chrono
  ],
  hourMarkers: true,
  appliedIndices: true,
};

const MM_TO_UNIT = 0.05;

export function createDialGeometry(params: DialParams = defaultDialParams): THREE.BufferGeometry {
  const p = { ...defaultDialParams, ...params };
  const s = MM_TO_UNIT;

  const radius = p.diameter * s * 0.5;
  const thickness = p.thickness * s;
  const centerHoleRadius = p.centerHoleDiameter * s * 0.5;

  // Main dial disc with center hole
  const outerShape = new THREE.Shape();
  outerShape.moveTo(radius, 0);
  outerShape.absarc(0, 0, radius, 0, Math.PI * 2, false);

  const innerShape = new THREE.Path();
  innerShape.moveTo(centerHoleRadius, 0);
  innerShape.absarc(0, 0, centerHoleRadius, 0, Math.PI * 2, true);

  outerShape.holes.push(innerShape);

  const geometry = new THREE.ExtrudeGeometry(outerShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: thickness * 0.15,
    bevelThickness: thickness * 0.1,
    steps: 1,
    curveSegments: 64,
  });
  geometry.center();

  // Subdials (recessed)
  if (p.subdialCount > 0) {
    const subdialDepth = thickness * 0.3;

    for (const subdial of p.subdialPositions) {
      const subRadius = radius * subdial.size;
      const subShape = new THREE.Shape();
      subShape.moveTo(subRadius, 0);
      subShape.absarc(0, 0, subRadius, 0, Math.PI * 2, false);

      // Position subdial
      const x = Math.cos(subdial.angle) * radius * subdial.radius;
      const y = Math.sin(subdial.angle) * radius * subdial.radius;

      const subGeometry = new THREE.ExtrudeGeometry(subShape, {
        depth: subdialDepth,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: subRadius * 0.08,
        bevelThickness: subRadius * 0.05,
        steps: 1,
        curveSegments: 32,
      });
      subGeometry.center();
      subGeometry.translate(x, y, thickness * 0.5 - subdialDepth * 0.5);

      // Merge (using BufferGeometryUtils in component)
    }
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();

  return geometry;
}

// Hour markers / indices as separate geometry
export function createHourMarkersGeometry(params: DialParams = defaultDialParams): THREE.BufferGeometry {
  const p = { ...defaultDialParams, ...params };
  const s = MM_TO_UNIT;

  const radius = p.diameter * s * 0.5;
  const markerRadius = radius * 0.85;
  const markerLength = radius * 0.12;
  const markerWidth = radius * 0.025;
  const markerHeight = radius * 0.015;

  // Create a single marker (rectangular prism)
  const markerShape = new THREE.Shape();
  markerShape.moveTo(-markerWidth * 0.5, -markerLength * 0.5);
  markerShape.lineTo(markerWidth * 0.5, -markerLength * 0.5);
  markerShape.lineTo(markerWidth * 0.5, markerLength * 0.5);
  markerShape.lineTo(-markerWidth * 0.5, markerLength * 0.5);

  const markerGeometry = new THREE.ExtrudeGeometry(markerShape, {
    depth: markerHeight,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: markerHeight * 0.3,
    bevelThickness: markerHeight * 0.2,
    steps: 1,
    curveSegments: 4,
  });
  markerGeometry.center();
  markerGeometry.translate(0, markerRadius + markerLength * 0.5, 0);

  // For applied indices (3D metal markers), create 12 instances
  // For printed markers, just return single geometry for instancing
  return markerGeometry;
}

// Subdial geometry
export function createSubdialGeometry(
  radius: number,
  depth: number,
  _divisions: number = 60
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(radius, 0);
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: radius * 0.08,
    bevelThickness: radius * 0.05,
    steps: 1,
    curveSegments: 32,
  });
  geometry.center();
  geometry.computeVertexNormals();

  return geometry;
}

// Hands geometry
export interface HandParams {
  hourLength: number; // ratio of radius
  minuteLength: number;
  secondLength: number;
  hourWidth: number;
  minuteWidth: number;
  secondWidth: number;
  counterWeight: number;
  thickness: number;
}

export const defaultHandParams: HandParams = {
  hourLength: 0.5,
  minuteLength: 0.75,
  secondLength: 0.85,
  hourWidth: 0.035,
  minuteWidth: 0.025,
  secondWidth: 0.01,
  counterWeight: 0.12,
  thickness: 0.008,
};

export function createHandGeometry(params: HandParams = defaultHandParams, radius: number): THREE.BufferGeometry {
  const p = { ...defaultHandParams, ...params };
  const r = radius;

  // Hour hand - broad, tapered
  const hourShape = new THREE.Shape();
  const hLen = r * p.hourLength;
  const hWid = r * p.hourWidth;
  const cw = r * p.counterWeight;

  hourShape.moveTo(-cw, -hWid * 0.5);
  hourShape.lineTo(-cw, hWid * 0.5);
  hourShape.lineTo(0, hWid * 0.5);
  hourShape.lineTo(hLen, 0);
  hourShape.lineTo(0, -hWid * 0.5);
  hourShape.lineTo(-cw, -hWid * 0.5);

  const hourGeo = new THREE.ExtrudeGeometry(hourShape, {
    depth: r * p.thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: r * p.thickness * 0.3,
    bevelThickness: r * p.thickness * 0.2,
    steps: 1,
    curveSegments: 8,
  });
  hourGeo.center();
  hourGeo.translate(0, 0, r * p.thickness * 0.5);

  // Minute hand - slimmer, longer
  const minuteShape = new THREE.Shape();
  const mLen = r * p.minuteLength;
  const mWid = r * p.minuteWidth;

  minuteShape.moveTo(-cw * 0.7, -mWid * 0.5);
  minuteShape.lineTo(-cw * 0.7, mWid * 0.5);
  minuteShape.lineTo(0, mWid * 0.5);
  minuteShape.lineTo(mLen, 0);
  minuteShape.lineTo(0, -mWid * 0.5);
  minuteShape.lineTo(-cw * 0.7, -mWid * 0.5);

  const minuteGeo = new THREE.ExtrudeGeometry(minuteShape, {
    depth: r * p.thickness * 0.8,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: r * p.thickness * 0.25,
    bevelThickness: r * p.thickness * 0.15,
    steps: 1,
    curveSegments: 8,
  });
  minuteGeo.center();
  minuteGeo.translate(0, 0, r * p.thickness * 1.0);

  // Second hand - thin needle with counterweight
  const secondShape = new THREE.Shape();
  const sLen = r * p.secondLength;
  const sWid = r * p.secondWidth;

  secondShape.moveTo(-cw * 1.2, -sWid * 0.5);
  secondShape.lineTo(-cw * 1.2, sWid * 0.5);
  secondShape.lineTo(0, sWid * 0.5);
  secondShape.lineTo(sLen, 0);
  secondShape.lineTo(0, -sWid * 0.5);
  secondShape.lineTo(-cw * 1.2, -sWid * 0.5);

  const secondGeo = new THREE.ExtrudeGeometry(secondShape, {
    depth: r * p.thickness * 0.5,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 4,
  });
  secondGeo.center();
  secondGeo.translate(0, 0, r * p.thickness * 1.5);

  // Center pinion
  const pinionGeo = new THREE.CylinderGeometry(r * 0.025, r * 0.03, r * p.thickness * 2, 16);
  pinionGeo.translate(0, 0, r * p.thickness * 2.5);

  return {
    hour: hourGeo,
    minute: minuteGeo,
    second: secondGeo,
    pinion: pinionGeo,
  } as any;
}

// Date window / cyclops
export function createDateWindowGeometry(params: DialParams = defaultDialParams): THREE.BufferGeometry {
  const p = { ...defaultDialParams, ...params };
  const s = MM_TO_UNIT;
  const radius = p.diameter * s * 0.5;

  // Date window at 3 o'clock
  const windowWidth = radius * 0.18;
  const windowHeight = radius * 0.12;
  const windowDepth = p.thickness * s * 0.5;

  const shape = new THREE.Shape();
  const cornerRadius = windowWidth * 0.15;
  shape.moveTo(-windowWidth * 0.5 + cornerRadius, -windowHeight * 0.5);
  shape.lineTo(windowWidth * 0.5 - cornerRadius, -windowHeight * 0.5);
  shape.quadraticCurveTo(windowWidth * 0.5, -windowHeight * 0.5, windowWidth * 0.5, -windowHeight * 0.5 + cornerRadius);
  shape.lineTo(windowWidth * 0.5, windowHeight * 0.5 - cornerRadius);
  shape.quadraticCurveTo(windowWidth * 0.5, windowHeight * 0.5, windowWidth * 0.5 - cornerRadius, windowHeight * 0.5);
  shape.lineTo(-windowWidth * 0.5 + cornerRadius, windowHeight * 0.5);
  shape.quadraticCurveTo(-windowWidth * 0.5, windowHeight * 0.5, -windowWidth * 0.5, windowHeight * 0.5 - cornerRadius);
  shape.lineTo(-windowWidth * 0.5, -windowHeight * 0.5 + cornerRadius);
  shape.quadraticCurveTo(-windowWidth * 0.5, -windowHeight * 0.5, -windowWidth * 0.5 + cornerRadius, -windowHeight * 0.5);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: windowDepth,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: windowDepth * 0.3,
    bevelThickness: windowDepth * 0.2,
    steps: 1,
    curveSegments: 16,
  });
  geometry.center();
  geometry.translate(radius * 0.75, 0, p.thickness * s * 0.5 + windowDepth * 0.5);
  geometry.computeVertexNormals();

  return geometry;
}

// Cyclops lens (magnifier on crystal)
export function createCyclopsGeometry(params: DialParams = defaultDialParams): THREE.BufferGeometry {
  const p = { ...defaultDialParams, ...params };
  const s = MM_TO_UNIT;
  const radius = p.diameter * s * 0.5;

  const cyclopsRadius = radius * 0.12;
  const cyclopsHeight = radius * 0.08;

  const geometry = new THREE.CylinderGeometry(cyclopsRadius, cyclopsRadius * 0.9, cyclopsHeight, 32);
  geometry.translate(radius * 0.75, 0, p.thickness * s * 0.12 + cyclopsHeight * 0.5);
  geometry.computeVertexNormals();

  return geometry;
}