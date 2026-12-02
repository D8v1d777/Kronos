# KRONOS Luxury Horology Transformation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the existing KRONOS creative portfolio into a production-ready luxury horology website with cinematic 3D watch experiences, sophisticated motion design, editorial typography, and adaptive rendering for all device tiers.

**Architecture:** 
- Keep React 19 + TypeScript + Vite + Three.js + GSAP ScrollTrigger stack
- Replace portfolio components with luxury watch sections: Hero (cinematic 3D watch), Collection (interactive 3D models), Craftsmanship (macro 3D details), Configurator (material/strap selection), Engineering (exploded views), Lifestyle (editorial imagery)
- Implement shared ThreeContext with quality presets (low/medium/high) and visibility culling
- Build component library with design tokens (spacing, typography, color, motion)
- Add asset manifest system with Cloudflare R2 / Supabase Storage integration

**Tech Stack:** React 19, TypeScript, Vite 7, Three.js r181, GSAP 3.14, @gsap/react 2.1, Tailwind-merge, clsx, Vitest, Playwright

**Spec:** This plan implements the KRONOS transformation directive (pasted_content in conversation)

## Global Constraints

- Work exclusively on `main` branch — no feature branches, no PRs, commit verified changes directly
- Target devices: High-end desktop → Realme Narzo N53 (Android 15, low-end mobile)
- All assets must be self-hosted with verified licenses (CC0, Unsplash, Pexels)
- No hardcoded secrets — use environment variables for storage credentials
- Production build must pass: `tsc -b && vite build` with zero errors
- Lighthouse targets: Performance ≥ 90, Accessibility ≥ 95
- Respects `prefers-reduced-motion` with static fallback
- 3D must degrade gracefully — no black-screen failures
- Existing ThreeContext, WatchHero, shaders, and asset infrastructure must be leveraged/extended

## Review Focus

1. **WebGL context loss on mobile** — ThreeContext must handle context loss/restoration without black screen; test with tab suspension/resume
2. **Shader compilation failures on low-end GPUs** — WatchHero materials must fallback to simpler shaders; verify on Adreno 610-class GPUs
3. **ScrollTrigger pinning on mobile** — Pinned sections must not overflow or break layout at 360px width; test nested scroll
4. **Asset loading race conditions** — HDRI, textures, and models must load in correct order with loading states; verify slow 3G
5. **Memory leaks in animation loops** — ThreeContext render loop and component useEffects must clean up on unmount; verify with heap snapshots

---

### Task 1: Design Token System & Color Palette Overhaul

**Files:**
- Create: `src/lib/designTokens.ts` (replace/extend existing)
- Create: `src/lib/colorSystem.ts`
- Create: `src/lib/typography.ts`
- Create: `src/lib/motionTokens.ts`
- Modify: `src/styles.css` — replace root variables with new token system
- Test: `src/lib/designTokens.test.ts`

**Interfaces:**
- Consumes: None (foundation)
- Produces: `colorTokens`, `typographyTokens`, `spacingTokens`, `motionTokens`, `breakpointTokens` — all exported as typed constants

- [ ] **Step 1: Write failing tests for token system**

```typescript
// src/lib/designTokens.test.ts
import { describe, it, expect } from 'vitest';
import { colorTokens, typographyTokens, spacingTokens, motionTokens } from './designTokens';

describe('Design Tokens', () => {
  it('exports complete color palette with luxury horology semantics', () => {
    expect(colorTokens.background.primary).toBeDefined();
    expect(colorTokens.background.secondary).toBeDefined();
    expect(colorTokens.surface.elevated).toBeDefined();
    expect(colorTokens.surface.pressed).toBeDefined();
    expect(colorTokens.text.primary).toBeDefined();
    expect(colorTokens.text.secondary).toBeDefined();
    expect(colorTokens.text.muted).toBeDefined();
    expect(colorTokens.accent.gold).toBeDefined();
    expect(colorTokens.accent.platinum).toBeDefined();
    expect(colorTokens.accent.burgundy).toBeDefined();
    expect(colorTokens.accent.emerald).toBeDefined();
    expect(colorTokens.border.subtle).toBeDefined();
    expect(colorTokens.border.strong).toBeDefined();
    expect(colorTokens.shadow.ambient).toBeDefined();
    expect(colorTokens.shadow.elevated).toBeDefined();
    expect(colorTokens.metallic.highlight).toBeDefined();
  });

  it('exports typography scale with editorial display and body', () => {
    expect(typographyTokens.fontFamilies.display).toContain('Fraunces');
    expect(typographyTokens.fontFamilies.body).toContain('Inter Tight');
    expect(typographyTokens.fontFamilies.mono).toContain('Geist Mono');
    expect(typographyTokens.scale.displayXl).toBeDefined();
    expect(typographyTokens.scale.displayLg).toBeDefined();
    expect(typographyTokens.scale.displayMd).toBeDefined();
    expect(typographyTokens.scale.headingLg).toBeDefined();
    expect(typographyTokens.scale.headingMd).toBeDefined();
    expect(typographyTokens.scale.bodyLg).toBeDefined();
    expect(typographyTokens.scale.bodyMd).toBeDefined();
    expect(typographyTokens.scale.caption).toBeDefined();
    expect(typographyTokens.scale.micro).toBeDefined();
  });

  it('exports spacing tokens with fluid clamp values', () => {
    expect(spacingTokens.xs).toMatch(/clamp/);
    expect(spacingTokens.sm).toMatch(/clamp/);
    expect(spacingTokens.md).toMatch(/clamp/);
    expect(spacingTokens.lg).toMatch(/clamp/);
    expect(spacingTokens.xl).toMatch(/clamp/);
  });

  it('exports motion tokens with spring and duration presets', () => {
    expect(motionTokens.duration.instant).toBe('50ms');
    expect(motionTokens.duration.fast).toBe('150ms');
    expect(motionTokens.duration.normal).toBe('300ms');
    expect(motionTokens.duration.slow).toBe('500ms');
    expect(motionTokens.duration.cinematic).toBe('800ms');
    expect(motionTokens.easing.standard).toBeDefined();
    expect(motionTokens.easing.entrance).toBeDefined();
    expect(motionTokens.easing.exit).toBeDefined();
    expect(motionTokens.spring.gentle).toBeDefined();
    expect(motionTokens.spring.bouncy).toBeDefined();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/lib/designTokens.test.ts
# Expected: FAIL - tokens not yet implemented
```

- [ ] **Step 3: Implement `colorSystem.ts` with luxury horology palette**

```typescript
// src/lib/colorSystem.ts
export const colorTokens = {
  background: {
    primary: '#050608',           // Obsidian black
    secondary: '#0A0C0F',         // Raised surface
    tertiary: '#111317',          // Card backgrounds
    inverse: '#F5F0E8',           // Warm ivory for light mode
  },
  surface: {
    elevated: '#0E1014',
    pressed: '#15181D',
    overlay: 'rgba(5,6,8,0.85)',
    glass: 'rgba(245,240,232,0.04)',
  },
  text: {
    primary: '#F5F0E8',           // Warm ivory
    secondary: '#C9C4BB',         // Muted silver
    muted: '#8A857F',             // Subtle text
    inverse: '#050608',           // On accent
    accent: '#D4BA7A',            // Champagne gold
  },
  accent: {
    gold: '#D4BA7A',              // Primary champagne gold
    goldLight: '#E8D4A8',         // Light gold
    goldDark: '#B8985A',          // Deep gold
    platinum: '#B8B4AF',          // Brushed platinum
    platinumLight: '#E8E6E3',     // Bright platinum
    burgundy: '#6B2D3A',          // Deep burgundy accent
    emerald: '#1A5C4A',           // Emerald accent
    sapphire: '#1E3A5F',          // Deep midnight blue
  },
  border: {
    subtle: 'rgba(212,186,122,0.08)',
    default: 'rgba(212,186,122,0.15)',
    strong: 'rgba(212,186,122,0.3)',
    focus: '#D4BA7A',
  },
  shadow: {
    ambient: '0 2px 8px rgba(0,0,0,0.4)',
    elevated: '0 8px 32px rgba(0,0,0,0.5)',
    glow: '0 0 40px rgba(212,186,122,0.15)',
    inner: 'inset 0 1px 0 rgba(245,240,232,0.05)',
  },
  metallic: {
    highlight: 'linear-gradient(135deg, #E8E6E3 0%, #D4BA7A 50%, #B8B4AF 100%)',
    reflection: 'rgba(245,240,232,0.1)',
    bevel: 'linear-gradient(180deg, #F5F0E8 0%, #D4BA7A 100%)',
  },
  semantic: {
    success: '#2E7D32',
    warning: '#C49A2A',
    error: '#C62828',
    info: '#1565C0',
  },
} as const;

export type ColorTokens = typeof colorTokens;
```

