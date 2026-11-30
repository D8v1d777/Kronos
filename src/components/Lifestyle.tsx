import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lifestyleCopy } from '../data/copy';

gsap.registerPlugin(ScrollTrigger);

const lifestyleImages = [
  { src: '/images/lifestyle/lifestyle-1.webp', alt: 'Kronos timepiece on wrist at dawn', caption: 'Dawn patrol. First light catches the sapphire.' },
  { src: '/images/lifestyle/lifestyle-2.webp', alt: 'Kronos timepiece on leather strap at desk', caption: 'Deep work. Titanium stays cool against skin.' },
  { src: '/images/lifestyle/lifestyle-3.webp', alt: 'Kronos timepiece with NATO strap outdoors', caption: 'Off grid. 100m rated. Ready for anything.' },
  { src: '/images/lifestyle/lifestyle-4.webp', alt: 'Kronos timepiece detail shot with lume', caption: 'Night shift. C3 lume burns all night.' },
];

export function Lifestyle() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const triggerEl = sectionRef.current;
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      // Parallax hero image
      const heroImage = document.querySelector('.lifestyle-hero-img');
      if (heroImage) {
        gsap.to(heroImage, {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // Animate gallery images
      const galleryItems = gsap.utils.toArray<HTMLElement>('.lifestyle-gallery-item');
      galleryItems.forEach((item, i) => {
        const start = i * 15 + 10;
        const end = start + 18;
        gsap.fromTo(
          item,
          { opacity: 0, y: 80, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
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

      // Animate editorial copy
      const copyBlocks = gsap.utils.toArray<HTMLElement>('.lifestyle-copy-block');
      copyBlocks.forEach((block, i) => {
        const start = i * 20 + 5;
        const end = start + 15;
        gsap.fromTo(
          block,
          { opacity: 0, x: -40 },
          {
            opacity: 1,
            x: 0,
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
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="lifestyle section" id="lifestyle" aria-labelledby="lifestyle-title">
      <div className="lifestyle-hero" aria-hidden="true">
        <div className="lifestyle-hero-img" style={{
          backgroundImage: 'url(/images/lifestyle/lifestyle-hero.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}>
          <div className="lifestyle-hero-overlay" />
        </div>
      </div>
      <div className="lifestyle-content">
        <div className="lifestyle-header">
          <div className="section-index">{lifestyleCopy.sectionIndex}</div>
          <h2 className="lifestyle-title" id="lifestyle-title">
            {lifestyleCopy.title}
          </h2>
        </div>
        <div className="lifestyle-copy-block lifestyle-lead" data-reveal>
          <p>Engineered for the moments that define you. From the boardroom to the backcountry, the Kronos Timepiece adapts — not by changing, but by enduring.</p>
        </div>
        <div className="lifestyle-gallery">
          {lifestyleImages.map((img, i) => (
            <figure
              key={i}
              className="lifestyle-gallery-item"
              ref={el => { imageRefs.current[i] = el; }}
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <div className="lifestyle-gallery-img" style={{
                backgroundImage: `url(${img.src})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
              }} aria-hidden="true" />
              <figcaption className="lifestyle-caption">{img.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="lifestyle-copy-block lifestyle-quote" data-reveal>
          <blockquote>
            <p>"The best tool is the one you forget you're wearing. Kronos disappears on the wrist — until you need it."</p>
            <footer>— Journal of Modern Horology</footer>
          </blockquote>
        </div>
        <div className="lifestyle-copy-block lifestyle-cta" data-reveal>
          <a href="#configure" className="btn btn--premium btn--md">
            Configure Yours
          </a>
        </div>
      </div>
    </section>
  );
}