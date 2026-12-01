import { useEffect, useRef, useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { MaterialSelector } from './ui/Selector';
import { SpecCard } from './ui/Card';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { timepieceCopy } from '../data/copy';
import { watchConfig } from '../data/watchConfig';
import { useCanvas } from '../three/ThreeContext';

gsap.registerPlugin(ScrollTrigger);

export function Timepiece() {
  const timepieceRef = useRef<HTMLDivElement>(null);
  const watchHeroRef = useRef<HTMLDivElement>(null);
  const [caseMaterial, setCaseMaterial] = useState<keyof typeof watchConfig.caseMaterials>('titanium');
  const [strapType, setStrapType] = useState<keyof typeof watchConfig.straps>('link');
  const [strapColor, setStrapColor] = useState('Titanium');
  const [showFallback, setShowFallback] = useState(false);

  const { canvasRef, webglError } = useCanvas({
    quality: 'medium',
    priority: 80,
  });

  // Show fallback immediately on WebGL error to prevent black screen flash
  useEffect(() => {
    if (webglError) {
      setShowFallback(true);
    }
  }, [webglError]);

  // Scroll-driven pin and animation
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const triggerEl = timepieceRef.current;
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      const pinEl = watchHeroRef.current;
      if (!pinEl) return;

      const pinTrigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: '+=300%',
        pin: pinEl,
        pinSpacing: true,
        scrub: 1,
      });

      // Animate copy sections
      const blocks = gsap.utils.toArray<HTMLElement>('.timepiece-copy-block');
      blocks.forEach((block, i) => {
        const start = i * 25 + 10;
        const end = start + 20;
        gsap.fromTo(
          block,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            scrollTrigger: {
              trigger: triggerEl as Element,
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

  const handleCaseChange = (value: keyof typeof watchConfig.caseMaterials) => {
    setCaseMaterial(value);
  };

  const handleStrapTypeChange = (value: keyof typeof watchConfig.straps) => {
    setStrapType(value);
    // Reset strap color to first option
    const strap = watchConfig.straps[value];
    if ('colors' in strap && Array.isArray(strap.colors)) setStrapColor(strap.colors[0]);
    else if ('patterns' in strap && Array.isArray(strap.patterns)) setStrapColor(strap.patterns[0]);
    else setStrapColor(Object.keys(strap)[0]);
  };

  const handleStrapColorChange = (value: string) => {
    setStrapColor(value);
  };

  const specs = [
    { title: 'CASE DIAMETER', value: `${watchConfig.specs.case.diameter}MM`, description: 'Grade 5 titanium' },
    { title: 'THICKNESS', value: `${watchConfig.specs.case.thickness}MM`, description: 'Ultra-thin profile' },
    { title: 'WATER RESISTANCE', value: watchConfig.specs.case.waterResistance, description: 'ISO 22810 certified' },
    { title: 'MOVEMENT', value: watchConfig.specs.movement.type, description: `${watchConfig.specs.movement.powerReserve} power reserve` },
    { title: 'ACCURACY', value: watchConfig.specs.movement.accuracy, description: 'COSC-grade regulation' },
    { title: 'CRYSTAL', value: 'SAPPHIRE', description: 'Double AR coating' },
    { title: 'LUME', value: 'C3 / BGW9', description: 'Super-LumiNova' },
    { title: 'SENSORS', value: `${watchConfig.specs.sensors.length} HEALTH`, description: watchConfig.specs.sensors.join(', ') },
  ];

  return (
    <section ref={timepieceRef} className="timepiece section" id="timepiece" aria-labelledby="timepiece-title">
      <div className="timepiece-pinned" ref={watchHeroRef}>
        <div className="timepiece-canvas">
          {(showFallback || webglError) ? (
            <div
              className="watch-hero webgl-fallback"
              role="img"
              aria-label={`Kronos Timepiece — ${watchConfig.caseMaterials[caseMaterial].name} case with ${strapType} strap`}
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
              aria-label={`Kronos Timepiece — ${watchConfig.caseMaterials[caseMaterial].name} case with ${strapType} strap`}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          )}
          <WatchHero
            quality="medium"
            morphProgress={0}
            materialKey={caseMaterial}
            strapType={strapType}
            aria-label={`Kronos Timepiece — ${watchConfig.caseMaterials[caseMaterial].name} case with ${strapType} strap`}
          />
        </div>
      </div>
      <div className="timepiece-content">
        <div className="timepiece-header">
          <div className="section-index">{timepieceCopy.sectionIndex}</div>
          <h2 className="timepiece-title" id="timepiece-title">
            {timepieceCopy.title}
          </h2>
        </div>
        <div className="timepiece-copy-block timepiece-desc" data-reveal>
          <p>{timepieceCopy.description}</p>
        </div>
        <div className="timepiece-selector" data-reveal>
          <MaterialSelector
            caseMaterial={caseMaterial}
            onCaseMaterialChange={handleCaseChange}
            strapType={strapType}
            onStrapTypeChange={handleStrapTypeChange}
            strapColor={strapColor}
            onStrapColorChange={handleStrapColorChange}
          />
        </div>
        <div className="timepiece-copy-block timepiece-specs" data-reveal>
          <div className="spec-grid">
            {specs.map((spec, i) => (
              <SpecCard key={spec.title} title={spec.title} value={spec.value} description={spec.description} className="reveal" style={{ transitionDelay: `${i * 50}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}