- [ ] **Step 4: Implement `typography.ts` with editorial scale**

```typescript
// src/lib/typography.ts
export const typographyTokens = {
  fontFamilies: {
    display: ['Fraunces', 'Cormorant Garamond', 'Georgia', 'serif'],
    body: ['Inter Tight', 'Geist', 'system-ui', 'sans-serif'],
    mono: ['Geist Mono', 'JetBrains Mono', 'monospace'],
  },
  scale: {
    // Display — editorial oversized headings
    displayXl: { fontSize: 'clamp(4rem, 18vw, 14rem)', lineHeight: 0.9, letterSpacing: '-0.04em', fontWeight: 600 },
    displayLg: { fontSize: 'clamp(3rem, 12vw, 8rem)', lineHeight: 0.92, letterSpacing: '-0.03em', fontWeight: 600 },
    displayMd: { fontSize: 'clamp(2.5rem, 8vw, 5rem)', lineHeight: 0.95, letterSpacing: '-0.02em', fontWeight: 500 },
    displaySm: { fontSize: 'clamp(2rem, 6vw, 3.5rem)', lineHeight: 1.0, letterSpacing: '-0.01em', fontWeight: 500 },
    // Headings
    headingLg: { fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.01em', fontWeight: 500 },
    headingMd: { fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)', lineHeight: 1.2, letterSpacing: '0', fontWeight: 500 },
    headingSm: { fontSize: 'clamp(1rem, 1.5vw, 1.25rem)', lineHeight: 1.3, letterSpacing: '0', fontWeight: 500 },
    // Body
    bodyLg: { fontSize: 'clamp(1.125rem, 1.25vw, 1.25rem)', lineHeight: 1.75, letterSpacing: '0', fontWeight: 400 },
    bodyMd: { fontSize: 'clamp(1rem, 1vw, 1.125rem)', lineHeight: 1.7, letterSpacing: '0', fontWeight: 400 },
    bodySm: { fontSize: 'clamp(0.875rem, 0.875vw, 1rem)', lineHeight: 1.6, letterSpacing: '0', fontWeight: 400 },
    // Utility
    caption: { fontSize: 'clamp(0.75rem, 0.75vw, 0.875rem)', lineHeight: 1.5, letterSpacing: '0.02em', fontWeight: 400 },
    micro: { fontSize: 'clamp(0.625rem, 0.6vw, 0.75rem)', lineHeight: 1.4, letterSpacing: '0.1em', fontWeight: 500, textTransform: 'uppercase' },
  },
  weights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export type TypographyTokens = typeof typographyTokens;
```

- [ ] **Step 5: Implement `spacingTokens`, `motionTokens`, `breakpointTokens`**

```typescript
// src/lib/designTokens.ts (aggregate exports)
export { colorTokens } from './colorSystem';
export { typographyTokens } from './typography';

export const spacingTokens = {
  xs: 'clamp(4px, 1vw, 8px)',
  sm: 'clamp(8px, 1.5vw, 16px)',
  md: 'clamp(16px, 3vw, 32px)',
  lg: 'clamp(32px, 5vw, 64px)',
  xl: 'clamp(64px, 8vw, 128px)',
  xxl: 'clamp(128px, 12vw, 256px)',
  container: 'clamp(24px, 5vw, 80px)',
  containerMax: '1440px',
} as const;

export const motionTokens = {
  duration: {
    instant: '50ms',
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
    cinematic: '800ms',
    epic: '1200ms',
  },
  easing: {
    standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
    entrance: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  spring: {
    gentle: { stiffness: 120, damping: 18, mass: 1 },
    standard: { stiffness: 180, damping: 20, mass: 1 },
    bouncy: { stiffness: 280, damping: 18, mass: 1 },
    stiff: { stiffness: 400, damping: 25, mass: 1 },
  },
} as const;

export const breakpointTokens = {
  xs: '360px',
  sm: '480px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1440px',
  xxxl: '1920px',
} as const;

export type SpacingTokens = typeof spacingTokens;
export type MotionTokens = typeof motionTokens;
export type BreakpointTokens = typeof breakpointTokens;

// CSS variable generator for styles.css
export function generateCSSVariables(): string {
  const vars: string[] = [':root {'];
  
  // Colors
  Object.entries(flattenObject(colorTokens)).forEach(([key, value]) => {
    vars.push(`  --color-${kebabCase(key)}: ${value};`);
  });
  
  // Spacing
  Object.entries(spacingTokens).forEach(([key, value]) => {
    vars.push(`  --space-${key}: ${value};`);
  });
  
  // Typography
  Object.entries(typographyTokens.scale).forEach(([key, value]) => {
    if (typeof value === 'object') {
      Object.entries(value).forEach(([prop, val]) => {
        vars.push(`  --typo-${kebabCase(key)}-${kebabCase(prop)}: ${val};`);
      });
    }
  });
  
  // Motion
  Object.entries(motionTokens.duration).forEach(([key, value]) => {
    vars.push(`  --duration-${key}: ${value};`);
  });
  Object.entries(motionTokens.easing).forEach(([key, value]) => {
    vars.push(`  --easing-${key}: ${value};`);
  });
  
  // Breakpoints
  Object.entries(breakpointTokens).forEach(([key, value]) => {
    vars.push(`  --bp-${key}: ${value};`);
  });
  
  vars.push('}');
  return vars.join('\n');
}

function flattenObject(obj: any, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey));
    } else {
      result[newKey] = String(value);
    }
  }
  return result;
}

function kebabCase(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}
```

- [ ] **Step 6: Update `src/styles.css` root variables with new token system**

Replace entire `:root` block (lines 2-32) with generated CSS variables from `designTokens.generateCSSVariables()`. Keep all other styles but update references to use new token names (e.g., `--bg` → `--color-background-primary`, `--champagne-300` → `--color-accent-gold`).

- [ ] **Step 7: Run tests to verify tokens pass**

```bash
cd /home/D/Kronos && npm test -- src/lib/designTokens.test.ts
# Expected: PASS
```

- [ ] **Step 8: Commit**

```bash
cd /home/D/Kronos && git add src/lib/designTokens.ts src/lib/colorSystem.ts src/lib/typography.ts src/lib/motionTokens.ts src/styles.css src/lib/designTokens.test.ts
git commit -m "feat: implement luxury horology design token system with color, typography, spacing, motion tokens"
```

---

### Task 2: ThreeContext Enhancement — Quality Presets, Context Loss, Fallback Rendering

**Files:**
- Modify: `src/three/ThreeContext.tsx` — enhance quality presets, add context loss recovery, adaptive pixel ratio
- Modify: `src/three/loaders/hdriLoader.ts` — improve HDRI loading with progress, fallback
- Create: `src/three/adaptiveQuality.ts` — device capability detection
- Create: `src/components/WebGLFallback.tsx` — graceful static fallback component
- Test: `src/three/ThreeContext.test.tsx`

**Interfaces:**
- Consumes: `designTokens.motionTokens` for reduced-motion handling
- Produces: Enhanced `ThreeProvider` with `quality: 'low'|'medium'|'high'|'auto'`, `adaptiveQuality` flag, context loss events

- [ ] **Step 1: Write failing tests for ThreeContext enhancements**

```typescript
// src/three/ThreeContext.test.tsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ThreeProvider, useThree, useCanvas } from './ThreeContext';

describe('ThreeContext Enhanced', () => {
  it('provides adaptive quality presets based on device capabilities', () => {
    const { result } = renderHook(() => useThree(), { wrapper: ThreeProvider });
    expect(result.current.quality).toMatch(/low|medium|high|auto/);
    expect(typeof result.current.adaptiveQuality).toBe('boolean');
  });

  it('handles WebGL context loss and restoration', async () => {
    const canvas = document.createElement('canvas');
    const { result } = renderHook(() => useCanvas({ quality: 'high' }), { wrapper: ThreeProvider });
    
    // Simulate context loss
    const event = new Event('webglcontextlost');
    Object.defineProperty(event, 'preventDefault', { value: vi.fn() });
    canvas.dispatchEvent(event);
    
    await waitFor(() => expect(result.current.webglError).toBe(true));
    
    // Simulate restoration
    const restoredEvent = new Event('webglcontextrestored');
    canvas.dispatchEvent(restoredEvent);
    
    await waitFor(() => expect(result.current.webglError).toBe(false));
  });

  it('registers canvas with priority-based visibility culling', () => {
    const canvas = document.createElement('canvas');
    const { result } = renderHook(() => useCanvas({ quality: 'high', priority: 100 }), { wrapper: ThreeProvider });
    
    expect(result.current.canvasRef.current).toBeDefined();
    // Canvas should be registered in ThreeContext's map
  });

  it('provides static fallback when WebGL unavailable', () => {
    const { result } = renderHook(() => useThree(), { 
      wrapper: ({ children }) => <ThreeProvider quality="low" webglError={true}>{children}</ThreeProvider> 
    });
    expect(result.current.webglError).toBe(true);
    expect(result.current.renderer).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/three/ThreeContext.test.tsx
# Expected: FAIL - enhanced features not implemented
```

