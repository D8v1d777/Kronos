import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setupScrollChoreography } from '../animations/scrollChoreography';

gsap.registerPlugin(ScrollTrigger);

describe('setupScrollChoreography', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    ScrollTrigger.getAll().forEach(t => t.kill());
  });

  afterEach(() => {
    vi.useRealTimers();
    gsap.killTweensOf('*');
    ScrollTrigger.getAll().forEach(t => t.kill());
  });

  test('creates scroll triggers for sculpture', () => {
    const mockRefs = {
      sculpture: { current: document.createElement('div') },
      sections: [
        { current: document.createElement('section') },
        { current: document.createElement('section') },
        { current: document.createElement('section') },
      ],
    };

    const ctx = gsap.context(() => {});
    setupScrollChoreography(ctx, mockRefs as any);

    const triggers = ScrollTrigger.getAll();
    expect(triggers.length).toBeGreaterThan(0);
  });

  test('does not throw on empty refs', () => {
    const mockRefs = {
      sculpture: { current: null },
      sections: [],
    };

    const ctx = gsap.context(() => {});
    expect(() => setupScrollChoreography(ctx, mockRefs as any)).not.toThrow();
  });
});