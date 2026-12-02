import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CollectionGrid } from './CollectionGrid';
import { renderHtml } from '../lib/renderHtml';
import { lifestyleCopy } from '../data/copy';

gsap.registerPlugin(ScrollTrigger);

export function Collection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.section-index', {
        y: 30, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 85%', once: true }
      });
      gsap.from('.collection-header', {
        y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.1,
        scrollTrigger: { trigger: section, start: 'top 85%', once: true }
      });
      gsap.from('.collection-piece', {
        y: 50, opacity: 0, duration: 1.0, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: { trigger: section, start: 'top 80%', once: true }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="collection section-pad" id="collection" ref={sectionRef} aria-labelledby="collection-title">
      <div className="section-index reveal"><span>02 / THE COLLECTION</span><span>SIX EXPRESSIONS OF ONE PHILOSOPHY</span></div>
      <header className="collection-header reveal">
        <h2 id="collection-title">{renderHtml(lifestyleCopy.title)}</h2>
        <p>Each reference is a complete realization of the Kronos philosophy. Choose the expression that resonates.</p>
      </header>
      <CollectionGrid />
      <div className="collection-footnote">
        <span>SIX REFERENCES / ONE MANUFACTURE</span>
        <span>CONFIGURE YOURS <b>↘</b></span>
      </div>
    </section>
  );
}