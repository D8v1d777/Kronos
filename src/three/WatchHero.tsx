import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { loadStudioHDRI, createFallbackEnvironment } from './loaders/hdriLoader';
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
  /** Scroll progress 0-1 for morphing through states */
  morphProgress?: number;
  /** Current material key */
  materialKey?: keyof typeof caseMaterials;
  /** Strap type */
  strapType?: 'link' | 'leather' | 'rubber' | 'nato';
  /** Show exploded view (driven by morphProgress internally) */
  showExploded?: boolean;
  /** Show X-ray view (driven by morphProgress internally) */
  showXRay?: boolean;
}

export function WatchHero({
  className = '',
  'aria-label': ariaLabel = 'Kronos luxury smartwatch - titanium case with link bracelet',
  quality = 'high',
  morphProgress = 0,
  materialKey = 'titanium',
  strapType = 'link',
}: WatchHeroProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs for frequently changing values
  const morphProgressRef = useRef(morphProgress);
  const materialKeyRef = useRef(materialKey);
  const strapTypeRef = useRef(strapType);
  const timeRef = useRef(0);

  // Scene objects refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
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
  const envMapRef = useRef<THREE.Texture | null>(null);

  // Exploded state
  const explodedPositionsRef = useRef<Map<THREE.Object3D, THREE.Vector3>>(new Map());
  const originalPositionsRef = useRef<Map<THREE.Object3D, THREE.Vector3>>(new Map());

  // Update refs when props change
  useEffect(() => {
    morphProgressRef.current = morphProgress;
  }, [morphProgress]);

  useEffect(() => {
    materialKeyRef.current = materialKey;
  }, [materialKey]);

  useEffect(() => {
    strapTypeRef.current = strapType;
  }, [strapType]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const small = window.matchMedia('(max-width: 700px)').matches;

    const qualityPresets = {
      low: { pixelRatio: 1.0, subdivisions: 32, antialias: false },
      medium: { pixelRatio: 1.4, subdivisions: 48, antialias: !small },
      high: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.8), subdivisions: 64, antialias: !small },
    };

    const preset = small ? qualityPresets.low : (quality === 'high' ? qualityPresets.high : qualityPresets.medium);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: preset.antialias,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      const canvas = renderer.domElement;
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) {
        setWebglError(true);
        renderer.dispose();
        return;
      }
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(preset.pixelRatio);
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    cameraRef.current = camera;

    // Load HDRI environment
    let envMap: THREE.Texture | null = null;
    const loadEnv = async () => {
      const result = await loadStudioHDRI(renderer);
      envMap = result.envMap;
      envMapRef.current = envMap;
      if (envMap) {
        scene.environment = envMap;
        scene.background = result.background ?? null;
      } else {
        const fallback = createFallbackEnvironment(renderer);
        envMapRef.current = fallback;
        scene.environment = fallback;
      }
      // Update all materials with envMap
      updateMaterialsEnvMap(envMap);
    };
    loadEnv();

    // Create materials
    const materialPreset = caseMaterials[materialKey];
    const caseMaterial = createWatchCaseMaterial(envMap, materialPreset, {
      iridescence: 0.25,
      envMapIntensity: 1.6,
    });
    const bevelMaterial = createBevelMaterial(envMap, materialPreset.color, {
      roughness: 0.05,
      metalness: 1.0,
    });
    const dialMaterial = createDialMaterialSimple(envMap, {
      baseColor: materialKey === 'gold' ? 0x1A1A2E : 0x0A0A1A,
      accentColor: 0xD4BA7A,
      envMapIntensity: 0.6,
    });
    const lumeMaterial = createLumeMaterialSimple({ color: 0x7AFF2A, opacity: 0.9 });
    const sapphireMaterial = createSapphireMaterialSimple(envMap);
    const strapMaterial = createStrapMaterial(envMap, { type: strapType });

    // Create geometries
    const caseGeometry = createWatchCaseGeometry({ subdivisions: preset.subdivisions } as any);
    const bezelGeometry = createBezelGeometry({ subdivisions: preset.subdivisions } as any);
    const crystalGeometry = createCrystalGeometry({ subdivisions: preset.subdivisions } as any);
    const crownGeometry = createCrownGeometry({
      diameter: 6,
      height: 7,
      knurlCount: 28,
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

    // Strap geometry
    if (strapType === 'link') {
      const linkParams = { ...defaultStrapParams.link, linkCount: quality === 'high' ? 14 : 10 };
      const strapData = createLinkStrapGeometry(linkParams);
      // For instanced mesh, we'll create individual link meshes
      const baseLinkGeo = (strapData as any).baseGeometry;
      const positions = (strapData as any).positions;
      const rotations = (strapData as any).rotations;
      const linkCount = (strapData as any).linkCount;

      for (let i = 0; i < linkCount; i++) {
        const linkMesh = new THREE.Mesh(baseLinkGeo, strapMaterial);
        linkMesh.position.copy(positions[i]);
        linkMesh.rotation.setFromVector3(rotations[i].toVector3());
        linkMesh.castShadow = true;
        linkMesh.receiveShadow = true;
        scene.add(linkMesh);
        strapMeshesRef.current.push(linkMesh);
        originalPositionsRef.current.set(linkMesh, linkMesh.position.clone());
        // Exploded position - spread out along strap
        explodedPositionsRef.current.set(linkMesh, new THREE.Vector3(
          positions[i].x * 2,
          positions[i].y + (i % 2 === 0 ? 0.5 : -0.5),
          positions[i].z * 1.5
        ));
      }
    } else {
      let strapGeo: THREE.BufferGeometry;
      if (strapType === 'leather') strapGeo = createLeatherStrapGeometry();
      else if (strapType === 'rubber') strapGeo = createRubberStrapGeometry();
      else strapGeo = createNatoStrapGeometry();

      const strapMesh = new THREE.Mesh(strapGeo, strapMaterial);
      strapMesh.position.set(0, -1.5, 0);
      strapMesh.castShadow = true;
      strapMesh.receiveShadow = true;
      scene.add(strapMesh);
      strapMeshesRef.current.push(strapMesh);
      originalPositionsRef.current.set(strapMesh, strapMesh.position.clone());
      explodedPositionsRef.current.set(strapMesh, new THREE.Vector3(0, -2.5, -0.5));
    }

    // Create meshes
    const caseMesh = new THREE.Mesh(caseGeometry, caseMaterial);
    caseMesh.castShadow = true;
    caseMesh.receiveShadow = true;
    scene.add(caseMesh);
    caseMeshRef.current = caseMesh;
    originalPositionsRef.current.set(caseMesh, new THREE.Vector3(0, 0, 0));
    explodedPositionsRef.current.set(caseMesh, new THREE.Vector3(0, 0.8, -0.5));

    const bezelMesh = new THREE.Mesh(bezelGeometry, bevelMaterial);
    bezelMesh.castShadow = true;
    bezelMesh.receiveShadow = true;
    scene.add(bezelMesh);
    bezelMeshRef.current = bezelMesh;
    originalPositionsRef.current.set(bezelMesh, new THREE.Vector3(0, 0, 0));
    explodedPositionsRef.current.set(bezelMesh, new THREE.Vector3(0, 1.0, -0.5));

    const crystalMesh = new THREE.Mesh(crystalGeometry, sapphireMaterial);
    crystalMesh.castShadow = false;
    crystalMesh.receiveShadow = true;
    scene.add(crystalMesh);
    crystalMeshRef.current = crystalMesh;
    originalPositionsRef.current.set(crystalMesh, new THREE.Vector3(0, 0, 0));
    explodedPositionsRef.current.set(crystalMesh, new THREE.Vector3(0, 1.2, -0.3));

    const crownMesh = new THREE.Mesh(crownGeometry, caseMaterial);
    crownMesh.position.set(1.05, 0, 0);
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;
    scene.add(crownMesh);
    crownMeshRef.current = crownMesh;
    originalPositionsRef.current.set(crownMesh, new THREE.Vector3(1.05, 0, 0));
    explodedPositionsRef.current.set(crownMesh, new THREE.Vector3(1.5, 0.3, -0.5));

    const dialMesh = new THREE.Mesh(dialGeometry, dialMaterial);
    dialMesh.position.set(0, 0, 0.55);
    dialMesh.castShadow = false;
    dialMesh.receiveShadow = true;
    scene.add(dialMesh);
    dialMeshRef.current = dialMesh;
    originalPositionsRef.current.set(dialMesh, new THREE.Vector3(0, 0, 0.55));
    explodedPositionsRef.current.set(dialMesh, new THREE.Vector3(0, 0, 1.0));

    // Hour markers (instanced)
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
    scene.add(markersMesh);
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
    scene.add(handsGroup);
    handsGroupRef.current = handsGroup;
    hourHandRef.current = hourHand;
    minuteHandRef.current = minuteHand;
    secondHandRef.current = secondHand;
    originalPositionsRef.current.set(handsGroup, new THREE.Vector3(0, 0, 0.55));
    explodedPositionsRef.current.set(handsGroup, new THREE.Vector3(-0.5, 0, 1.0));

    // Date window
    const dateWindowMesh = new THREE.Mesh(dateWindowGeometry, createDialMaterialSimple(envMap, { baseColor: 0x0A0A0A }));
    dateWindowMesh.position.set(0.7, 0, 0.65);
    scene.add(dateWindowMesh);
    dateWindowRef.current = dateWindowMesh;
    originalPositionsRef.current.set(dateWindowMesh, dateWindowMesh.position.clone());
    explodedPositionsRef.current.set(dateWindowMesh, new THREE.Vector3(1.0, 0, 1.2));

    // Cyclops
    const cyclopsMesh = new THREE.Mesh(cyclopsGeometry, createSapphireMaterialSimple(envMap));
    cyclopsMesh.position.set(0.7, 0, 0.8);
    scene.add(cyclopsMesh);
    cyclopsRef.current = cyclopsMesh;
    originalPositionsRef.current.set(cyclopsMesh, cyclopsMesh.position.clone());
    explodedPositionsRef.current.set(cyclopsMesh, new THREE.Vector3(1.0, 0, 1.4));

    // Lights
    const keyLight = new THREE.DirectionalLight(0xFFF8F0, 2.5);
    keyLight.position.set(3, 5, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xE8F0FF, 0.8);
    fillLight.position.set(-2, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xFFF0E0, 1.2);
    rimLight.position.set(0, -3, -4);
    scene.add(rimLight);

    // Pointer interaction
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    mount.addEventListener('pointermove', onPointer);
    mount.addEventListener('pointerleave', onLeave);

    const onTouch = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        const rect = mount.getBoundingClientRect();
        pointer.tx = ((touch.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.ty = ((touch.clientY - rect.top) / rect.height - 0.5) * 2;
      }
    };
    mount.addEventListener('touchmove', onTouch, { passive: true });
    mount.addEventListener('touchend', onLeave);

    // Animation
    let frame = 0;
    const clock = new THREE.Clock();
    let lastMorphProgress = morphProgress;

    function updateMaterialsEnvMap(newEnvMap: THREE.Texture | null) {
      if (!newEnvMap) return;
      const mats = [
        caseMeshRef.current?.material,
        bezelMeshRef.current?.material,
        dialMeshRef.current?.material,
        crownMeshRef.current?.material,
        ...strapMeshesRef.current.map(m => m.material),
        hourMarkersRef.current?.material,
        hourHandRef.current?.material,
        minuteHandRef.current?.material,
        secondHandRef.current?.material,
        dateWindowRef.current?.material,
        cyclopsRef.current?.material,
      ].flat();

      mats.forEach(mat => {
        if (mat && 'envMap' in mat) {
          (mat as THREE.MeshStandardMaterial).envMap = newEnvMap;
          (mat as THREE.MeshStandardMaterial).needsUpdate = true;
        }
      });
    }

    const render = () => {
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      timeRef.current = t;

      // Smooth pointer following
      pointer.x += (pointer.tx - pointer.x) * 0.03;
      pointer.y += (pointer.ty - pointer.y) * 0.03;

      // Smooth morph progress interpolation
      lastMorphProgress += (morphProgressRef.current - lastMorphProgress) * 0.05;

      // Calculate morph factor (0 to 1)
      const morph = lastMorphProgress;

      // Determine phase
      // 0.0-0.3: Intro rotation
      // 0.3-0.6: Explode
      // 0.6-0.8: X-ray/material view
      // 0.8-1.0: Reassemble

      const explodePhase = THREE.MathUtils.clamp((morph - 0.3) / 0.3, 0, 1);
      const xrayPhase = THREE.MathUtils.clamp((morph - 0.6) / 0.2, 0, 1);
      const reassemblePhase = THREE.MathUtils.clamp((morph - 0.8) / 0.2, 0, 1);

      // Base rotation (always active, slows during explode)
      const baseRotY = t * 0.08 * (1 - explodePhase * 0.7);
      const baseRotX = Math.sin(t * 0.15) * 0.05 * (1 - explodePhase * 0.8);
      const baseRotZ = Math.sin(t * 0.1) * 0.03 * (1 - explodePhase * 0.8);

      // Pointer influence (reduced during explode)
      const pointerInfluence = 1 - explodePhase * 0.6;

      // Collect all objects that need transformation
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
          // Interpolate position based on explode phase
          if (explodePhase > 0) {
            obj.position.lerpVectors(originalPos, explodedPos, explodePhase);
          } else if (reassemblePhase > 0) {
            obj.position.lerpVectors(explodedPos, originalPos, reassemblePhase);
          } else {
            obj.position.copy(originalPos);
          }
        }

        // Rotation
        if (obj === crownMeshRef.current) {
          // Crown rotates on its own axis
          obj.rotation.y = baseRotY + pointer.x * 0.2 * pointerInfluence;
          obj.rotation.x = baseRotX + pointer.y * 0.15 * pointerInfluence;
        } else if (obj === handsGroupRef.current) {
          // Hands animate with real time
          const now = new Date();
          const hours = now.getHours() % 12;
          const minutes = now.getMinutes();
          const seconds = now.getSeconds();

          if (hourHandRef.current) hourHandRef.current.rotation.z = -(hours + minutes / 60) * Math.PI / 6;
          if (minuteHandRef.current) minuteHandRef.current.rotation.z = -minutes * Math.PI / 30;
          if (secondHandRef.current) secondHandRef.current.rotation.z = -seconds * Math.PI / 30;

          // Apply base rotation to group
          obj.rotation.y = baseRotY * 0.5 + pointer.x * 0.1 * pointerInfluence;
          obj.rotation.x = baseRotX * 0.5 + pointer.y * 0.1 * pointerInfluence;
        } else {
          obj.rotation.y = baseRotY + pointer.x * 0.15 * pointerInfluence;
          obj.rotation.x = baseRotX + pointer.y * 0.1 * pointerInfluence;
          obj.rotation.z = baseRotZ + pointer.x * 0.05 * pointerInfluence;
        }
      });

      // X-ray phase: make materials transparent/wireframe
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
        // Reset materials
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

      renderer.render(scene, camera);
    };
    render();

    // Resize handling
    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          window.innerWidth < 700 ? 1.0 : preset.pixelRatio
        )
      );
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    // Cleanup
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mount.removeEventListener('pointermove', onPointer);
      mount.removeEventListener('pointerleave', onLeave);
      mount.removeEventListener('touchmove', onTouch);
      mount.removeEventListener('touchend', onLeave);

      // Dispose geometries
      caseGeometry.dispose();
      bezelGeometry.dispose();
      crystalGeometry.dispose();
      crownGeometry.dispose();
      dialGeometry.dispose();
      hourMarkersGeometry.dispose();
      Object.values(handGeometries).forEach(g => g?.dispose?.());
      dateWindowGeometry.dispose();
      cyclopsGeometry.dispose();
      strapMeshesRef.current.forEach(m => m.geometry.dispose());

      // Dispose materials
      caseMaterial.dispose();
      bevelMaterial.dispose();
      dialMaterial.dispose();
      lumeMaterial.dispose();
      sapphireMaterial.dispose();
      strapMaterial.dispose();

      envMapRef.current?.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [quality]); // Only rebuild when quality changes

  if (webglError) {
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
    <div
      className={`watch-hero ${className}`}
      ref={mountRef}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%' }}
    />
  );
}