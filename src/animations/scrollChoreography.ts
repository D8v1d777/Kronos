import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollChoreographyRefs {
  sculpture: React.RefObject<HTMLDivElement | null>;
  sections: React.RefObject<HTMLElement | null>[];
}

export function setupScrollChoreography(
  ctx: gsap.Context,
  refs: ScrollChoreographyRefs
): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrub = prefersReduced ? true : 1.1;

  const sculptureEl = refs.sculpture.current;
  if (!sculptureEl) return;

  // Hero sculpture scroll transform
  ctx.add(() =>
    gsap.to(sculptureEl, {
      yPercent: 28,
      scale: 0.78,
      rotation: -0.12,
      ease: 'none',
      scrollTrigger: {
        trigger: refs.sections[0]?.current || '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub,
      },
    })
  );

  // Title fade and parallax
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    ctx.add(() =>
      gsap.to(heroTitle, {
        yPercent: -30,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: refs.sections[0]?.current || '.hero',
          start: 'top top',
          end: '70% top',
          scrub,
        },
      })
    );
  }

  // Section reveal animations
  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach((element) => {
    ctx.add(() =>
      gsap.fromTo(
        element,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 86%',
            once: true,
          },
        }
      )
    );
  });

  // Project card stagger
  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach((card, index) => {
    ctx.add(() =>
      gsap.fromTo(
        card,
        { y: 50, opacity: 0, rotateX: 15 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1.0,
          delay: index * 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        }
      )
    );
  });

  // Interlude morph trigger (if interlude section exists)
  const interlude = document.querySelector('.interlude');
  if (interlude) {
    ctx.add(() =>
      gsap.to(sculptureEl, {
        filter: 'blur(8px) brightness(0.7)',
        ease: 'none',
        scrollTrigger: {
          trigger: interlude,
          start: 'top bottom',
          end: 'center center',
          scrub: 1,
        },
      })
    );

    ctx.add(() =>
      gsap.to(sculptureEl, {
        filter: 'blur(0px) brightness(1)',
        ease: 'none',
        scrollTrigger: {
          trigger: interlude,
          start: 'center center',
          end: 'bottom top',
          scrub: 1,
        },
      })
    );
  }

  // Capabilities section - sculpture material shift
  const capabilities = document.querySelector('.capabilities');
  if (capabilities) {
    ctx.add(() =>
      gsap.to(sculptureEl, {
        filter: 'hue-rotate(30deg) saturate(1.3)',
        ease: 'none',
        scrollTrigger: {
          trigger: capabilities,
          start: 'top bottom',
          end: 'center center',
          scrub: 1,
        },
      })
    );
  }

  // Contact section - sculpture settles
  const contact = document.querySelector('.contact');
  if (contact) {
    ctx.add(() =>
      gsap.to(sculptureEl, {
        yPercent: 15,
        scale: 0.85,
        rotation: 0,
        filter: 'none',
        ease: 'none',
        scrollTrigger: {
          trigger: contact,
          start: 'top bottom',
          end: 'center center',
          scrub: 1,
        },
      })
    );
  }
}