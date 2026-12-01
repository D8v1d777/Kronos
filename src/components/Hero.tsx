import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { WatchHero } from '../three/WatchHero';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroCopy } from '../data/copy';
import { useCanvas } from '../three/ThreeContext';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  className?: string;
}

export function Hero({ className = '' }: HeroProps) {
  const watchHeroRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [morphProgress, setMorphProgress] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  // Use shared ThreeContext with high priority and visibility culling
  const { canvasRef, webglError } = useCanvas({
    quality: 'high',
    cameraPosition: new THREE.Vector3(0, 0, 6.5),
    fov: 35,
    priority: 100,
  });

  // Show fallback immediately on WebGL error to prevent black screen flash
  useEffect(() => {
    if (webglError) {
      setShowFallback(true);
    }
  }, [webglError]);

  // Refs for entrance animation
  const kickerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Entrance animation timeline
    const ctx = gsap.context(() => {
      const durationScale = 1;

      const entranceTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      entranceTl.fromTo(
        canvasWrapRef.current,
        { opacity: 0, scale: 0.9, filter: 'blur(30px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.2 * durationScale, ease: 'power2.out' },
        0
      );

      entranceTl.from(
        kickerRef.current,
        { y: 40, opacity: 0, duration: 0.8 * durationScale, ease: 'power3.out' },
        0.2 * durationScale
      );

      const titleLines = titleRef.current?.querySelectorAll('span') || [];
      entranceTl.from(
        titleLines,
        { y: 60, opacity: 0, duration: 1.2 * durationScale, stagger: 0.15 * durationScale, ease: 'elastic.out(1, 0.55)' },
        0.4 * durationScale
      );

      entranceTl.from(
        taglineRef.current,
        { y: 30, opacity: 0, duration: 0.8 * durationScale, ease: 'power3.out' },
        0.9 * durationScale
      );

      entranceTl.from(
        ctaRef.current,
        { y: 24, opacity: 0, duration: 0.7 * durationScale, ease: 'power3.out' },
        1.1 * durationScale
      );

      entranceTl.from(
        labelRef.current,
        { opacity: 0, duration: 0.6 * durationScale },
        1.3 * durationScale
      );
    });

    return () => ctx.revert();
  }, []);

  // Scroll-driven morph choreography
  useEffect(() => {
    if (!watchHeroRef.current) return;

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: watchHeroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          setMorphProgress(self.progress);
        },
      });

      // Optional: Parallax for copy during scroll
      const copyParallax = gsap.to('.hero-copy', {
        yPercent: -15,
        ease: 'none',
        scrollTrigger: {
          trigger: watchHeroRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });

      // Fade out copy during explode phase (0.3-0.6)
      const copyFade = gsap.to('.hero-copy', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: watchHeroRef.current,
          start: '30% top',
          end: '60% top',
          scrub: 1,
        },
      });

      return () => {
        trigger.kill();
        copyParallax.scrollTrigger?.kill();
        copyFade.scrollTrigger?.kill();
      };
    }, watchHeroRef.current);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={watchHeroRef}
      className={`hero ${className}`}
      id="timepiece"
      aria-labelledby="hero-title"
    >
      <div className="hero-bg" aria-hidden="true" />
      <div className="hero-content">
        <div className="hero-copy" data-reveal>
          <div className="hero-kicker" ref={kickerRef}>{heroCopy.kicker}</div>
          <h1 className="hero-title" id="hero-title" ref={titleRef}>
            {heroCopy.title.split('\n').map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </h1>
          <p className="hero-tagline" ref={taglineRef}>{heroCopy.tagline}</p>
          <a
            href="#engineering"
            className="hero-cta"
            ref={ctaRef}
            data-scroll-target="engineering"
          >
            {heroCopy.cta}
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-canvas-wrap" ref={canvasWrapRef}>
          <div className="hero-canvas">
            {(showFallback || webglError) ? (
              <div
                className="watch-hero webgl-fallback"
                role="img"
                aria-label="Kronos luxury smartwatch — titanium case with link bracelet, scroll to explore"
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
                aria-label="Kronos luxury smartwatch — titanium case with link bracelet, scroll to explore"
                style={{ width: '100%', height: '100%', display: 'block' }}
              />
            )}
            <WatchHero
              quality="high"
              morphProgress={morphProgress}
              materialKey="titanium"
              strapType="link"
              aria-label="Kronos luxury smartwatch — titanium case with link bracelet, scroll to explore"
            />
          </div>
          <div className="hero-object-label" ref={labelRef}>
            FIG. 001 — TITANIUM CASE, LINK BRACELET
          </div>
        </div>
      </div>
      {/* Scroll indicator */}
      <div className="hero-scroll-indicator" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
        <span>SCROLL</span>
      </div>
    </section>
  );
}