- [ ] **Step 3: Create `adaptiveQuality.ts` for device capability detection**

```typescript
// src/three/adaptiveQuality.ts
export interface DeviceCapabilities {
  tier: 'low' | 'medium' | 'high';
  gpuTier: 'low' | 'medium' | 'high';
  memory: number; // GB estimate
  pixelRatio: number;
  prefersReducedMotion: boolean;
  supportsWebGL2: boolean;
  supportsWebGPU: boolean;
  maxTextureSize: number;
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return {
      tier: 'medium',
      gpuTier: 'medium',
      memory: 4,
      pixelRatio: 1,
      prefersReducedMotion: false,
      supportsWebGL2: true,
      supportsWebGPU: false,
      maxTextureSize: 2048,
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  const isLowEnd = /Narzo|Redmi|Galaxy A[0-9]{2}|Moto G/i.test(navigator.userAgent);

  // GPU detection via WebGL
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  let gpuTier: 'low' | 'medium' | 'high' = 'medium';
  let maxTextureSize = 2048;
  let supportsWebGL2 = !!canvas.getContext('webgl2');
  
  if (gl) {
    const renderer = gl.getParameter(gl.RENDERER) || '';
    const vendor = gl.getParameter(gl.VENDOR) || '';
    const gpuString = `${vendor} ${renderer}`.toLowerCase();
    
    maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    
    // Classify GPU tier
    if (/adreno (5|6)[0-9]{2}|mali-g[0-9]{2}|powervr|videocore/.test(gpuString)) {
      gpuTier = 'low';
    } else if (/adreno 7|mali-g7[0-9]{2}|apple gpu|amd radeon|nvidia (rtx|gtx)|intel (arc|iris|uhd 7)/.test(gpuString)) {
      gpuTier = 'high';
    }
  }

  // Memory estimate
  const memory = (navigator as any).deviceMemory || (isMobile ? 4 : 8);
  
  // Determine overall tier
  let tier: 'low' | 'medium' | 'high' = 'medium';
  if (prefersReducedMotion || isLowEnd || gpuTier === 'low' || memory < 4) {
    tier = 'low';
  } else if (!isMobile && gpuTier === 'high' && memory >= 8) {
    tier = 'high';
  }

  return {
    tier,
    gpuTier,
    memory,
    pixelRatio,
    prefersReducedMotion,
    supportsWebGL2,
    supportsWebGPU: 'gpu' in navigator,
    maxTextureSize,
  };
}

export function getQualityPreset(capabilities: DeviceCapabilities, requestedQuality: 'low' | 'medium' | 'high' | 'auto' = 'auto') {
  if (requestedQuality !== 'auto') {
    return requestedQuality;
  }
  return capabilities.tier;
}

export const qualityPresets = {
  low: {
    pixelRatio: 1.0,
    subdivisions: 16,
    antialias: false,
    shadowMap: false,
    shadowMapSize: 256,
    postProcessing: false,
    particleCount: 0,
    envMapResolution: 256,
    toneMapping: 'ACESFilmic',
    exposure: 1.0,
  },
  medium: {
    pixelRatio: 1.35,
    subdivisions: 24,
    antialias: true,
    shadowMap: true,
    shadowMapSize: 512,
    postProcessing: false,
    particleCount: 500,
    envMapResolution: 512,
    toneMapping: 'ACESFilmic',
    exposure: 1.1,
  },
  high: {
    pixelRatio: 1.6,
    subdivisions: 32,
    antialias: true,
    shadowMap: true,
    shadowMapSize: 1024,
    postProcessing: true,
    particleCount: 2000,
    envMapResolution: 1024,
    toneMapping: 'ACESFilmic',
    exposure: 1.22,
  },
} as const;

export type QualityPreset = typeof qualityPresets.low;
```

- [ ] **Step 4: Enhance `ThreeContext.tsx` with adaptive quality, context loss handling, visibility culling**

Key modifications:
- Import `detectDeviceCapabilities`, `getQualityPreset`, `qualityPresets` from `adaptiveQuality.ts`
- Add `adaptiveQuality` prop to `ThreeProviderProps` (default: true)
- In initialization effect, detect capabilities once and use `getQualityPreset`
- Enhance context loss handler: show fallback UI, attempt restoration up to 3 times with exponential backoff
- Add `IntersectionObserver` for each registered canvas (already present — verify priority-based culling works)
- Add `setQuality` method to context for runtime quality switching
- Export `DeviceCapabilities` and `qualityPresets` for consumers

- [ ] **Step 5: Create `WebGLFallback.tsx` — static gradient fallback matching 3D composition**

```tsx
// src/components/WebGLFallback.tsx
import { colorTokens } from '../lib/colorSystem';

interface WebGLFallbackProps {
  variant?: 'hero' | 'watch' | 'crown' | 'collection' | 'editorial';
  className?: string;
  'aria-label'?: string;
}

const gradients = {
  hero: `radial-gradient(ellipse at 50% 30%, ${colorTokens.metallic.highlight} 0%, ${colorTokens.background.primary} 60%)`,
  watch: `radial-gradient(ellipse at 45% 42%, ${colorTokens.accent.gold} 0%, ${colorTokens.text.secondary} 20%, ${colorTokens.background.tertiary} 45%, transparent 80%)`,
  crown: `radial-gradient(ellipse at 50% 40%, ${colorTokens.metallic.reflection} 0%, ${colorTokens.accent.platinum} 15%, ${colorTokens.text.muted} 35%, ${colorTokens.background.primary} 70%)`,
  collection: `radial-gradient(ellipse at 50% 50%, ${colorTokens.accent.goldLight} 0%, transparent 50%), ${colorTokens.background.primary}`,
  editorial: `linear-gradient(180deg, ${colorTokens.background.primary} 0%, ${colorTokens.background.tertiary} 50%, ${colorTokens.background.primary} 100%)`,
};

export function WebGLFallback({ variant = 'hero', className = '', 'aria-label': ariaLabel }: WebGLFallbackProps) {
  return (
    <div
      className={`webgl-fallback ${className}`}
      role="img"
      aria-label={ariaLabel}
      style={{
        width: '100%',
        height: '100%',
        background: gradients[variant],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}
```

- [ ] **Step 6: Run tests to verify ThreeContext enhancements pass**

```bash
cd /home/D/Kronos && npm test -- src/three/ThreeContext.test.tsx
# Expected: PASS
```

- [ ] **Step 7: Commit**

```bash
cd /home/D/Kronos && git add src/three/ThreeContext.tsx src/three/adaptiveQuality.ts src/three/loaders/hdriLoader.ts src/components/WebGLFallback.tsx src/three/ThreeContext.test.tsx
git commit -m "feat: enhance ThreeContext with adaptive quality presets, context loss recovery, and WebGL fallback"
```

---

### Task 3: Hero Section — Cinematic 3D Watch Experience

**Files:**
- Create: `src/components/HeroWatch.tsx` — main hero component with WatchHero integration
- Create: `src/components/HeroTypography.tsx` — editorial headline animations
- Create: `src/components/HeroScrollIndicator.tsx` — animated scroll cue
- Modify: `src/App.tsx` — replace current hero section
- Modify: `src/styles.css` — hero-specific styles
- Test: `src/components/HeroWatch.test.tsx`

**Interfaces:**
- Consumes: `ThreeProvider` (quality='high', priority=100), `WatchHero` component, `designTokens` for colors/typography/motion
- Produces: Full-bleed hero section with cinematic 3D watch, scroll-driven camera animation, GSAP entrance timeline

- [ ] **Step 1: Write failing tests for Hero components**

