import { useEffect, useRef, useState } from 'react';
import { KronosCrown } from '../three/KronosCrown';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderHtml } from '../lib/renderHtml';

gsap.registerPlugin(ScrollTrigger);

export function Manifesto() {
  const morphRef = useRef<HTMLDivElement>(null);
  const [morphProgress, setMorphProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: '.manifesto',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          setMorphProgress(self.progress);
        },
      });

      (gsap.utils.toArray('.manifesto .reveal') as Element[]).forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            }
          }
        );
      });

      return () => {
        trigger.kill();
        ScrollTrigger.getAll().forEach(t => t.kill());
      };
    });

    return () => ctx.revert();
  }, []);

  return (
    <section className="manifesto section reveal" id="manifesto" aria-labelledby="manifesto-title">
      <div className="manifesto-header">
        <div className="section-index">01 / MANIFESTO</div>
        <h2 className="manifesto-title" id="manifesto-title">
          {renderHtml('TIME IS NOT<br /><em>MEASURED.</em><br />IT IS <em>POURED.</em>')}
        </h2>
      </div>
      <div className="manifesto-content">
        <div className="manifesto-text reveal">
          <p className="lead">Silver remembers every hand that shaped it.</p>
          <p>Each piece begins as molten possibility — chaotic, luminous, alive. Through fire and force, it finds form. Through polish and patience, it finds stillness. The crown you see morphs through these states as you scroll: molten chaos, forming intention, polished perfection, eternal stillness.</p>
          <p>{renderHtml('This is not jewelry that marks time. This is jewelry that <em>is</em> time — captured, crystallized, worn.')}</p>
        </div>
        <div className="manifesto-morph" ref={morphRef}>
          <div className="hero-canvas">
            <KronosCrown
              quality="medium"
              morphProgress={morphProgress}
              currentHour={new Date().getHours()}
            />
          </div>
        </div>
      </div>
      <div className="manifesto-rule">
        <span>MOLTEN → FORMING → POLISHED → STILL</span>
        <span>KRONOS® EST. 2026</span>
      </div>
    </section>
  );
}