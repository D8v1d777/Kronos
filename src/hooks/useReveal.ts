import { useEffect, useRef } from 'react';

export function useReveal(options: IntersectionObserverInit = {}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      element.classList.add('visible');
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Keep observing for re-trigger on scroll back
        }
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
      ...options,
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return ref;
}