```typescript
// src/components/HeroWatch.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeroWatch } from './HeroWatch';
import { ThreeProvider } from '../three/ThreeContext';

describe('HeroWatch', () => {
  it('renders canvas with correct aria-label and role', () => {
    render(
      <ThreeProvider quality="high">
        <HeroWatch />
      </ThreeProvider>
    );
    const canvas = screen.getByRole('img', { name: /luxury watch/i });
    expect(canvas).toBeInTheDocument();
    expect(canvas.tagName).toBe('CANVAS');
  });

  it('shows WebGLFallback when WebGL unavailable', () => {
    render(
      <ThreeProvider quality="high" webglError={true}>
        <HeroWatch />
      </ThreeProvider>
    );
    const fallback = screen.getByRole('img', { name: /luxury watch/i });
    expect(fallback).toHaveClass('webgl-fallback');
  });

  it('applies scroll-driven camera animation via GSAP', () => {
    const gsapMock = { to: vi.fn(), timeline: vi.fn(() => ({ from: vi.fn(), to: vi.fn() })) };
    vi.mock('gsap', () => ({ default: gsapMock, ScrollTrigger: { create: vi.fn() } }));
    
    render(
      <ThreeProvider quality="high">
        <HeroWatch />
      </ThreeProvider>
    );
    
    // Verify GSAP scroll triggers created
    expect(gsapMock.to).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/components/HeroWatch.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Implement `HeroWatch.tsx` — cinematic 3D watch hero**

```tsx
// src/components/HeroWatch.tsx
import { useEffect, useRef } from 'react';
import { WatchHero } from '../three/WatchHero';
import { WebGLFallback } from './WebGLFallback';
import { motionTokens } from '../lib/designTokens';
import { useThree } from '../three/ThreeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
        <p className="hero-overline hero-title-line">A MASTERPIECE OF PRECISION, CRAFTED BEYOND TIME.</p>
        <h1 id="hero-title" className="hero-title">
          <span>THE</span>
          <span className="title-second"><em>ART</em> OF HOROLOGY.</span>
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
```

- [ ] **Step 4: Implement `HeroTypography.tsx` — split headline animations**

```tsx
// src/components/HeroTypography.tsx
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
```

- [ ] **Step 5: Update `src/styles.css` — hero section styles with new tokens**

Replace hero styles (lines 298-492) with new token-based styles using `--color-*`, `--space-*`, `--typo-*`, `--duration-*` CSS variables. Key changes:
- Full viewport height with `100svh`
- CSS Grid layout for copy/sculpture
- Scroll-triggered transforms use GSAP (not CSS animations)
- Reduced-motion media query disables parallax
- Mobile-first responsive breakpoints

- [ ] **Step 6: Update `src/App.tsx` — replace hero section import and usage**

```tsx
// In App.tsx
import { HeroWatch } from './components/HeroWatch';
// Replace the existing hero section (lines 316-330) with:
<HeroWatch />
```

- [ ] **Step 7: Run tests to verify Hero components pass**

```bash
cd /home/D/Kronos && npm test -- src/components/HeroWatch.test.tsx
# Expected: PASS
```

- [ ] **Step 8: Commit**

```bash
cd /home/D/Kronos && git add src/components/HeroWatch.tsx src/components/HeroTypography.tsx src/components/HeroScrollIndicator.tsx src/App.tsx src/styles.css src/components/HeroWatch.test.tsx
git commit -m "feat: implement cinematic 3D watch hero with scroll-driven camera animation and editorial typography"
```

---

### Task 4: Collection Section — Interactive 3D Watch Gallery

**Files:**
- Create: `src/components/Collection.tsx` — main collection section
- Create: `src/components/CollectionPiece.tsx` — individual 3D watch card
- Create: `src/components/CollectionGrid.tsx` — responsive grid layout
- Modify: `src/data/watchConfig.ts` — define 6 watch configurations
- Modify: `src/styles.css` — collection styles
- Modify: `src/App.tsx` — import and render Collection
- Test: `src/components/Collection.test.tsx`

**Interfaces:**
- Consumes: `ThreeProvider`, `WatchHero` (reused for each piece), `designTokens`, watch configurations from `watchConfig.ts`
- Produces: Responsive grid of 6 interactive 3D watches, hover/tap reveals details, click navigates to detail

- [ ] **Step 1: Write failing tests**

```typescript
// src/components/Collection.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Collection } from './Collection';
import { ThreeProvider } from '../three/ThreeContext';

