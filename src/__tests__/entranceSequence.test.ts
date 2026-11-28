import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import gsap from 'gsap';
import { entranceSequence } from '../animations/entranceSequence';

describe('entranceSequence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    gsap.killTweensOf('*');
  });

  test('returns a GSAP timeline', () => {
    const mockRefs = {
      sculpture: { current: document.createElement('div') },
      title: { current: document.createElement('h1') },
      kicker: { current: document.createElement('div') },
      bottom: { current: document.createElement('div') },
      sideNote: { current: document.createElement('div') },
    };

    const tl = entranceSequence(mockRefs as any);
    expect(tl).toBeInstanceOf(gsap.core.Timeline);
    tl.kill();
  });

  test('timeline has expected duration', () => {
    const mockRefs = {
      sculpture: { current: document.createElement('div') },
      title: { current: document.createElement('h1') },
      kicker: { current: document.createElement('div') },
      bottom: { current: document.createElement('div') },
      sideNote: { current: document.createElement('div') },
    };

    const tl = entranceSequence(mockRefs as any);
    expect(tl.duration()).toBeGreaterThan(2);
    expect(tl.duration()).toBeLessThan(3);
    tl.kill();
  });
});