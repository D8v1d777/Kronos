import { useEffect, useRef, useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { FeatureCard } from './ui/Card';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { engineeringCopy } from '../data/copy';
import { useCanvas } from '../three/ThreeContext';

gsap.registerPlugin(ScrollTrigger);

const systems = [
  { id: 'case', title: 'CASE', desc: 'Grade 5 titanium monoblock. Forged, CNC\'d to 5μm. Integrated crown guards. 100m water resistance.' },
  { id: 'movement', title: 'MOVEMENT', desc: 'Swiss automatic caliber. 72h power reserve. -3/+5 sec/day. Silicon escapement. Anti-magnetic.' },
  { id: 'dial', title: 'DIAL', desc: 'Sunburst brass base. Galvanic treatment. Appliqué indices. Super-LumiNova C3/BGW9. Cyclops date.' },
  { id: 'crystal', title: 'CRYSTAL', desc: 'Sapphire, double AR coating. 9H hardness. Cyclops lens. Thin-film interference optimization.' },
  { id: 'strap', title: 'STRAP', desc: 'Quick-release spring bars. Titanium link, leather, rubber, NATO. Micro-adjust clasp.' },
  { id: 'sensors', title: 'SENSORS', desc: 'PPG heart rate. SpO2. Single-lead ECG. Temperature. Compass. Barometer. Neural engine.' },
];

export function Engineering() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const watchHeroRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [morphProgress, setMorphProgress] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  const { canvasRef, webglError } = useCanvas({
    quality: 'medium',
    priority: 70,
  });

  // Show fallback immediately on WebGL error to prevent black screen flash
  useEffect(() => {
    if (webglError) {
      setShowFallback(true);
    }
  }, [webglError]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const triggerEl = sectionRef.current;
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      const pinEl = watchHeroRef.current;
      if (!pinEl) return;

      // Pin the 3D watch
      const pinTrigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: '+=400%',
        pin: pinEl,
        pinSpacing: true,
        scrub: 1,
      });

      // Drive morphProgress from scroll
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: '+=400%',
        scrub: 1,
        onUpdate: (self) => {
          setMorphProgress(self.progress);
        },
      });

      // Animate callout cards
      const cards = gsap.utils.toArray<HTMLElement>('.engineering-callout');
      cards.forEach((card, i) => {
        const start = i * 15 + 5;
        const end = start + 12;
        gsap.fromTo(
          card,
          { opacity: 0, x: -40, scale: 0.95 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            scrollTrigger: {
              trigger: triggerEl,
              start: `${start}% top`,
              end: `${end}% top`,
              scrub: 1,
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      return () => pinTrigger.kill();
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="engineering section" id="engineering" aria-labelledby="engineering-title">
      <div className="engineering-pinned" ref={watchHeroRef}>
        <div className="engineering-canvas">
          {(showFallback || webglError) ? (
            <div
              className="watch-hero webgl-fallback"
              role="img"
              aria-label="Kronos Timepiece exploded engineering view"
              style={{
                width: '100%',
                height: '100%',
                background: 'radial-gradient(ellipse at 45% 42%, #D4BA7A 0%, #B8B4AF 15%, #3D3B38 35%, transparent 70%)',
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="watch-hero"
              role="img"
              aria-label="Kronos Timepiece exploded engineering view"
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          )}
          <WatchHero
            quality="medium"
            morphProgress={morphProgress}
            materialKey="titanium"
            strapType="link"
            aria-label="Kronos Timepiece exploded engineering view"
          />
        </div>
      </div>
      <div className="engineering-content">
        <div className="engineering-header">
          <div className="section-index">{engineeringCopy.sectionIndex}</div>
          <h2 className="engineering-title" id="engineering-title">
            {engineeringCopy.title}
          </h2>
        </div>
        <div className="engineering-systems">
          {systems.map((system, i) => (
            <FeatureCard
              key={system.id}
              ref={el => { calloutRefs.current[i] = el; }}
              number={String(i + 1).padStart(2, '0')}
              title={system.title}
              description={system.desc}
              className="engineering-callout reveal"
              style={{ transitionDelay: `${i * 40}ms` }}
            />
          ))}
        </div>
      </div>
      <div className="engineering-legend" aria-hidden="true">
        <span>ROTATE</span>
        <span>EXPLODE</span>
        <span>X-RAY</span>
        <span>REASSEMBLE</span>
      </div>
    </section>
  );
}