describe('Collection', () => {
  it('renders 6 watch pieces in a grid', () => {
    render(
      <ThreeProvider quality="medium">
        <Collection />
      </ThreeProvider>
    );
    const pieces = screen.getAllByRole('article');
    expect(pieces).toHaveLength(6);
  });

  it('each piece has name, material, and interaction', () => {
    render(
      <ThreeProvider quality="medium">
        <Collection />
      </ThreeProvider>
    );
    const firstPiece = screen.getAllByRole('article')[0];
    expect(firstPiece).toHaveTextContent(/titanium|gold|ceramic|steel/i);
    expect(firstPiece).toHaveTextContent(/link|leather|rubber|nato/i);
  });

  it('shows WebGLFallback for each piece when WebGL unavailable', () => {
    render(
      <ThreeProvider quality="medium" webglError={true}>
        <Collection />
      </ThreeProvider>
    );
    const fallbacks = screen.getAllByRole('img', { name: /watch/i });
    expect(fallbacks).toHaveLength(6);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/components/Collection.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Extend `watchConfig.ts` with 6 luxury watch configurations**

```typescript
// src/data/watchConfig.ts
export interface WatchConfiguration {
  id: string;
  name: string;
  reference: string;
  material: keyof typeof import('../three/shaders/watchCaseMaterial').caseMaterials;
  strapType: 'link' | 'leather' | 'rubber' | 'nato';
  dialColor: string;
  complications: string[];
  waterResistance: string;
  caseSize: string;
  thickness: string;
  movement: string;
  powerReserve: string;
  price: string;
  description: string;
}

export const watchCollection: WatchConfiguration[] = [
  {
    id: 'reference-titanium',
    name: 'Reference One',
    reference: 'KR-01-TI',
    material: 'titanium',
    strapType: 'link',
    dialColor: '#0A0A1A',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date'],
    waterResistance: '100m',
    caseSize: '41mm',
    thickness: '12.3mm',
    movement: 'Automatic Cal. KR-321',
    powerReserve: '72h',
    price: '$18,500',
    description: 'The founding expression of Kronos philosophy — grade 5 titanium, sandblasted and polished, with integrated link bracelet.',
  },
  {
    id: 'reference-gold',
    name: 'Reference One Gold',
    reference: 'KR-01-AU',
    material: 'gold',
    strapType: 'leather',
    dialColor: '#1A1A2E',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'Moon Phase'],
    waterResistance: '50m',
    caseSize: '40mm',
    thickness: '11.8mm',
    movement: 'Automatic Cal. KR-321-MP',
    powerReserve: '72h',
    price: '$42,000',
    description: '18k yellow gold case with alligator strap, midnight blue dial with applied gold indices. Moon phase at 6 o\'clock.',
  },
  {
    id: 'reference-ceramic',
    name: 'Reference One Ceramic',
    reference: 'KR-01-CE',
    material: 'ceramic',
    strapType: 'rubber',
    dialColor: '#0D0D0D',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'Chronograph'],
    waterResistance: '200m',
    caseSize: '43mm',
    thickness: '13.5mm',
    movement: 'Automatic Cal. KR-440',
    powerReserve: '68h',
    price: '$24,000',
    description: 'High-tech zirconium oxide ceramic case, matte black dial with Super-LumiNova. Integrated rubber strap for extreme conditions.',
  },
  {
    id: 'reference-steel',
    name: 'Reference One Steel',
    reference: 'KR-01-SS',
    material: 'steel',
    strapType: 'link',
    dialColor: '#15181D',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'GMT'],
    waterResistance: '150m',
    caseSize: '42mm',
    thickness: '12.8mm',
    movement: 'Automatic Cal. KR-321-GMT',
    powerReserve: '70h',
    price: '$21,000',
    description: '904L stainless steel with ceramic bezel insert. True GMT with independent hour hand. Blue/black ceramic bezel.',
  },
  {
    id: 'reference-platinum',
    name: 'Reference One Platinum',
    reference: 'KR-01-PT',
    material: 'platinum',
    strapType: 'leather',
    dialColor: '#0F0F12',
    complications: ['Hours', 'Minutes', 'Seconds', 'Perpetual Calendar'],
    waterResistance: '30m',
    caseSize: '41mm',
    thickness: '12.5mm',
    movement: 'Automatic Cal. KR-580-QP',
    powerReserve: '65h',
    price: '$89,000',
    description: '950 platinum case with salmon dial. Perpetual calendar with day, date, month, leap year, moon phase. Limited to 50 pieces.',
  },
  {
    id: 'reference-titanium-dlc',
    name: 'Reference One DLC',
    reference: 'KR-01-DLC',
    material: 'titanium',
    strapType: 'nato',
    dialColor: '#0A0A0A',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date'],
    waterResistance: '100m',
    caseSize: '41mm',
    thickness: '12.3mm',
    movement: 'Automatic Cal. KR-321',
    powerReserve: '72h',
    price: '$19,500',
    description: 'Grade 5 titanium with diamond-like carbon coating. Stealth aesthetic with technical NATO strap. Anti-reflective sapphire.',
  },
];
```

- [ ] **Step 4: Implement `CollectionPiece.tsx` — individual 3D watch card**

```tsx
// src/components/CollectionPiece.tsx
import { useRef, useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { WebGLFallback } from './WebGLFallback';
import { WatchConfiguration } from '../data/watchConfig';
import { motionTokens } from '../lib/designTokens';
import { useThree } from '../three/ThreeContext';

interface CollectionPieceProps {
  watch: WatchConfiguration;
  index: number;
}

export function CollectionPiece({ watch, index }: CollectionPieceProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { webglError } = useThree();

  return (
    <article
      className={`collection-piece ${isHovered ? 'hovered' : ''} ${showDetails ? 'expanded' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setShowDetails(!showDetails)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowDetails(!showDetails); } }}
      tabIndex={0}
      role="button"
      aria-label={`${watch.name} — ${watch.material}, ${watch.strapType} strap`}
      aria-expanded={showDetails}
    >
      <div className="piece-canvas-wrapper" aria-hidden="true">
        {webglError ? (
          <WebGLFallback variant="collection" aria-label={watch.name} />
        ) : (
          <WatchHero
            quality="medium"
            materialKey={watch.material}
            strapType={watch.strapType}
            aria-label={`${watch.name} — ${watch.material} case, ${watch.strapType} strap`}
          />
        )}
        <div className="piece-index">K—{String(index + 1).padStart(2, '0')}</div>
        <div className="piece-cross">✦</div>
      </div>
      <div className="piece-info">
        <header className="piece-header">
          <span className="piece-reference">{watch.reference}</span>
          <h3 className="piece-name">{watch.name}</h3>
        </header>
        <div className="piece-specs">
          <div className="spec-row">
            <span className="spec-label">CASE</span>
            <span className="spec-value">{watch.caseSize} • {watch.material.charAt(0).toUpperCase() + watch.material.slice(1)}</span>
          </div>
          <div className="spec-row">
            <span className="spec-label">STRAP</span>
            <span className="spec-value">{watch.strapType.charAt(0).toUpperCase() + watch.strapType.slice(1)}</span>
          </div>
          <div className="spec-row">
            <span className="spec-label">MOVEMENT</span>
            <span className="spec-value">{watch.movement}</span>
          </div>
        </div>
        {showDetails && (
          <div className="piece-details">
            <p className="piece-description">{watch.description}</p>
            <div className="piece-complications">
              <span className="detail-label">COMPLICATIONS</span>
              <ul>
                {watch.complications.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div className="piece-meta">
              <span><strong>{watch.waterResistance}</strong> Water Resistance</span>
              <span><strong>{watch.thickness}</strong> Thickness</span>
              <span><strong>{watch.powerReserve}</strong> Power Reserve</span>
            </div>
            <div className="piece-price">{watch.price}</div>
            <button className="btn btn--outline piece-cta">CONFIGURE THIS MODEL</button>
          </div>
        )}
      </div>
    </article>
  );
}
```

- [ ] **Step 5: Implement `CollectionGrid.tsx` and `Collection.tsx`**

```tsx
// src/components/CollectionGrid.tsx
import { CollectionPiece } from './CollectionPiece';
import { watchCollection } from '../data/watchConfig';

export function CollectionGrid() {
  return (
    <div className="collection-grid" role="list" aria-label="Kronos watch collection">
      {watchCollection.map((watch, index) => (
        <CollectionPiece key={watch.id} watch={watch} index={index} />
      ))}
    </div>
  );
}

// src/components/Collection.tsx
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CollectionGrid } from './CollectionGrid';
import { motionTokens } from '../lib/designTokens';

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
        <h2 id="collection-title">OBJECTS OF<br /><em>PERMANENCE.</em></h2>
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
```

- [ ] **Step 6: Add collection styles to `src/styles.css`**

New styles for:
- `.collection` — section with subtle gradient background
- `.collection-header` — title and description
- `.collection-grid` — responsive CSS Grid (1col mobile, 2col tablet, 3col desktop)
- `.collection-piece` — card with canvas wrapper, hover lift, expanded details
- `.piece-canvas-wrapper` — aspect-ratio 1:1, canvas fills
- `.piece-info` — specs, details panel with smooth expand animation
- `.collection-footnote` — bottom note

- [ ] **Step 7: Update `src/App.tsx` to render Collection section**

Import `Collection` and add between Hero and Configurator sections.

- [ ] **Step 8: Run tests**

```bash
cd /home/D/Kronos && npm test -- src/components/Collection.test.tsx
# Expected: PASS
```

- [ ] **Step 9: Commit**

```bash
cd /home/D/Kronos && git add src/components/Collection.tsx src/components/CollectionPiece.tsx src/components/CollectionGrid.tsx src/data/watchConfig.ts src/styles.css src/App.tsx src/components/Collection.test.tsx
git commit -m "feat: implement interactive 3D watch collection gallery with 6 references"
```

---

### Task 5: Configurator Section — Material & Strap Selection

**Files:**
- Create: `src/components/Configurator.tsx` — main configurator section
- Create: `src/components/ConfiguratorCanvas.tsx` — 3D watch with live updates
- Create: `src/components/ConfiguratorSidebar.tsx` — material/strap controls
- Create: `src/components/ConfiguratorSummary.tsx` — price/specs summary
- Modify: `src/styles.css` — configurator styles
- Modify: `src/App.tsx` — import and render Configurator
- Test: `src/components/Configurator.test.tsx`

**Interfaces:**
- Consumes: `ThreeProvider`, `WatchHero` (extended with reactive material/strap props), `watchCollection` config, `designTokens`
- Produces: Real-time 3D watch configurator with material selector (titanium/gold/ceramic/steel/platinum/DLC), strap selector (link/leather/rubber/nato), live price calculation, specs summary

- [ ] **Step 1: Write failing tests**

```typescript
// src/components/Configurator.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Configurator } from './Configurator';
import { ThreeProvider } from '../three/ThreeContext';

