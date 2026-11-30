import { useEffect, useRef } from 'react';
import { FeatureCard } from './ui/Card';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { craftCopy } from '../data/copy';
import { watchConfig } from '../data/watchConfig';

gsap.registerPlugin(ScrollTrigger);

export function Craft() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const triggerEl = sectionRef.current;
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      // Pin the craft image area
      if (imageRef.current) {
        ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top top',
          end: '+=200%',
          pin: imageRef.current,
          pinSpacing: true,
          scrub: 1,
        });
      }

      // Animate craft steps
      const steps = gsap.utils.toArray<HTMLElement>('.craft-step');
      steps.forEach((step, i) => {
        const start = i * 14 + 5;
        const end = start + 12;
        gsap.fromTo(
          step,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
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

      // Parallax background for the image
      if (imageRef.current) {
        gsap.to(imageRef.current, {
          yPercent: 30,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="craft section" id="craft" aria-labelledby="craft-title">
      <div className="craft-layout">
        <div className="craft-image" ref={imageRef} aria-hidden="true">
          <div className="craft-image-inner" style={{
            background: 'radial-gradient(ellipse at 50% 50%, rgba(212, 186, 122, 0.15) 0%, transparent 70%), linear-gradient(135deg, #0A0C0F 0%, #050608 100%)'
          }}>
            <div className="craft-image-overlay" />
          </div>
        </div>
        <div className="craft-content">
          <div className="craft-header">
            <div className="section-index">{craftCopy.sectionIndex}</div>
            <h2 className="craft-title" id="craft-title">
              {craftCopy.title}
            </h2>
          </div>
          <div className="craft-steps">
            {watchConfig.craftSteps.map((step, i) => (
              <FeatureCard
                key={step.step}
                ref={el => { stepRefs.current[i] = el; }}
                number={step.step}
                title={step.title}
                description={step.desc}
                className="craft-step reveal"
                style={{ transitionDelay: `${i * 60}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}