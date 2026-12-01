import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from './ThreeContext';
import { createWatchCaseGeometry, createBezelGeometry, createCrystalGeometry } from './WatchCase';
import { createCrownGeometry } from './WatchCrown';
import { createLinkStrapGeometry, createLeatherStrapGeometry, createRubberStrapGeometry, createNatoStrapGeometry, defaultStrapParams } from './WatchStrap';
import { createDialGeometry, createHourMarkersGeometry, createHandGeometry, createDateWindowGeometry, createCyclopsGeometry } from './WatchDial';
import { createWatchCaseMaterial, createBevelMaterial, caseMaterials } from './shaders/watchCaseMaterial';
import { createDialMaterialSimple } from './shaders/dialMaterial';
import { createLumeMaterialSimple } from './shaders/lumeMaterial';
import { createSapphireMaterialSimple } from './shaders/sapphireMaterial';
import { createStrapMaterial } from './shaders/strapMaterial';

interface WatchHeroProps {
  className?: string;
  'aria-label'?: string;
  quality?: 'low' | 'medium' | 'high';
  /** Keep the main hero watch active when constrained devices fall back elsewhere. */
  primary?: boolean;
  /** Scroll progress 0-1 for morphing through states */
  morphProgress?: number;
  /** Current material key */
  materialKey?: keyof typeof caseMaterials;
  /** Strap type */
  strapType?: 'link' | 'leather' | 'rubber' | 'nato';
}