describe('Configurator', () => {
  it('renders material and strap selectors', () => {
    render(
      <ThreeProvider quality="high">
        <Configurator />
      </ThreeProvider>
    );
    expect(screen.getByRole('radiogroup', { name: /case material/i })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: /strap type/i })).toBeInTheDocument();
  });

  it('updates 3D watch when material changes', () => {
    render(
      <ThreeProvider quality="high">
        <Configurator />
      </ThreeProvider>
    );
    const goldOption = screen.getByRole('radio', { name: /gold/i });
    fireEvent.click(goldOption);
    // WatchHero should receive updated materialKey prop
  });

  it('calculates price based on material and strap combination', () => {
    render(
      <ThreeProvider quality="high">
        <Configurator />
      </ThreeProvider>
    );
    const priceDisplay = screen.getByText(/\$\d+/);
    expect(priceDisplay).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/components/Configurator.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Extend `WatchHero` to accept reactive material/strap props**

Modify `WatchHero.tsx` to watch `materialKey` and `strapType` props for changes and rebuild materials/geometries reactively (using refs for current values, full rebuild on change).

- [ ] **Step 4: Implement `ConfiguratorSidebar.tsx` — selection controls**

```tsx
// src/components/ConfiguratorSidebar.tsx
import { watchCollection } from '../data/watchConfig';
import { motionTokens } from '../lib/designTokens';

interface ConfiguratorSidebarProps {
  selectedWatch: typeof watchCollection[0];
  onMaterialChange: (material: typeof watchCollection[0]['material']) => void;
  onStrapChange: (strap: typeof watchCollection[0]['strapType']) => void;
}

const materials = ['titanium', 'gold', 'ceramic', 'steel', 'platinum', 'titanium-dlc'] as const;
const straps = ['link', 'leather', 'rubber', 'nato'] as const;

export function ConfiguratorSidebar({ selectedWatch, onMaterialChange, onStrapChange }: ConfiguratorSidebarProps) {
  return (
    <aside className="configurator-sidebar" aria-label="Watch configuration">
      <div className="config-section">
        <label className="config-label">CASE MATERIAL</label>
        <div className="material-options" role="radiogroup" aria-label="Case material">
          {materials.map((material) => {
            const config = watchCollection.find(w => w.material === material && w.strapType === 'link');
            return (
              <button
                key={material}
                className={`material-option ${selectedWatch.material === material ? 'active' : ''}`}
                role="radio"
                aria-checked={selectedWatch.material === material}
                onClick={() => onMaterialChange(material)}
                style={{ '--material-color': config ? `var(--color-accent-${material})` : '' }}
              >
                <span className="material-swatch" aria-hidden="true" />
                <span className="material-name">{material.charAt(0).toUpperCase() + material.slice(1)}</span>
                {config && <span className="material-price">{config.price}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="config-section">
        <label className="config-label">STRAP</label>
        <div className="strap-options" role="radiogroup" aria-label="Strap type">
          {straps.map((strap) => (
            <button
              key={strap}
              className={`strap-option ${selectedWatch.strapType === strap ? 'active' : ''}`}
              role="radio"
              aria-checked={selectedWatch.strapType === strap}
              onClick={() => onStrapChange(strap)}
            >
              <span className="strap-name">{strap.charAt(0).toUpperCase() + strap.slice(1)}</span>
              <span className="strap-icon" aria-hidden="true" data-strap={strap} />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 5: Implement `ConfiguratorCanvas.tsx` — reactive 3D watch**

```tsx
// src/components/ConfiguratorCanvas.tsx
import { WatchHero } from '../three/WatchHero';
import { WebGLFallback } from './WebGLFallback';
import { useThree } from '../three/ThreeContext';

interface ConfiguratorCanvasProps {
  material: typeof watchCollection[0]['material'];
  strap: typeof watchCollection[0]['strapType'];
}

export function ConfiguratorCanvas({ material, strap }: ConfiguratorCanvasProps) {
  const { webglError } = useThree();

  return (
    <div className="configurator-canvas-wrapper" aria-hidden="true">
      {webglError ? (
        <WebGLFallback variant="watch" aria-label={`${material} watch with ${strap} strap`} />
      ) : (
        <WatchHero
          quality="high"
          materialKey={material}
          strapType={strap}
          aria-label={`${material} case with ${strap} strap`}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 6: Implement `ConfiguratorSummary.tsx` — live specs and price**

```tsx
// src/components/ConfiguratorSummary.tsx
import { watchCollection, WatchConfiguration } from '../data/watchConfig';

interface ConfiguratorSummaryProps {
  selectedWatch: WatchConfiguration;
}

export function ConfiguratorSummary({ selectedWatch }: ConfiguratorSummaryProps) {
  return (
    <aside className="configurator-summary" aria-label="Configuration summary">
      <div className="summary-panel">
        <h3 className="summary-title">YOUR CONFIGURATION</h3>
        <dl className="summary-list">
          <div className="summary-item">
            <dt>Model</dt>
            <dd>{selectedWatch.name}</dd>
          </div>
          <div className="summary-item">
            <dt>Case</dt>
            <dd>{selectedWatch.caseSize} {selectedWatch.material}</dd>
          </div>
          <div className="summary-item">
            <dt>Strap</dt>
            <dd>{selectedWatch.strapType}</dd>
          </div>
          <div className="summary-item">
            <dt>Dial</dt>
            <dd>{selectedWatch.complications.join(', ')}</dd>
          </div>
          <div className="summary-item">
            <dt>Water Resistance</dt>
            <dd>{selectedWatch.waterResistance}</dd>
          </div>
          <div className="summary-item">
            <dt>Movement</dt>
            <dd>{selectedWatch.movement}</dd>
          </div>
        </dl>
        <div className="summary-divider" />
        <div className="summary-total">
          <dt>TOTAL</dt>
          <dd className="summary-price">{selectedWatch.price}</dd>
        </div>
        <button className="btn btn--premium summary-cta">REQUEST APPOINTMENT</button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 7: Implement `Configurator.tsx` — main section orchestrating sub-components**

```tsx
// src/components/Configurator.tsx
import { useState, useRef, useEffect } from 'react';
import { watchCollection, WatchConfiguration } from '../data/watchConfig';
import { ConfiguratorCanvas } from './ConfiguratorCanvas';
import { ConfiguratorSidebar } from './ConfiguratorSidebar';
import { ConfiguratorSummary } from './ConfiguratorSummary';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionTokens } from '../lib/designTokens';

gsap.registerPlugin(ScrollTrigger);

export function Configurator() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedWatch, setSelectedWatch] = useState<WatchConfiguration>(watchCollection[0]);

  const handleMaterialChange = (material: WatchConfiguration['material']) => {
    const newWatch = watchCollection.find(w => w.material === material && w.strapType === selectedWatch.strapType) || watchCollection[0];
    setSelectedWatch(newWatch);
  };

  const handleStrapChange = (strap: WatchConfiguration['strapType']) => {
    const newWatch = watchCollection.find(w => w.material === selectedWatch.material && w.strapType === strap) || watchCollection[0];
    setSelectedWatch(newWatch);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.config-section', {
        y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: section, start: 'top 85%', once: true }
      });
      gsap.from('.configurator-canvas-wrapper', {
        y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 85%', once: true }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="configurator section-pad" id="configurator" ref={sectionRef} aria-labelledby="configurator-title">
      <div className="section-index reveal"><span>03 / CONFIGURATOR</span><span>COMMISSION YOUR TIMEPIECE</span></div>
      <header className="configurator-header reveal">
        <h2 id="configurator-title">YOUR<br /><em>EXPRESSION.</em></h2>
        <p>Select case material and strap to visualize your Kronos. Every combination is a valid reference.</p>
      </header>
      <div className="configurator-layout">
        <div className="configurator-main">
          <ConfiguratorCanvas material={selectedWatch.material} strap={selectedWatch.strapType} />
        </div>
        <div className="configurator-sidebar-wrapper">
          <ConfiguratorSidebar
            selectedWatch={selectedWatch}
            onMaterialChange={handleMaterialChange}
            onStrapChange={handleStrapChange}
          />
          <ConfiguratorSummary selectedWatch={selectedWatch} />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 8: Add configurator styles to `src/styles.css`**

- [ ] **Step 9: Update `src/App.tsx` to render Configurator section**

- [ ] **Step 10: Run tests**

```bash
cd /home/D/Kronos && npm test -- src/components/Configurator.test.tsx
# Expected: PASS
```

- [ ] **Step 11: Commit**

```bash
cd /home/D/Kronos && git add src/components/Configurator.tsx src/components/ConfiguratorCanvas.tsx src/components/ConfiguratorSidebar.tsx src/components/ConfiguratorSummary.tsx src/styles.css src/App.tsx src/components/Configurator.test.tsx
git commit -m "feat: implement real-time 3D watch configurator with material/strap selection"
```

---

### Task 6: Engineering Section — Exploded View & Technical Storytelling

**Files:**
- Create: `src/components/Engineering.tsx` — main engineering section
- Create: `src/components/ExplodedWatch.tsx` — interactive exploded 3D view
- Create: `src/components/EngineeringSystems.tsx` — technical systems grid
- Modify: `src/styles.css` — engineering styles
- Modify: `src/App.tsx` — import and render Engineering
- Test: `src/components/Engineering.test.tsx`

**Interfaces:**
- Consumes: `ThreeProvider`, `WatchHero` geometries (reused), `designTokens`, `motionTokens`
- Produces: Scroll-driven exploded view animation, technical systems grid (movement, case, dial, bracelet, crystal, water resistance), pinned canvas with morph progress

- [ ] **Step 1: Write failing tests**

```typescript
// src/components/Engineering.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Engineering } from './Engineering';
import { ThreeProvider } from '../three/ThreeContext';

describe('Engineering', () => {
  it('renders 6 technical systems', () => {
    render(
      <ThreeProvider quality="high">
        <Engineering />
      </ThreeProvider>
    );
    const systems = screen.getAllByRole('article');
    expect(systems).toHaveLength(6);
  });

  it('has exploded view canvas with scroll control', () => {
    render(
      <ThreeProvider quality="high">
        <Engineering />
      </ThreeProvider>
    );
    expect(screen.getByRole('img', { name: /exploded view/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/components/Engineering.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Implement `ExplodedWatch.tsx` — morph-driven exploded view**

Extend `WatchHero` morphProgress prop (0-1) to drive:
- 0.0-0.3: Assembled watch (idle rotation)
- 0.3-0.6: Exploded components separating
- 0.6-0.8: X-ray/transmission view
- 0.8-1.0: Reassembled

Use existing `explodedPositionsRef` and `originalPositionsRef` in `WatchHero`.

- [ ] **Step 4: Implement `EngineeringSystems.tsx` — 6 system cards**

```tsx
// src/components/EngineeringSystems.tsx
const systems = [
  { id: 'movement', title: 'MOVEMENT', detail: 'Cal. KR-321 Automatic', specs: ['4Hz / 28,800 vph', '47 jewels', '72h power reserve', 'Free-sprung balance', 'Silicon hairspring'] },
  { id: 'case', title: 'CASE CONSTRUCTION', detail: 'Integrated Architecture', specs: ['Monobloc middle case', 'Screw-down crown', 'Sapphire exhibition back', '100m water resistance', 'Grade 5 titanium / 904L steel'] },
  { id: 'dial', title: 'DIAL MANUFACTURE', detail: 'Multi-Layer Architecture', specs: ['Base plate + galvanic finish', 'Applied indices with lume', 'Date window at 3h', 'Cyclops magnification 2.5x', 'Anti-reflective coating'] },
  { id: 'bracelet', title: 'BRACELET ENGINEERING', detail: 'Integrated Link System', specs: ['Solid machined links', 'Quick-release micro-adjust', 'Tapered 22→18mm', 'Ceramic inserts (steel)', 'DLC coating option'] },
  { id: 'crystal', title: 'CRYSTAL TECHNOLOGY', detail: 'Box Sapphire with Cyclops', specs: ['Double-domed sapphire', 'Internal AR coating 2 sides', 'Integrated cyclops lens', 'Vickers hardness 2200', 'Impact tested to ISO 1413'] },
  { id: 'water', title: 'WATER RESISTANCE', detail: '100m / 10 ATM Certified', specs: ['Triple gasket crown system', 'Helium escape valve (opt.)', 'Pressure tested 125%', 'ISO 6425 compliant', 'Annual service recommended'] },
];

export function EngineeringSystems() {
  return (
    <div className="engineering-systems" role="list" aria-label="Technical systems">
      {systems.map((system, index) => (
        <article key={system.id} className="system-card" role="listitem">
          <div className="system-header">
            <span className="system-index">{String(index + 1).padStart(2, '0')}</span>
            <h3 className="system-title">{system.title}</h3>
          </div>
          <p className="system-detail">{system.detail}</p>
          <ul className="system-specs">
            {system.specs.map((spec, i) => (
              <li key={i}><span className="spec-bullet">•</span>{spec}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Implement `Engineering.tsx` — main section**

```tsx
// src/components/Engineering.tsx
import { useRef, useEffect } from 'react';
import { ExplodedWatch } from './ExplodedWatch';
import { EngineeringSystems } from './EngineeringSystems';
import { WebGLFallback } from './WebGLFallback';
import { useThree } from '../three/ThreeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function Engineering() {
  const sectionRef = useRef<HTMLElement>(null);
  const { webglError } = useThree();
  const morphProgressRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Scroll-driven morph progress
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          morphProgressRef.current = self.progress;
        },
      });

      // Entrance animations
      gsap.from('.section-index', { y: 30, opacity: 0, duration: 0.8, scrollTrigger: { trigger: section, start: 'top 85%', once: true } });
      gsap.from('.engineering-header', { y: 40, opacity: 0, duration: 0.9, delay: 0.1, scrollTrigger: { trigger: section, start: 'top 85%', once: true } });
      gsap.from('.system-card', { y: 30, opacity: 0, duration: 0.7, stagger: 0.06, scrollTrigger: { trigger: section, start: 'top 80%', once: true } });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="engineering section-pad" id="engineering" ref={sectionRef} aria-labelledby="engineering-title">
      <div className="section-index reveal"><span>04 / ENGINEERING</span><span>ARCHITECTURE OF PRECISION</span></div>
      <header className="engineering-header reveal">
        <h2 id="engineering-title">THE<br /><em>ANATOMY</em> OF TIME.</h2>
        <p>Every component engineered to micron tolerances. Scroll to explore the anatomy.</p>
      </header>
      <div className="engineering-layout">
        <div className="engineering-canvas pinned">
          {webglError ? (
            <WebGLFallback variant="watch" aria-label="Exploded view of Kronos timepiece" />
          ) : (
            <ExplodedWatch morphProgress={morphProgressRef.current} />
          )}
          <div className="morph-indicator">
            <span>ASSEMBLED</span>
            <div className="morph-bar"><div className="morph-progress" style={{ width: `${morphProgressRef.current * 100}%` }} /></div>
            <span>EXPLODED</span>
          </div>
        </div>
        <EngineeringSystems />
      </div>
      <div className="engineering-legend">
        <span>SCROLL TO DISASSEMBLE</span>
        <span>DRAG TO ROTATE</span>
        <span>HOVER FOR DETAILS</span>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Add engineering styles to `src/styles.css`**

- [ ] **Step 7: Update `src/App.tsx` to render Engineering section**

- [ ] **Step 8: Run tests**

```bash
cd /home/D/Kronos && npm test -- src/components/Engineering.test.tsx
# Expected: PASS
```

- [ ] **Step 9: Commit**

```bash
cd /home/D/Kronos && git add src/components/Engineering.tsx src/components/ExplodedWatch.tsx src/components/EngineeringSystems.tsx src/styles.css src/App.tsx src/components/Engineering.test.tsx
git commit -m "feat: implement engineering section with scroll-driven exploded view and technical systems"
```

---

### Task 7: Craftsmanship Section — Macro 3D Details

**Files:**
- Create: `src/components/Craftsmanship.tsx` — main section
- Create: `src/components/CraftDetail.tsx` — individual macro detail view
- Create: `src/components/CraftStep.tsx` — process step card
- Modify: `src/styles.css` — craftsmanship styles
- Modify: `src/App.tsx` — import and render
- Test: `src/components/Craftsmanship.test.tsx`

**Interfaces:**
- Consumes: `ThreeProvider`, `WatchHero` geometries (reused for macro views), `designTokens`
- Produces: 6 macro detail views (case finishing, dial making, hand crafting, movement assembly, bracelet machining, QC), each with 3D close-up and process description

- [ ] **Step 1-9: Similar pattern — implement, test, commit**

---

### Task 8: Lifestyle Section — Editorial Photography & Storytelling

**Files:**
- Create: `src/components/Lifestyle.tsx` — main section
- Create: `src/components/LifestyleHero.tsx` — full-bleed hero image
- Create: `src/components/LifestyleGallery.tsx` — image grid with captions
- Create: `src/components/LifestyleQuote.tsx` — editorial quote block
- Modify: `src/data/lifestyleAssets.ts` — asset manifest
- Modify: `src/styles.css` — lifestyle styles
- Modify: `src/App.tsx` — import and render
- Test: `src/components/Lifestyle.test.tsx`

**Interfaces:**
- Consumes: Self-hosted images from `public/images/lifestyle/`, `designTokens`
- Produces: Editorial photography section with parallax hero, 4-image gallery, pull quote, CTA

- [ ] **Step 1-9: Similar pattern**

---

### Task 9: Asset Manifest & Cloudflare R2 / Supabase Storage Integration

**Files:**
- Create: `src/lib/assetManifest.ts` — asset registry with metadata
- Create: `src/lib/storageClient.ts` — R2/Supabase upload client (Node script)
- Create: `scripts/upload-assets.ts` — asset upload script
- Create: `public/asset-manifest.json` — generated manifest
- Modify: `package.json` — add upload script
- Test: `src/lib/assetManifest.test.ts`

**Interfaces:**
- Consumes: `ASSETS.md` verified assets, environment variables for credentials
- Produces: Typed asset manifest with URLs, dimensions, licenses; upload script for CI/CD

- [ ] **Step 1: Write failing tests**

```typescript
// src/lib/assetManifest.test.ts
import { describe, it, expect } from 'vitest';
import { assetManifest, getAssetUrl, AssetManifest } from './assetManifest';

describe('Asset Manifest', () => {
  it('contains all verified assets from ASSETS.md', () => {
    const requiredAssets = [
      'hdri/studio_small_07_2k.hdr',
      'images/editorial/editorial-band.webp',
      'images/lifestyle/lifestyle-hero.webp',
      'images/lifestyle/lifestyle-1.webp',
      'images/lifestyle/lifestyle-2.webp',
      'images/lifestyle/lifestyle-3.webp',
      'images/lifestyle/lifestyle-4.webp',
    ];
    requiredAssets.forEach(path => {
      expect(assetManifest.assets[path]).toBeDefined();
    });
  });

  it('each asset has required metadata', () => {
    Object.values(assetManifest.assets).forEach(asset => {
      expect(asset.id).toBeDefined();
      expect(asset.url).toMatch(/^https?:\/\//);
      expect(asset.license).toMatch(/CC0|Unsplash|Pexels/);
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.format).toBeDefined();
    });
  });

  it('getAssetUrl returns correct CDN URL', () => {
    const url = getAssetUrl('hdri/studio_small_07_2k.hdr');
    expect(url).toContain('cdn.example.com'); // or R2/Supabase URL
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /home/D/Kronos && npm test -- src/lib/assetManifest.test.ts
# Expected: FAIL
```

- [ ] **Step 3: Implement `assetManifest.ts` with typed registry**

```typescript
// src/lib/assetManifest.ts
export interface AssetMetadata {
  id: string;
  description: string;
  sourceUrl: string;
  license: 'CC0' | 'Unsplash' | 'Pexels' | 'Custom';
  licenseUrl: string;
  width: number;
  height: number;
  format: string;
  sizeBytes: number;
  localPath: string; // public/...
  cdnUrl: string;    // R2/Supabase public URL
  intendedUsage: string[];
  dateVerified: string; // YYYY-MM-DD
}

export const assetManifest: { version: string; assets: Record<string, AssetMetadata> } = {
  version: '1.0.0',
  assets: {
    'hdri/studio_small_07_2k.hdr': {
      id: 'studio-hdri-2k',
      description: 'Studio lighting environment with soft boxes for chrome reflections',
      sourceUrl: 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_07_2k.hdr',
      license: 'CC0',
      licenseUrl: 'https://polyhaven.com/license',
      width: 2048,
      height: 1024,
      format: 'hdr',
      sizeBytes: 6200000,
      localPath: '/hdri/studio_small_07_2k.hdr',
      cdnUrl: '', // Populated after upload
      intendedUsage: ['hero', 'collection', 'configurator', 'engineering', 'craftsmanship'],
      dateVerified: '2026-11-29',
    },
    'images/editorial/editorial-band.webp': {
      id: 'editorial-band',
      description: 'Dark moody studio with metallic surfaces for editorial section',
      sourceUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1920&q=80&fm=webp',
      license: 'Unsplash',
      licenseUrl: 'https://unsplash.com/license',
      width: 1920,
      height: 1395,
      format: 'webp',
      sizeBytes: 37400,
      localPath: '/images/editorial/editorial-band.webp',
      cdnUrl: '',
      intendedUsage: ['lifestyle', 'editorial'],
      dateVerified: '2026-11-29',
    },
    // ... all lifestyle assets
  },
};

export function getAssetUrl(assetKey: string): string {
  const asset = assetManifest.assets[assetKey];
  if (!asset) return '';
  return asset.cdnUrl || asset.localPath;
}

export function getAssetMetadata(assetKey: string): AssetMetadata | null {
  return assetManifest.assets[assetKey] || null;
}
```

- [ ] **Step 4: Create `scripts/upload-assets.ts` for R2/Supabase upload**

```typescript
// scripts/upload-assets.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { readFileSync } from 'fs';
import { assetManifest } from '../src/lib/assetManifest';
import dotenv from 'dotenv';

dotenv.config();

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET = process.env.R2_BUCKET || 'kronos-assets';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || `https://${R2_BUCKET}.${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID!,
    secretAccessKey: R2_SECRET_ACCESS_KEY!,
  },
});

async function uploadAssets() {
  console.log('Uploading assets to Cloudflare R2...');
  
  for (const [key, asset] of Object.entries(assetManifest.assets)) {
    const filePath = `public${asset.localPath}`;
    const fileBuffer = readFileSync(filePath);
    
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: fileBuffer,
      ContentType: getContentType(asset.format),
      CacheControl: 'public, max-age=31536000, immutable',
    });
    
    await s3.send(command);
    console.log(`✅ Uploaded: ${key} → ${R2_PUBLIC_URL}/${key}`);
    
    // Update manifest with CDN URL
    asset.cdnUrl = `${R2_PUBLIC_URL}/${key}`;
  }
  
  // Write updated manifest
  const manifestJson = JSON.stringify(assetManifest, null, 2);
  await Bun.write('public/asset-manifest.json', manifestJson);
  console.log('✅ Manifest written to public/asset-manifest.json');
}

function getContentType(format: string): string {
  const types: Record<string, string> = {
    hdr: 'application/octet-stream',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    glb: 'model/gltf-binary',
    gltf: 'model/gltf+json',
  };
  return types[format] || 'application/octet-stream';
}

uploadAssets().catch(console.error);
```

- [ ] **Step 5: Add upload script to `package.json`**

```json
{
  "scripts": {
    "upload-assets": "tsx scripts/upload-assets.ts",
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 0.0.0.0"
  }
}
```

- [ ] **Step 6: Run tests**

```bash
cd /home/D/Kronos && npm test -- src/lib/assetManifest.test.ts
# Expected: PASS
```

- [ ] **Step 7: Commit**

```bash
cd /home/D/Kronos && git add src/lib/assetManifest.ts src/lib/storageClient.ts scripts/upload-assets.ts public/asset-manifest.json package.json src/lib/assetManifest.test.ts
git commit -m "feat: implement asset manifest and Cloudflare R2 upload pipeline"
```

---

### Task 10: Navigation, Footer & Global UI Polish

**Files:**
- Modify: `src/components/Header.tsx` — enhance with scroll state, active section indicator
- Modify: `src/components/Footer.tsx` — newsletter, legal, social links
- Modify: `src/App.tsx` — ensure all sections rendered in correct order
- Modify: `src/styles.css` — global polish, scroll behavior, focus states
- Test: `src/components/Header.test.tsx`, `src/components/Footer.test.tsx`

**Interfaces:**
- Consumes: `designTokens`, section IDs for scroll spy
- Produces: Fixed header with scroll transparency, active section highlight, mobile drawer, footer with newsletter form

---

### Task 11: Performance Optimization & Bundle Analysis

**Files:**
- Modify: `vite.config.ts` — optimize chunk splitting, add compression
- Create: `scripts/bundle-analysis.ts` — analyze bundle sizes
- Modify: `src/three/ThreeContext.tsx` — lazy-load HDRI, defer non-critical 3D
- Modify: `src/main.tsx` — code-split sections with React.lazy/Suspense
- Test: Build verification

---

### Task 12: Accessibility Audit & WCAG 2.1 AA Compliance

**Files:**
- Create: `src/lib/a11y.ts` — utilities for focus management, announcements
- Modify: All components — ensure ARIA labels, roles, keyboard navigation
- Modify: `src/styles.css` — focus-visible, contrast ratios, reduced motion
- Test: `src/lib/a11y.test.ts`, axe-core integration in Playwright

---

### Task 13: Responsive Testing & Low-End Device Optimization

**Files:**
- Create: `scripts/responsive-test.ts` — Playwright multi-viewport tests
- Modify: `ThreeContext` — enhance adaptive quality for Narzo N53
- Modify: `WatchHero` — reduce geometry complexity on low tier
- Modify: `styles.css` — mobile-first breakpoint adjustments
- Test: Playwright tests at 360px, 390px, 768px, 1024px, 1440px, 1920px

---

### Task 14: Black-Screen Investigation & Fix

**Files:**
- Modify: `src/three/ThreeContext.tsx` — enhanced context loss handling
- Modify: `src/three/WatchHero.tsx` — error boundaries per canvas
- Modify: `src/main.tsx` — global error boundary with recovery UI
- Create: `src/components/ErrorRecovery.tsx` — user-facing recovery
- Test: Simulate context loss, verify recovery

---

### Task 15: Build Verification, Lighthouse Audit & Deployment

**Files:**
- Modify: `package.json` — ensure build scripts correct
- Create: `.github/workflows/deploy.yml` — Render deployment (if needed)
- Test: Full build, Lighthouse CI, Render deployment verification

---

### Task 16: Final Engineering Report & Documentation

**Files:**
- Create: `ENGINEERING_REPORT.md` — comprehensive report per Chapter 16
- Modify: `README.md` — update with new architecture
- Create: `CHANGELOG.md` — document all changes

---

## Execution Summary

**Total Tasks:** 16  
**Estimated Implementation Time:** 40-60 hours  
**Recommended Execution:** **Subagent-driven** — Tasks have clear interfaces and dependencies; independent review per task catches integration issues early. The ThreeContext enhancement (Task 2) must complete before 3D-heavy tasks (3-8). Asset manifest (Task 9) can run in parallel after Task 1.

**Critical Path:** Task 1 → Task 2 → Tasks 3-8 (parallelizable in groups) → Task 9 → Tasks 10-14 → Task 15 → Task 16

**First Review Gate:** After Task 2 (ThreeContext) — validates foundation for all 3D work.
**Second Review Gate:** After Tasks 3-8 (all sections) — validates complete experience.
**Final Review Gate:** After Task 15 — production readiness.