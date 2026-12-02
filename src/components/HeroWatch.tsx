import { useEffect, useRef } from 'react';
import { WatchHero } from '../three/WatchHero';
import { WebGLFallback } from './WebGLFallback';
import { useThree } from '../three/ThreeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderHtml } from '../lib/renderHtml';
import { heroCopy } from '../data/copy';

gsap.registerPlugin(ScrollTrigger);

interface HeroWatchProps {
  className?: string;
  'aria-label'?: string;
}

export function HeroWatch({ className = '', 'aria-label': ariaLabel = 'Kronos luxury timepiece — titanium case with champagne dial and link bracelet' }: HeroWatchProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { webglError } = useThree();
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const morphProgressRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Entrance animation
    const entranceTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    entranceTimeline
      .from('.hero-kicker', { y: 30, opacity: 0, duration: 1.0, delay: 0.2 })
      .from('.hero-title-line', { y: 40, opacity: 0, duration: 1.1, stagger: 0.12 }, '-=0.6')
      .from('.hero-bottom', { y: 30, opacity: 0, duration: 1.0 }, '-=0.8')
      .from('.hero-object-label', { y: 20, opacity: 0, duration: 0.8 }, '-=0.6');

    // Scroll-driven camera/morph animation
    scrollTriggerRef.current = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
      onUpdate: (self) => {
        morphProgressRef.current = self.progress;
        // Morph progress drives WatchHero morphProgress prop
      },
    });

    // Parallax sculpture movement
    gsap.to('.hero-sculpture', {
      yPercent: 30,
      scale: 0.85,
      rotate: -5,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.1,
      },
    });

    // Title parallax fade
    gsap.to('.hero-title', {
      yPercent: -30,
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: '70% top',
        scrub: 1,
      },
    });

    return () => {
      entranceTimeline.kill();
      scrollTriggerRef.current?.kill();
      ScrollTrigger.getAll().forEach(st => {
        if (st.vars.trigger === container) st.kill();
      });
    };
  }, []);

  return (
    <section className={`hero ${className}`} ref={containerRef} aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-topline hero-kicker">
        <span>KRONOS COLLECTION / VOL. 01</span>
        <span>ENGINEERED FOR ETERNITY <i>✦</i></span>
      </div>
      <div className="hero-sculpture">
        {webglError ? (
          <WebGLFallback variant="watch" aria-label={ariaLabel} />
        ) : (
          <WatchHero
            quality="high"
            materialKey="titanium"
            strapType="link"
            aria-label={ariaLabel}
          />
        )}
        <span className="hero-object-label">FIG. 001 — THE REFERENCE TIMEPIECE</span>
      </div>
      <div className="hero-copy">
        <p className="hero-overline hero-title-line">{heroCopy.tagline}</p>
        <h1 id="hero-title" className="hero-title">
          {renderHtml(heroCopy.title)}
        </h1>
      </div>
      <div className="hero-bottom">
        <span>INDEPENDENT MANUFACTURE<br />AVAILABLE FOR SELECT PATRONS</span>
        <a href="#collection" className="btn btn--outline">EXPLORE THE COLLECTION <b>↓</b></a>
        <span className="hero-coordinate">41MM / 12.3MM / 100M<br />PRECISION REDEFINED</span>
      </div>
      <div className="hero-side-note">KRONOS® — WHERE ENGINEERING MEETS ART</div>
    </section>
  );
}