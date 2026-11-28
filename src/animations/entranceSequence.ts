import gsap from 'gsap';

interface EntranceRefs {
  sculpture: React.RefObject<HTMLDivElement | null>;
  title: React.RefObject<HTMLHeadingElement | null>;
  kicker: React.RefObject<HTMLDivElement | null>;
  bottom: React.RefObject<HTMLDivElement | null>;
  sideNote: React.RefObject<HTMLDivElement | null>;
}

export function entranceSequence(refs: EntranceRefs): gsap.core.Timeline {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const durationScale = prefersReduced ? 0.01 : 1;

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    paused: false,
  });

  // Phase 1: Viewport fade-in (0.0-0.4s)
  tl.fromTo(
    refs.sculpture.current,
    { opacity: 0, scale: 0.85, filter: 'blur(20px)' },
    {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      duration: 0.6 * durationScale,
      ease: 'power2.out',
    },
    0
  );

  // Phase 2: Sculpture resolves from formless noise → coherent chrome (0.2-0.8s)
  tl.fromTo(
    refs.sculpture.current,
    { opacity: 0.3, scale: 1.15 },
    {
      opacity: 1,
      scale: 1,
      duration: 0.8 * durationScale,
      ease: 'elastic.out(1, 0.6)',
    },
    0.2 * durationScale
  );

  // Phase 3: Kicker lines slide up with stagger (0.4-1.2s)
  tl.from(
    refs.kicker.current?.children || [],
    {
      y: 36,
      opacity: 0,
      duration: 0.9 * durationScale,
      stagger: 0.12 * durationScale,
      ease: 'power3.out',
    },
    0.4 * durationScale
  );

  // Phase 4: Title lines reveal per-word with elastic ease (0.6-1.4s)
  const titleLines = refs.title.current?.querySelectorAll('span') || [];
  tl.from(
    titleLines,
    {
      y: 48,
      opacity: 0,
      duration: 1.1 * durationScale,
      stagger: 0.14 * durationScale,
      ease: 'elastic.out(1, 0.55)',
    },
    0.6 * durationScale
  );

  // Phase 5: Hero bottom content fades up (1.0-1.8s)
  tl.from(
    refs.bottom.current?.children || [],
    {
      y: 32,
      opacity: 0,
      duration: 0.85 * durationScale,
      stagger: 0.1 * durationScale,
      ease: 'power3.out',
    },
    1.0 * durationScale
  );

  // Phase 6: Side note writes out (1.2-2.0s)
  tl.fromTo(
    refs.sideNote.current,
    { opacity: 0, width: '0ch', overflow: 'hidden' },
    {
      opacity: 1,
      width: 'auto',
      overflow: 'visible',
      duration: 0.8 * durationScale,
      ease: 'power2.out',
    },
    1.2 * durationScale
  );

  // Phase 7: Sculpture settles into ambient flow (1.5-2.5s)
  tl.to(
    refs.sculpture.current,
    {
      rotation: 0.02,
      duration: 1.2 * durationScale,
      ease: 'power1.inOut',
    },
    1.5 * durationScale
  );

  return tl;
}