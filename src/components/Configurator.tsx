import { useEffect, useRef, useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { MaterialSelector } from './ui/Selector';
import { SpecCard } from './ui/Card';
import { Button } from './ui/Button';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { configuratorCopy } from '../data/copy';
import { caseMaterials, strapTypes, specs, pricing } from '../data/watchMaterials';
import { useCanvas } from '../three/ThreeContext';

gsap.registerPlugin(ScrollTrigger);

interface ConfigSummaryItem {
  label: string;
  value: string;
  price: number;
}

export function Configurator() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const watchHeroRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const [caseMaterial, setCaseMaterial] = useState<keyof typeof caseMaterials>('titanium');
  const [strapType, setStrapType] = useState<'link' | 'leather' | 'rubber' | 'nato'>('link');
  const [strapColor, setStrapColor] = useState('Titanium');
  const [showFallback, setShowFallback] = useState(false);

  const { canvasRef, webglError } = useCanvas({
    quality: 'medium',
    priority: 75,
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

      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: '+=200%',
        pin: pinEl,
        pinSpacing: true,
        scrub: 1,
      });

      // Animate summary panel
      if (summaryRef.current) {
        gsap.fromTo(summaryRef.current,
          { opacity: 0, x: 40 },
          {
            opacity: 1,
            x: 0,
            scrollTrigger: {
              trigger: triggerEl,
              start: '10% top',
              end: '30% top',
              scrub: 1,
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  const handleCaseChange = (value: keyof typeof caseMaterials) => {
    setCaseMaterial(value);
  };

  const handleStrapTypeChange = (value: 'link' | 'leather' | 'rubber' | 'nato') => {
    setStrapType(value);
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

  // Calculate price
  const basePrice = pricing.base;
  const casePrice = pricing.caseMaterials[caseMaterial];
  const totalPrice = basePrice + casePrice;

  const configSummary: ConfigSummaryItem[] = [
    { label: 'CASE', value: caseMaterials[caseMaterial].name, price: casePrice },
    { label: 'STRAP', value: `${strapType.charAt(0).toUpperCase() + strapType.slice(1)} — ${strapColor}`, price: 0 },
    { label: 'BASE PRICE', value: `$${basePrice.toLocaleString()}`, price: basePrice },
    { label: 'TOTAL', value: `$${totalPrice.toLocaleString()}`, price: totalPrice },
  ];

  return (
    <section ref={sectionRef} className="configurator section" id="configure" aria-labelledby="configure-title">
      <div className="configurator-pinned" ref={watchHeroRef}>
        <div className="configurator-canvas">
          {(showFallback || webglError) ? (
            <div
              className="watch-hero webgl-fallback"
              role="img"
              aria-label={`Kronos Timepiece configurator — ${caseMaterials[caseMaterial].name} case with ${strapType} strap in ${strapColor}`}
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
              aria-label={`Kronos Timepiece configurator — ${caseMaterials[caseMaterial].name} case with ${strapType} strap in ${strapColor}`}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          )}
          <WatchHero
            quality="medium"
            morphProgress={0}
            materialKey={caseMaterial}
            strapType={strapType}
            aria-label={`Kronos Timepiece configurator — ${caseMaterials[caseMaterial].name} case with ${strapType} strap in ${strapColor}`}
          />
        </div>
      </div>
      <div className="configurator-content">
        <div className="configurator-header">
          <div className="section-index">{configuratorCopy.sectionIndex}</div>
          <h2 className="configurator-title" id="configure-title">
            {configuratorCopy.title}
          </h2>
        </div>
        <div className="configurator-layout">
          <div className="configurator-selector" data-reveal>
            <MaterialSelector
              caseMaterial={caseMaterial}
              onCaseMaterialChange={handleCaseChange}
              strapType={strapType}
              onStrapTypeChange={handleStrapTypeChange}
              strapColor={strapColor}
              onStrapColorChange={handleStrapColorChange}
            />
          </div>
          <aside className="configurator-summary" ref={summaryRef} data-reveal>
            <div className="summary-panel">
              <h3 className="summary-title">YOUR CONFIGURATION</h3>
              <dl className="summary-list">
                {configSummary.map((item) => (
                  <div key={item.label} className={item.label === 'TOTAL' ? 'summary-total' : 'summary-item'}>
                    <dt>{item.label}</dt>
                    <dd>
                      <span className="summary-value">{item.value}</span>
                      {item.price > 0 && item.label !== 'TOTAL' && (
                        <span className="summary-price">+$${item.price.toLocaleString()}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="summary-divider" />
              <div className="summary-specs">
                <h4 className="summary-specs-title">SPECIFICATIONS</h4>
                <div className="summary-specs-grid">
                  <SpecCard title="CASE" value={`${specs.case.diameter}MM ${specs.case.waterResistance}`} />
                  <SpecCard title="MOVEMENT" value={`${specs.movement.type} — ${specs.movement.powerReserve}`} />
                  <SpecCard title="CRYSTAL" value={specs.crystal} />
                  <SpecCard title="SENSORS" value={`${specs.sensors.length} HEALTH METRICS`} />
                </div>
              </div>
              <Button
                className="btn--premium btn--lg summary-cta"
                size="lg"
                variant="premium"
                onClick={() => document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {configuratorCopy.cta}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}