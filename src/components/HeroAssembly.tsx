import { useEffect, useRef, useState, Suspense, Component, type ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { heroCopy } from '../data/copy';

gsap.registerPlugin(ScrollTrigger);

// Local ErrorBoundary to catch WebGL init errors in Canvas
class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Procedural watch parts
function WatchCase({ exploded, explodedPos, color }: { exploded: number; explodedPos: THREE.Vector3; color: THREE.ColorRepresentation }) {
  const meshRef = useRef<THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>>(null!);
  const originalPos = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    if (!meshRef.current) return;
    if (exploded > 0) {
      meshRef.current.position.lerpVectors(originalPos.current, explodedPos, exploded);
    } else {
      meshRef.current.position.lerp(originalPos.current, 0.1);
    }
    meshRef.current.rotation.y += 0.002;
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <cylinderGeometry args={[1.2, 1.2, 0.6, 64]} />
      <meshStandardMaterial
        color={color}
        metalness={0.9}
        roughness={0.3}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

function WatchBezel({ exploded, explodedPos, color }: { exploded: number; explodedPos: THREE.Vector3; color: THREE.ColorRepresentation }) {
  const meshRef = useRef<THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>>(null!);
  const originalPos = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    if (!meshRef.current) return;
    if (exploded > 0) {
      meshRef.current.position.lerpVectors(originalPos.current, explodedPos, exploded);
    } else {
      meshRef.current.position.lerp(originalPos.current, 0.1);
    }
    meshRef.current.rotation.y += 0.002;
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow position={[0, 0, 0.3]}>
      <torusGeometry args={[1.3, 0.08, 16, 64]} />
      <meshStandardMaterial
        color={color}
        metalness={1.0}
        roughness={0.05}
        envMapIntensity={2.0}
      />
    </mesh>
  );
}

function WatchDial({ exploded, explodedPos }: { exploded: number; explodedPos: THREE.Vector3 }) {
  const groupRef = useRef<THREE.Group>(null!);
  const originalPos = useRef(new THREE.Vector3(0, 0, 0.55));

  useFrame(() => {
    if (!groupRef.current) return;
    if (exploded > 0) {
      groupRef.current.position.lerpVectors(originalPos.current, explodedPos, exploded);
    } else {
      groupRef.current.position.lerp(originalPos.current, 0.1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Dial base */}
      <mesh castShadow receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.1, 1.1, 0.05, 64]} />
        <meshStandardMaterial
          color={0x0A0A1A}
          metalness={0.1}
          roughness={0.8}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Hour markers */}
      <group>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const isMajor = i % 3 === 0;
          const radius = 0.9;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <mesh
              key={i}
              position={[x, y, 0.58]}
              rotation={[0, 0, angle + Math.PI / 2]}
              castShadow
            >
              <boxGeometry args={[isMajor ? 0.15 : 0.08, 0.02, 0.02]} />
              <meshStandardMaterial
                color={0xD4BA7A}
                metalness={0.5}
                roughness={0.2}
                emissive={0xD4BA7A}
                emissiveIntensity={0.3}
              />
            </mesh>
          );
        })}
      </group>

      {/* Hands */}
      <group>
        <mesh position={[0, 0, 0.6]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.5, 8]} />
          <meshStandardMaterial color={0xD4BA7A} metalness={0.5} roughness={0.2} emissive={0xD4BA7A} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.61]} rotation={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.75, 8]} />
          <meshStandardMaterial color={0xD4BA7A} metalness={0.5} roughness={0.2} emissive={0xD4BA7A} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.62]} rotation={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.005, 0.005, 0.85, 8]} />
          <meshStandardMaterial color={0x7AFF2A} metalness={0.5} roughness={0.2} emissive={0x7AFF2A} emissiveIntensity={1.0} />
        </mesh>
        <mesh position={[0, 0, 0.63]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
          <meshStandardMaterial color={0xD4BA7A} metalness={1} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

function WatchCrown({ exploded, explodedPos, color }: { exploded: number; explodedPos: THREE.Vector3; color: THREE.ColorRepresentation }) {
  const meshRef = useRef<THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>>(null!);
  const originalPos = useRef(new THREE.Vector3(1.35, 0, 0));

  useFrame(() => {
    if (!meshRef.current) return;
    if (exploded > 0) {
      meshRef.current.position.lerpVectors(originalPos.current, explodedPos, exploded);
    } else {
      meshRef.current.position.lerp(originalPos.current, 0.1);
    }
    meshRef.current.rotation.y += 0.002;
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow position={[1.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.5, 32]} />
      <meshStandardMaterial
        color={color}
        metalness={0.9}
        roughness={0.3}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

function WatchStrapHint({ exploded, explodedPos }: { exploded: number; explodedPos: THREE.Vector3 }) {
  const meshRef = useRef<THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>>(null!);
  const originalPos = useRef(new THREE.Vector3(0, -1.8, 0));

  useFrame(() => {
    if (!meshRef.current) return;
    if (exploded > 0) {
      meshRef.current.position.lerpVectors(originalPos.current, explodedPos, exploded);
    } else {
      meshRef.current.position.lerp(originalPos.current, 0.1);
    }
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow position={[0, -1.8, 0]} scale={[1.5, 0.1, 0.2]}>
      <boxGeometry />
      <meshStandardMaterial
        color={0x1A1A1A}
        metalness={0.3}
        roughness={0.7}
        envMapIntensity={0.5}
      />
    </mesh>
  );
}

function PartLabel({ position, label, visible }: { position: THREE.Vector3; label: string; visible: number }) {
  const { camera, viewport } = useThree();
  const [screenPos, setScreenPos] = useState({ x: 0, y: 0, visible: false });

  useFrame(() => {
    if (!camera || !viewport) return;
    const vector = position.clone().project(camera);
    const x = ((vector.x + 1) / 2) * viewport.width;
    const y = ((-vector.y + 1) / 2) * viewport.height;
    const z = vector.z;
    setScreenPos({ x, y, visible: z < 1 && visible > 0.1 });
  });

  if (!screenPos.visible) return null;

  return (
    <Html
      transform
      position={[position.x, position.y, position.z]}
      style={{
        pointerEvents: 'none',
        transform: 'translate(-50%, -50%)',
        opacity: visible,
        transition: 'opacity 0.3s',
      }}
    >
      <span
        style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: '10px',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#D4BA7A',
          textShadow: '0 0 10px rgba(212, 186, 122, 0.5)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </Html>
  );
}

function WatchAssembly({ exploded, showLabels }: { exploded: number; showLabels: number }) {
  const caseColor = new THREE.Color(0xB8B4AF); // Titanium

  // Exploded positions
  const caseExploded = new THREE.Vector3(0, 1.0, -0.5);
  const bezelExploded = new THREE.Vector3(0, 1.3, -0.3);
  const dialExploded = new THREE.Vector3(0, 0, 1.5);
  const crownExploded = new THREE.Vector3(1.8, 0.3, -0.5);
  const strapExploded = new THREE.Vector3(0, -2.8, -0.5);

  // Label positions
  const labelPositions = {
    CASE: new THREE.Vector3(0, 1.0, -0.5),
    DIAL: new THREE.Vector3(0, 0, 1.5),
    BEZEL: new THREE.Vector3(0, 1.3, -0.3),
    CROWN: new THREE.Vector3(1.8, 0.3, -0.5),
  };

  return (
    <group>
      <WatchCase exploded={exploded} explodedPos={caseExploded} color={caseColor} />
      <WatchBezel exploded={exploded} explodedPos={bezelExploded} color={caseColor} />
      <WatchDial exploded={exploded} explodedPos={dialExploded} />
      <WatchCrown exploded={exploded} explodedPos={crownExploded} color={caseColor} />
      <WatchStrapHint exploded={exploded} explodedPos={strapExploded} />

      {showLabels > 0 && (
        <>
          <PartLabel position={labelPositions.CASE} label="CASE" visible={showLabels} />
          <PartLabel position={labelPositions.DIAL} label="DIAL" visible={showLabels} />
          <PartLabel position={labelPositions.BEZEL} label="BEZEL" visible={showLabels} />
          <PartLabel position={labelPositions.CROWN} label="CROWN" visible={showLabels} />
        </>
      )}
    </group>
  );
}

function HeroCanvas({ scrollProgress }: { scrollProgress: number }) {
  const { camera, gl } = useThree();
  const goldAccent = new THREE.Color(0xD4BA7A);

  // Set tone mapping once on mount
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.8;
  }, [gl]);

  useFrame(() => {
    // Slow base rotation
    camera.position.x = Math.sin(performance.now() * 0.00008) * 4;
    camera.position.z = Math.cos(performance.now() * 0.00008) * 4;
    camera.lookAt(0, 0, 0);
  });

  // Scroll phases
  const beat2 = Math.max(0, Math.min((scrollProgress - 0.3) / 0.3, 1)); // 30-60%: explode
  const beat4 = Math.max(0, Math.min((scrollProgress - 0.8) / 0.2, 1)); // 80-100%: reassemble + wordmark

  const exploded = beat2 * (1 - beat4);
  const showLabels = beat2 > 0.1 && beat2 < 0.9 ? 1 : 0;

  return (
    <>
      {/* Local lights instead of Environment preset to avoid network HDR failures */}
      <ambientLight intensity={0.3} />
      <directionalLight
        color={0xFFFFFF}
        intensity={1.0}
        position={[5, 10, 7]}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight
        color={goldAccent}
        intensity={0.8 * (1 - exploded * 0.3)}
        position={[0, -5, -5]}
        castShadow={false}
      />
      <ContactShadows opacity={0.2} scale={5} position={[0, -1.5, 0]} blur={2} />

      <WatchAssembly exploded={exploded} showLabels={showLabels} />
    </>
  );
}

export function HeroAssembly() {
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTagline, setShowTagline] = useState(false);
  const [showWordmark, setShowWordmark] = useState(false);
  const [showReserve, setShowReserve] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Lenis smooth scroll
  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, [prefersReduced]);

  // ScrollTrigger for pinned scroll
  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=300%',
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
        },
      });

      // Beat 1: Tagline fades in (0-30%)
      gsap.to({}, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '30% top',
          scrub: 1,
          onUpdate: (self) => {
            setShowTagline(self.progress > 0.2);
          },
        },
      });

      // Beat 3-4: Wordmark and reserve appear (80-100%)
      gsap.to({}, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: '80% top',
          end: '100% top',
          scrub: 1,
          onUpdate: (self) => {
            setShowWordmark(self.progress > 0.3);
            setShowReserve(self.progress > 0.6);
          },
        },
      });
    }, sectionRef.current);

    return () => ctx.revert();
  }, [prefersReduced]);

  // Fallback for prefers-reduced-motion (renders before Canvas even tries)
  if (prefersReduced) {
    return (
      <section
        ref={sectionRef}
        className="hero-assembly"
        id="assembly"
        aria-labelledby="assembly-title"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#050608',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="hero-assembly-bg" style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 30%, rgba(212, 186, 122, 0.08), transparent 60%)',
          pointerEvents: 'none',
        }} />

        <div className="hero-assembly-poster" style={{
          width: '100%',
          maxWidth: '400px',
          aspectRatio: '1',
          background: 'radial-gradient(ellipse at 45% 42%, #D4BA7A 0%, #B8B4AF 15%, #3D3B38 35%, transparent 70%)',
          borderRadius: '2px',
          marginBottom: '2rem',
        }} role="img" aria-label="Kronos Timepiece - Assembly of Time" />

        <div className="hero-assembly-copy" style={{
          textAlign: 'center',
          maxWidth: '600px',
          padding: '0 1.5rem',
          zIndex: 1,
        }}>
          <div className="hero-assembly-kicker" style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: 'clamp(10px, 2.5vw, 13px)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#D4BA7A',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
          }}>
            <span style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, #D4BA7A, transparent)' }} />
            {heroCopy.kicker}
          </div>

          <h1 id="assembly-title" className="hero-assembly-title" style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(2.5rem, 12vw, 8rem)',
            lineHeight: 0.95,
            letterSpacing: '-0.03em',
            fontWeight: 600,
            color: '#E8E6E3',
            margin: '0 0 1.5rem',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
          }}>
            <span>THE ARCHITECTURE</span>
            <br />
            <span style={{ color: '#D4BA7A' }}>OF TIME.</span>
          </h1>

          <p className="hero-assembly-tagline" style={{
            fontSize: 'clamp(16px, 3.5vw, 22px)',
            lineHeight: 1.6,
            color: '#8A857F',
            maxWidth: '480px',
            margin: '0 auto 2rem',
          }}>
            {heroCopy.tagline}
          </p>

          <a
            href="#engineering"
            className="hero-assembly-cta"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.875rem 2rem',
              border: '1px solid #3D3B38',
              borderRadius: '2px',
              fontFamily: "'Geist Mono', monospace",
              fontSize: 'clamp(11px, 0.75vw, 13px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#E8E6E3',
              transition: 'all 0.3s ease',
              background: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#D4BA7A';
              e.currentTarget.style.background = 'rgba(212, 186, 122, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#3D3B38';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {heroCopy.cta}
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="hero-assembly-scroll" style={{
          position: 'absolute',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          fontFamily: "'Geist Mono', monospace",
          fontSize: 'clamp(9px, 0.6vw, 11px)',
          letterSpacing: '0.15em',
          color: '#5D5A55',
          opacity: 0.6,
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
          <span>SCROLL</span>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="hero-assembly"
      id="assembly"
      aria-labelledby="assembly-title"
      style={{
        minHeight: '100dvh',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="hero-assembly-bg" style={{
        position: 'absolute',
        inset: 0,
        background: '#050608',
        zIndex: 0,
      }} />

      <div className="hero-assembly-canvas" ref={canvasWrapRef} style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        width: '100%',
        height: '100%',
        background: '#050608',
      }}>
        <CanvasErrorBoundary
          fallback={
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#050608',
              }}
            >
              <div className="hero-assembly-poster" style={{
                width: '100%',
                maxWidth: '400px',
                aspectRatio: '1',
                background: 'radial-gradient(ellipse at 45% 42%, #D4BA7A 0%, #B8B4AF 15%, #3D3B38 35%, transparent 70%)',
                borderRadius: '2px',
                marginBottom: '2rem',
              }} role="img" aria-label="Kronos Timepiece - Assembly of Time" />
            </div>
          }
        >
          <Suspense
            fallback={
              <div style={{
                position: 'absolute',
                inset: 0,
                background: '#050608',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D4BA7A',
                fontFamily: "'Geist Mono', monospace",
                fontSize: 'clamp(10px, 2.5vw, 13px)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}>
                Loading Kronos...
              </div>
            }
          >
            <Canvas
              camera={{ position: [0, 0, 4], fov: 35, near: 0.1, far: 100 }}
              gl={{ alpha: false, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }}
              dpr={[1, 1.5]}
              style={{ background: '#050608', width: '100%', height: '100%' }}
            >
              <color attach="background" args={['#050608']} />
              <HeroCanvas scrollProgress={scrollProgress} />
              <OrbitControls
                enablePan={false}
                enableZoom={false}
                enableRotate={false}
                enableDamping={true}
                dampingFactor={0.05}
                autoRotate={false}
              />
            </Canvas>
          </Suspense>
        </CanvasErrorBoundary>
      </div>

      <div className="hero-assembly-copy" style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        maxWidth: '600px',
        padding: '0 1.5rem',
        zIndex: 10,
        pointerEvents: 'none',
        opacity: showTagline || showWordmark ? 1 : 0,
        transition: 'opacity 0.5s ease',
      }}>
        <div className="hero-assembly-kicker" style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: 'clamp(10px, 2.5vw, 13px)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#D4BA7A',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          opacity: showTagline ? 1 : 0,
          transform: `translateY(${showTagline ? 0 : 20}px)`,
          transition: 'opacity 0.6s ease, transform 0.6s ease',
        }}>
          <span style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, #D4BA7A, transparent)' }} />
          {heroCopy.kicker}
        </div>

        {!showWordmark && (
          <h1 id="assembly-title" className="hero-assembly-title" style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(2.5rem, 12vw, 8rem)',
            lineHeight: 0.95,
            letterSpacing: '-0.03em',
            fontWeight: 600,
            color: '#E8E6E3',
            margin: '0 0 1.5rem',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
            opacity: showTagline ? 1 : 0,
            transform: `translateY(${showTagline ? 0 : 30}px)`,
            transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s',
          }}>
            <span>THE ARCHITECTURE</span>
            <br />
            <span style={{ color: '#D4BA7A' }}>OF TIME.</span>
          </h1>
        )}

        {showWordmark && (
          <div className="hero-assembly-wordmark" style={{
            opacity: 1,
            transform: 'translateY(0)',
            transition: 'opacity 0.6s ease, transform 0.6s ease',
          }}>
            <span style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(3rem, 15vw, 10rem)',
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: '#E8E6E3',
              display: 'block',
              lineHeight: 1,
            }}>
              KRONOS
            </span>
            <span style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: 'clamp(10px, 2.5vw, 13px)',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#D4BA7A',
              display: 'block',
              marginTop: '0.5rem',
            }}>
              ASSEMBLY OF TIME
            </span>
          </div>
        )}

        {showReserve && (
          <a
            href="#reserve"
            className="hero-assembly-reserve"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '1rem 2.5rem',
              border: '1px solid #D4BA7A',
              borderRadius: '2px',
              fontFamily: "'Geist Mono', monospace",
              fontSize: 'clamp(13px, 0.9vw, 15px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#E8E6E3',
              background: 'rgba(212, 186, 122, 0.15)',
              transition: 'all 0.3s ease',
              opacity: 1,
              transform: 'translateY(0)',
              marginTop: '2rem',
              pointerEvents: 'auto',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#D4BA7A';
              e.currentTarget.style.color = '#050608';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(212, 186, 122, 0.15)';
              e.currentTarget.style.color = '#E8E6E3';
            }}
          >
            RESERVE YOURS
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>

      <div className="hero-assembly-scroll" style={{
        position: 'absolute',
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
        fontFamily: "'Geist Mono', monospace",
        fontSize: 'clamp(9px, 0.6vw, 11px)',
        letterSpacing: '0.15em',
        color: '#5D5A55',
        opacity: showWordmark ? 0 : 0.6,
        transition: 'opacity 0.5s ease',
        zIndex: 10,
        pointerEvents: 'none',
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
        <span>SCROLL</span>
      </div>
    </section>
  );
}