export function WatchHero({
  className = '',
  'aria-label': ariaLabel = 'Kronos luxury smartwatch - titanium case with link bracelet',
  quality = 'high',
  primary = false,
  morphProgress = 0,
  materialKey = 'titanium',
  strapType = 'link',
}: WatchHeroProps) {
  const constrainedDevice = (() => {
    if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const mobile = window.matchMedia('(max-width: 700px)').matches || navigator.maxTouchPoints > 0;
    const memory = nav.deviceMemory;
    const cores = navigator.hardwareConcurrency;
    return mobile && (
      (typeof memory === 'number' && memory <= 2) ||
      (typeof cores === 'number' && cores <= 2) ||
      (typeof memory === 'number' && memory <= 4 && typeof cores === 'number' && cores <= 4)
    );
  })();
  const effectiveQuality = constrainedDevice ? 'low' : quality;
  const useFallback = constrainedDevice && !primary;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { renderer, envMap, registerCanvas, unregisterCanvas, setAnimateObjects, getCanvasScene, webglError: contextWebglError } = useThree();
  const [localWebglError, setLocalWebglError] = useState(false);
  const webglError = contextWebglError || localWebglError;

  // Refs for frequently changing values
  const morphProgressRef = useRef(morphProgress);
  const materialKeyRef = useRef(materialKey);
  const strapTypeRef = useRef(strapType);
  const lastMorphProgressRef = useRef(0);

  // Scene objects refs
  const caseMeshRef = useRef<THREE.Mesh | null>(null);
  const bezelMeshRef = useRef<THREE.Mesh | null>(null);
  const crystalMeshRef = useRef<THREE.Mesh | null>(null);
  const crownMeshRef = useRef<THREE.Mesh | null>(null);
  const dialMeshRef = useRef<THREE.Mesh | null>(null);
  const handsGroupRef = useRef<THREE.Group | null>(null);
  const hourHandRef = useRef<THREE.Mesh | null>(null);
  const minuteHandRef = useRef<THREE.Mesh | null>(null);
  const secondHandRef = useRef<THREE.Mesh | null>(null);
  const strapMeshesRef = useRef<THREE.Mesh[]>([]);
  const hourMarkersRef = useRef<THREE.InstancedMesh | null>(null);
  const dateWindowRef = useRef<THREE.Mesh | null>(null);
  const cyclopsRef = useRef<THREE.Mesh | null>(null);

  // Exploded state
  const explodedPositionsRef = useRef<Map<THREE.Object3D, THREE.Vector3>>(new Map());
  const originalPositionsRef = useRef<Map<THREE.Object3D, THREE.Vector3>>(new Map());

  // Pointer interaction
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // Disposal refs
  const disposeRefs = useRef({
    geometries: [] as THREE.BufferGeometry[],
    materials: [] as THREE.Material[],
  });

  // Update refs when props change
  useEffect(() => { morphProgressRef.current = morphProgress; }, [morphProgress]);
  useEffect(() => { materialKeyRef.current = materialKey; }, [materialKey]);
  useEffect(() => { strapTypeRef.current = strapType; }, [strapType]);

  // Initialize scene content once
  const initializedRef = useRef(false);
  const renderSceneRef = useRef<THREE.Scene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (useFallback || !canvas || initializedRef.current) return;

    const context = canvas.getContext('webgl2', { alpha: true }) || canvas.getContext('webgl', { alpha: true });
    if (!context) {
      setLocalWebglError(true);
      return;
    }
    const mount = canvas.parentElement;
    if (!mount) return;

    // Register before creating resources so every object is owned by this canvas scene.
    registerCanvas(canvas, { quality: effectiveQuality, priority: primary ? 100 : 50 });
    const renderScene = getCanvasScene(canvas);
    if (!renderScene) return;
    renderSceneRef.current = renderScene;

    if (!renderer || !envMap) return;

    // If ThreeContext already detected WebGL failure, skip initialization
    if (webglError) return;

    try {
      const small = window.matchMedia('(max-width: 700px)').matches;
      const qualityPresets = {
        low: { subdivisions: 16 },
        medium: { subdivisions: 24 },
        high: { subdivisions: 32 },
      };
      const preset = small || constrainedDevice ? qualityPresets.low : qualityPresets[effectiveQuality];

      // Create materials
      const materialPreset = caseMaterials[materialKeyRef.current];
      const caseMaterial = createWatchCaseMaterial(envMap, materialPreset, {
        iridescence: 0.25,
        envMapIntensity: 1.6,
      });
      const bevelMaterial = createBevelMaterial(envMap, materialPreset.color, {
        roughness: 0.05,
        metalness: 1.0,
      });
      const dialMaterial = createDialMaterialSimple(envMap, {
        baseColor: materialKeyRef.current === 'gold' ? 0x1A1A2E : 0x0A0A1A,
        accentColor: 0xD4BA7A,
        envMapIntensity: 0.6,
      });
      const lumeMaterial = createLumeMaterialSimple({ color: 0x7AFF2A, opacity: 0.9 });
      const sapphireMaterial = createSapphireMaterialSimple(envMap);
      const strapMaterial = createStrapMaterial(envMap, { type: strapTypeRef.current });

      disposeRefs.current.materials.push(
        caseMaterial, bevelMaterial, dialMaterial, lumeMaterial,
        sapphireMaterial, strapMaterial
      );

      // Create geometries - reduced subdivisions
      const caseGeometry = createWatchCaseGeometry({ subdivisions: preset.subdivisions } as any);
      const bezelGeometry = createBezelGeometry({ subdivisions: preset.subdivisions } as any);
      const crystalGeometry = createCrystalGeometry({ subdivisions: preset.subdivisions } as any);
      const crownGeometry = createCrownGeometry({
        diameter: 6,
        height: 7,
        knurlCount: 20, // Reduced from 28
        knurlDepth: 0.15,
        segments: preset.subdivisions
      });
      const dialGeometry = createDialGeometry({ subdivisions: preset.subdivisions } as any);
      const hourMarkersGeometry = createHourMarkersGeometry({ subdivisions: preset.subdivisions } as any);
      const handGeometries = createHandGeometry({
        hourLength: 0.5,
        minuteLength: 0.75,
        secondLength: 0.85,
        hourWidth: 0.035,
        minuteWidth: 0.025,
        secondWidth: 0.01,
        counterWeight: 0.12,
        thickness: 0.008,
      }, dialGeometry.boundingSphere?.radius || 0.9) as unknown as {
        hour: THREE.BufferGeometry;
        minute: THREE.BufferGeometry;
        second: THREE.BufferGeometry;
        pinion: THREE.BufferGeometry;
      };
      const dateWindowGeometry = createDateWindowGeometry({ subdivisions: preset.subdivisions } as any);
      const cyclopsGeometry = createCyclopsGeometry({ subdivisions: preset.subdivisions } as any);

      disposeRefs.current.geometries.push(
        caseGeometry, bezelGeometry, crystalGeometry, crownGeometry,
        dialGeometry, hourMarkersGeometry,
        handGeometries.hour, handGeometries.minute, handGeometries.second, handGeometries.pinion,
        dateWindowGeometry, cyclopsGeometry
      );

      // Strap geometry - reduced link count
      if (strapTypeRef.current === 'link') {
        const linkParams = { ...defaultStrapParams.link, linkCount: effectiveQuality === 'high' ? 8 : 6 }; // Reduced from 12/8
        const strapData = createLinkStrapGeometry(linkParams);
        const baseLinkGeo = (strapData as any).baseGeometry;
        const positions = (strapData as any).positions;
        const rotations = (strapData as any).rotations;
        const linkCount = (strapData as any).linkCount;

        disposeRefs.current.geometries.push(baseLinkGeo);

        for (let i = 0; i < linkCount; i++) {
          const linkMesh = new THREE.Mesh(baseLinkGeo, strapMaterial);
          linkMesh.position.copy(positions[i]);
          linkMesh.rotation.setFromVector3(rotations[i].toVector3());
          linkMesh.castShadow = true;
          linkMesh.receiveShadow = true;
          renderScene.add(linkMesh);
          strapMeshesRef.current.push(linkMesh);
          originalPositionsRef.current.set(linkMesh, linkMesh.position.clone());
          explodedPositionsRef.current.set(linkMesh, new THREE.Vector3(
            positions[i].x * 2,
            positions[i].y + (i % 2 === 0 ? 0.5 : -0.5),
            positions[i].z * 1.5
          ));
        }
      } else {
        let strapGeo: THREE.BufferGeometry;
        if (strapTypeRef.current === 'leather') strapGeo = createLeatherStrapGeometry();
        else if (strapTypeRef.current === 'rubber') strapGeo = createRubberStrapGeometry();
        else strapGeo = createNatoStrapGeometry();

        disposeRefs.current.geometries.push(strapGeo);

        const strapMesh = new THREE.Mesh(strapGeo, strapMaterial);
        strapMesh.position.set(0, -1.5, 0);
        strapMesh.castShadow = true;
        strapMesh.receiveShadow = true;
        renderScene.add(strapMesh);
        strapMeshesRef.current.push(strapMesh);
        originalPositionsRef.current.set(strapMesh, strapMesh.position.clone());
        explodedPositionsRef.current.set(strapMesh, new THREE.Vector3(0, -2.5, -0.5));
      }

      // Create meshes
      const caseMesh = new THREE.Mesh(caseGeometry, caseMaterial);
      caseMesh.castShadow = true;
      caseMesh.receiveShadow = true;
      renderScene.add(caseMesh);
      caseMeshRef.current = caseMesh;
      originalPositionsRef.current.set(caseMesh, new THREE.Vector3(0, 0, 0));
      explodedPositionsRef.current.set(caseMesh, new THREE.Vector3(0, 0.8, -0.5));

      const bezelMesh = new THREE.Mesh(bezelGeometry, bevelMaterial);
      bezelMesh.castShadow = true;
      bezelMesh.receiveShadow = true;
      renderScene.add(bezelMesh);
      bezelMeshRef.current = bezelMesh;
      originalPositionsRef.current.set(bezelMesh, new THREE.Vector3(0, 0, 0));
      explodedPositionsRef.current.set(bezelMesh, new THREE.Vector3(0, 1.0, -0.5));

      const crystalMesh = new THREE.Mesh(crystalGeometry, sapphireMaterial);
      crystalMesh.castShadow = false;
      crystalMesh.receiveShadow = true;
      renderScene.add(crystalMesh);
      crystalMeshRef.current = crystalMesh;
      originalPositionsRef.current.set(crystalMesh, new THREE.Vector3(0, 0, 0));
      explodedPositionsRef.current.set(crystalMesh, new THREE.Vector3(0, 1.2, -0.3));

      const crownMesh = new THREE.Mesh(crownGeometry, caseMaterial);
      crownMesh.position.set(1.05, 0, 0);
      crownMesh.castShadow = true;
      crownMesh.receiveShadow = true;
      renderScene.add(crownMesh);
      crownMeshRef.current = crownMesh;
      originalPositionsRef.current.set(crownMesh, new THREE.Vector3(1.05, 0, 0));
      explodedPositionsRef.current.set(crownMesh, new THREE.Vector3(1.5, 0.3, -0.5));

      const dialMesh = new THREE.Mesh(dialGeometry, dialMaterial);
      dialMesh.position.set(0, 0, 0.55);
      dialMesh.castShadow = false;
      dialMesh.receiveShadow = true;
      renderScene.add(dialMesh);
      dialMeshRef.current = dialMesh;
      originalPositionsRef.current.set(dialMesh, new THREE.Vector3(0, 0, 0.55));
      explodedPositionsRef.current.set(dialMesh, new THREE.Vector3(0, 0, 1.0));

      // Hour markers (instanced) - reduced count if needed
      const markersMesh = new THREE.InstancedMesh(hourMarkersGeometry, lumeMaterial, 12);
      markersMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const dummy = new THREE.Object3D();
      const dialRadius = 0.85;
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        dummy.position.set(Math.cos(angle) * dialRadius, Math.sin(angle) * dialRadius, 0.6);
        dummy.lookAt(0, 0, 0.6);
        dummy.updateMatrix();
        markersMesh.setMatrixAt(i, dummy.matrix);
      }
      markersMesh.position.set(0, 0, 0.55);
      renderScene.add(markersMesh);
      hourMarkersRef.current = markersMesh;
      originalPositionsRef.current.set(markersMesh, new THREE.Vector3(0, 0, 0.55));
      explodedPositionsRef.current.set(markersMesh, new THREE.Vector3(0, 0, 1.2));

      // Hands group
      const handsGroup = new THREE.Group();
      const hourHand = new THREE.Mesh(handGeometries.hour, lumeMaterial);
      const minuteHand = new THREE.Mesh(handGeometries.minute, lumeMaterial);
      const secondHand = new THREE.Mesh(handGeometries.second, lumeMaterial);
      const pinion = new THREE.Mesh(handGeometries.pinion, bevelMaterial);
      handsGroup.add(hourHand, minuteHand, secondHand, pinion);
      handsGroup.position.set(0, 0, 0.55);
      renderScene.add(handsGroup);
      handsGroupRef.current = handsGroup;
      hourHandRef.current = hourHand;
      minuteHandRef.current = minuteHand;
      secondHandRef.current = secondHand;
      originalPositionsRef.current.set(handsGroup, new THREE.Vector3(0, 0, 0.55));
      explodedPositionsRef.current.set(handsGroup, new THREE.Vector3(-0.5, 0, 1.0));

      // Date window
      const dateWindowMesh = new THREE.Mesh(dateWindowGeometry, createDialMaterialSimple(envMap, { baseColor: 0x0A0A0A }));
      dateWindowMesh.position.set(0.7, 0, 0.65);
      renderScene.add(dateWindowMesh);
      dateWindowRef.current = dateWindowMesh;
      originalPositionsRef.current.set(dateWindowMesh, dateWindowMesh.position.clone());
      explodedPositionsRef.current.set(dateWindowMesh, new THREE.Vector3(1.0, 0, 1.2));

      // Cyclops
      const cyclopsMesh = new THREE.Mesh(cyclopsGeometry, createSapphireMaterialSimple(envMap));
      cyclopsMesh.position.set(0.7, 0, 0.8);
      renderScene.add(cyclopsMesh);
      cyclopsRef.current = cyclopsMesh;
      originalPositionsRef.current.set(cyclopsMesh, cyclopsMesh.position.clone());
      explodedPositionsRef.current.set(cyclopsMesh, new THREE.Vector3(1.0, 0, 1.4));

      // Lights (added to scene) - reduced shadow map size
      const keyLight = new THREE.DirectionalLight(0xFFF8F0, 2.5);
      keyLight.position.set(3, 5, 3);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512); // Reduced from 1024
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -3;
      keyLight.shadow.camera.right = 3;
      keyLight.shadow.camera.top = 3;
      keyLight.shadow.camera.bottom = -3;
      renderScene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xE8F0FF, 0.8);
      fillLight.position.set(-2, 2, -2);
      renderScene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xFFF0E0, 1.2);
      rimLight.position.set(0, -3, -4);
      renderScene.add(rimLight);

      initializedRef.current = true;

      // Pointer handlers
      const onPointer = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointerRef.current.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      const onLeave = () => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
      };
      const onTouch = (event: TouchEvent) => {
        if (event.touches.length > 0) {
          const touch = event.touches[0];
          const rect = canvas.getBoundingClientRect();
          pointerRef.current.tx = ((touch.clientX - rect.left) / rect.width - 0.5) * 2;
          pointerRef.current.ty = ((touch.clientY - rect.top) / rect.height - 0.5) * 2;
        }
      };
      canvas.addEventListener('pointermove', onPointer);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('touchmove', onTouch, { passive: true });
      canvas.addEventListener('touchend', onLeave);

      // Create animate function
      const clock = new THREE.Clock();

      const animate = () => {
        const t = clock.getElapsedTime();

        // Smooth pointer following
        pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.03;
        pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.03;

        // Smooth morph progress interpolation
        lastMorphProgressRef.current += (morphProgressRef.current - lastMorphProgressRef.current) * 0.05;
        const morph = lastMorphProgressRef.current;

        // Determine phase
        const explodePhase = THREE.MathUtils.clamp((morph - 0.3) / 0.3, 0, 1);
        const xrayPhase = THREE.MathUtils.clamp((morph - 0.6) / 0.2, 0, 1);
        const reassemblePhase = THREE.MathUtils.clamp((morph - 0.8) / 0.2, 0, 1);

        // Base rotation
        const baseRotY = t * 0.08 * (1 - explodePhase * 0.7);
        const baseRotX = Math.sin(t * 0.15) * 0.05 * (1 - explodePhase * 0.8);
        const baseRotZ = Math.sin(t * 0.1) * 0.03 * (1 - explodePhase * 0.8);

        const pointerInfluence = 1 - explodePhase * 0.6;

        // Collect all objects
        const allObjects: THREE.Object3D[] = [
          caseMeshRef.current,
          bezelMeshRef.current,
          crystalMeshRef.current,
          crownMeshRef.current,
          dialMeshRef.current,
          hourMarkersRef.current,
          handsGroupRef.current,
          dateWindowRef.current,
          cyclopsRef.current,
          ...strapMeshesRef.current,
        ].filter(Boolean) as THREE.Object3D[];

        allObjects.forEach(obj => {
          const originalPos = originalPositionsRef.current.get(obj);
          const explodedPos = explodedPositionsRef.current.get(obj);

          if (originalPos && explodedPos) {
            if (explodePhase > 0) {
              obj.position.lerpVectors(originalPos, explodedPos, explodePhase);
            } else if (reassemblePhase > 0) {
              obj.position.lerpVectors(explodedPos, originalPos, reassemblePhase);
            } else {
              obj.position.copy(originalPos);
            }
          }

          if (obj === crownMeshRef.current) {
            obj.rotation.y = baseRotY + pointerRef.current.x * 0.2 * pointerInfluence;
            obj.rotation.x = baseRotX + pointerRef.current.y * 0.15 * pointerInfluence;
          } else if (obj === handsGroupRef.current) {
            const now = new Date();
            const hours = now.getHours() % 12;
            const minutes = now.getMinutes();
            const seconds = now.getSeconds();

            if (hourHandRef.current) hourHandRef.current.rotation.z = -(hours + minutes / 60) * Math.PI / 6;
            if (minuteHandRef.current) minuteHandRef.current.rotation.z = -minutes * Math.PI / 30;
            if (secondHandRef.current) secondHandRef.current.rotation.z = -seconds * Math.PI / 30;

            obj.rotation.y = baseRotY * 0.5 + pointerRef.current.x * 0.1 * pointerInfluence;
            obj.rotation.x = baseRotX * 0.5 + pointerRef.current.y * 0.1 * pointerInfluence;
          } else {
            obj.rotation.y = baseRotY + pointerRef.current.x * 0.15 * pointerInfluence;
            obj.rotation.x = baseRotX + pointerRef.current.y * 0.1 * pointerInfluence;
            obj.rotation.z = baseRotZ + pointerRef.current.x * 0.05 * pointerInfluence;
          }
        });

        // X-ray phase - simplified
        if (xrayPhase > 0) {
          const opacity = 1 - xrayPhase * 0.7;
          allObjects.forEach(obj => {
            if (obj instanceof THREE.Mesh && obj.material && 'transparent' in obj.material) {
              (obj.material as THREE.Material).transparent = true;
              (obj.material as THREE.MeshPhysicalMaterial).opacity = opacity;
              (obj.material as THREE.MeshPhysicalMaterial).transmission = xrayPhase * 0.5;
              (obj.material as THREE.MeshPhysicalMaterial).needsUpdate = true;
            }
          });
        } else {
          allObjects.forEach(obj => {
            if (obj instanceof THREE.Mesh && obj.material && 'transparent' in obj.material) {
              const mat = obj.material as THREE.MeshPhysicalMaterial;
              if (mat.opacity < 1) {
                mat.transparent = false;
                mat.opacity = 1;
                mat.transmission = 0;
                mat.needsUpdate = true;
              }
            }
          });
        }
      };

      // Register animate function with ThreeContext
      setAnimateObjects(canvas, animate);

      // Cleanup
      return () => {
        canvas.removeEventListener('pointermove', onPointer);
        canvas.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('touchmove', onTouch);
        canvas.removeEventListener('touchend', onLeave);

        unregisterCanvas(canvas);

        // Dispose geometries
        disposeRefs.current.geometries.forEach(g => g.dispose());
        disposeRefs.current.geometries = [];

        // Dispose materials
        disposeRefs.current.materials.forEach(m => m.dispose());
        disposeRefs.current.materials = [];
        renderSceneRef.current = null;

        initializedRef.current = false;
      }
    } catch {
      // ThreeContext handles webglError state
    }
  }, [useFallback, effectiveQuality, primary, constrainedDevice, envMap, renderer, registerCanvas, unregisterCanvas, getCanvasScene]);

  if (webglError || useFallback) {
    return (
      <div
        className={`watch-hero webgl-fallback ${className}`}
        role="img"
        aria-label={ariaLabel}
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at 45% 42%, #D4BA7A 0%, #B8B4AF 15%, #3D3B38 35%, transparent 70%)',
        }}
      />
    );
  }

  return (
    <canvas
      className={`watch-hero ${className}`}
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
