import { useEffect, useRef, useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { MaterialSelector } from './ui/Selector';
import { SpecCard } from './ui/Card';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { timepieceCopy } from '../data/copy';
import { caseMaterials, strapTypes, specs } from '../data/watchMaterials';
import { useCanvas } from '../three/ThreeContext';

gsap.registerPlugin(ScrollTrigger);

export function Timepiece() {
  const timepieceRef = useRef<HTMLDivElement>(null);
  const watchHeroRef = useRef<HTMLDivElement>(null);
  const [caseMaterial, setCaseMaterial] = useState<keyof typeof caseMaterials>('titanium');
  const [strapType, setStrapType] = useState<'link' | 'leather' | 'rubber' | 'nato'>('link');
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

  const handleCaseChange = (value: keyof typeof caseMaterials) => {
    setCaseMaterial(value);
  };

  const handleStrapTypeChange = (value: 'link' | 'leather' | 'rubber' | 'nato') => {
    setStrapType(value);
    // Reset strap color to first option
    const strapTypeConfig = strapTypes.find(s => s.key === value);
    if (strapTypeConfig && strapTypeConfig.options.length > 0) {
      const firstOption = strapTypeConfig.options[0];
      if (firstOption.colors && firstOption.colors.length > 0) {
        setStrapColor(firstOption.colors[0]);
      } else if (firstOption.patterns && firstOption.patterns.length > 0) {
        setStrapColor(firstOption.patterns[0]);
      } else {
        setStrapColor(firstOption.label);
      }
    }
  };

  const handleStrapColorChange = (value: string) => {
    setStrapColor(value);
  };

  const specItems = [
    { title: 'CASE DIAMETER', value: `${specs.case.diameter}MM`, description: specs.case.material },
    { title: 'THICKNESS', value: `${specs.case.thickness}MM`, description: 'Ultra-thin profile' },
    { title: 'WATER RESISTANCE', value: specs.case.waterResistance, description: 'ISO 22810 certified' },
    { title: 'MOVEMENT', value: specs.movement.type, description: `${specs.movement.powerReserve} power reserve` },
    { title: 'ACCURACY', value: specs.movement.accuracy, description: 'COSC-grade regulation' },
    { title: 'CRYSTAL', value: specs.crystal, description: 'Double AR coating' },
    { title: 'LUME', value: specs.lume, description: 'Super-LumiNova' },
    { title: 'SENSORS', value: `${specs.sensors.length} HEALTH`, description: specs.sensors.join(', ') },
  ];

  return (
    <section ref={timepieceRef} className="timepiece section" id="timepiece" aria-labelledby="timepiece-title">
      <div className="timepiece-pinned" ref={watchHeroRef}>
        <div className="timepiece-canvas">
          {(showFallback || webglError) ? (
            <div
              className="watch-hero webgl-fallback"
              role="img"
              aria-label={`Kronos Timepiece — ${caseMaterials[caseMaterial].name} case with ${strapType} strap`}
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
              aria-label={`Kronos Timepiece — ${caseMaterials[caseMaterial].name} case with ${strapType} strap`}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          )}
          <WatchHero
            quality="medium"
            morphProgress={0}
            materialKey={caseMaterial}
            strapType={strapType}
            aria-label={`Kronos Timepiece — ${caseMaterials[caseMaterial].name} case with ${strapType} strap`}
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
            {specItems.map((spec, i) => (
              <SpecCard key={spec.title} title={spec.title} value={spec.value} description={spec.description} className="reveal" style={{ transitionDelay: `${i * 50}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}