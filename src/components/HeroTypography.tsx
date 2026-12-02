import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

interface HeroTypographyProps {
  lines: string[];
  className?: string;
  delay?: number;
  onComplete?: () => void;
}

export function HeroTypography({ lines, className = '', delay = 0.2, onComplete }: HeroTypographyProps) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out', duration: 1.0 },
        onComplete,
      });

      refs.current.forEach((el, i) => {
        if (!el) return;
        const split = SplitText.create(el, { type: 'lines,words,chars', linesClass: 'split-line' });
        timeline.from(split.chars, {
          y: '100%',
          opacity: 0,
          duration: 0.9,
          stagger: 0.02,
          delay: delay + i * 0.1,
        }, 0);
      });
    }, refs.current.filter(Boolean) as Element[]);

    return () => ctx.revert();
  }, [lines, delay, onComplete]);

  return (
    <div className={className} aria-hidden="true">
      {lines.map((line, i) => (
        <span key={i} ref={(el) => { refs.current[i] = el; }} className="hero-title-line">
          {line}
        </span>
      ))}
    </div>
  );
}