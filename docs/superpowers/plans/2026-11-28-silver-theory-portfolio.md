# SILVER THEORY Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evolve the Kronos portfolio into a distinctive digital art experience with sophisticated liquid-chrome sculpture, immersive scroll choreography, and cohesive visual identity.

**Architecture:** Phased approach upgrading the Three.js hero sculpture with advanced material/shader work, replacing CSS-only project art with Three.js-powered mini-scenes, adding scroll-linked section transitions via GSAP, and implementing project detail views. Each phase produces a working, testable improvement.

**Tech Stack:** React 19 + TypeScript + Vite, Three.js (r181), GSAP 3.14 + ScrollTrigger, Space Grotesk + DM Mono fonts

**Spec:** Creative brief in conversation context (SILVER THEORY direction)

## Global Constraints

- Work exclusively on branch `feat/silver-theory-portfolio`; never modify `main`
- Preserve React + TypeScript + Vite architecture unless concrete technical reason requires change
- Keep dependencies justified; avoid unnecessary libraries and oversized assets
- Handle WebGL failures gracefully with non-WebGL fallback
- Optimize rendering and asset loading; keep accessibility and reduced-motion behaviour intact
- Test desktop and mobile layouts; do not sacrifice mobile usability for desktop spectacle
- Commit meaningful completed milestones; verify builds before considering work complete
- No placeholder implementations disguised as finished work

## Review Focus

1. **WebGL context loss / device fallbacks** — On GPU reset or mobile Safari memory pressure, the scene must recover or show the CSS fallback without crashing
2. **Reduced-motion preference** — All scroll-linked and time-based animations must respect `prefers-reduced-motion: reduce` with meaningful static states
3. **Mobile 3D performance** — Frame rate must stay ≥ 30fps on 5-year-old phones; pixel ratio capped, geometry simplified, shader complexity reduced
4. **ScrollTrigger cleanup** — All GSAP contexts must be reverted on unmount; no memory leaks or stale triggers across route changes
5. **Font loading / layout shift** — Web fonts must not cause CLS; `font-display: swap` with fallback sizing already in place

---

### Task 1: Advanced Liquid Chrome Hero Sculpture

**Files:**
- Create: `src/three/ChromeSculpture.tsx`
- Create: `src/three/shaders/chromeMaterial.ts`
- Create: `src/three/shaders/environmentMap.ts`
- Modify: `src/App.tsx:72-209` (replace ChromeScene with new ChromeSculpture)
- Modify: `src/styles.css:16-28` (adjust hero-sculpture positioning for new sculpture)

**Interfaces:**
- Consumes: None (self-contained Three.js scene)
- Produces: `<ChromeSculpture />` component with same mount interface as old `ChromeScene`

- [ ] **Step 1: Write failing visual regression test placeholder**

```typescript
// Test: ChromeSculpture renders without error and disposes cleanly
import { render, screen } from '@testing-library/react';
import { ChromeSculpture } from './ChromeSculpture';

test('ChromeSculpture mounts and unmounts without error', () => {
  const { unmount } = render(<ChromeSculpture />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  unmount(); // Should not throw
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=ChromeSculpture`
Expected: FAIL - component not found

- [ ] **Step 3: Implement advanced chrome sculpture in `src/three/ChromeSculpture.tsx`**

Approach: Replace simple displaced sphere with multi-layered liquid metal form:
- Custom shader material with Fresnel-based iridescence, anisotropic highlights, and procedural surface flow
- Procedural geometry using signed distance fields (SDF) or noise-displaced icosphere with higher subdivision
- Custom environment map: procedural studio lighting with key/fill/rim lights, HDR color grading
- Organic movement: vertex shader displacement with time-varying curl noise, not just sine waves
- Pointer interaction: subtle magnetism/pull toward cursor, not just rotation
- Entrance animation: scale/fade/form-resolution sequence on mount

```typescript
// Key signatures to implement:
interface ChromeSculptureProps {
  className?: string;
  'aria-label'?: string;
}

export function ChromeSculpture({ className, 'aria-label': ariaLabel }: ChromeSculptureProps): JSX.Element;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --testPathPattern=ChromeSculpture`
Expected: PASS

- [ ] **Step 5: Build and visually verify**

Run: `npm run build && npm run preview`
Check: Hero sculpture renders, animates organically, responds to pointer, entrance sequence plays

- [ ] **Step 6: Commit**

```bash
git add src/three/ src/App.tsx src/styles.css
git commit -m "feat: advanced liquid chrome hero sculpture with custom shader and environment"
```

---

### Task 2: Immersive Entrance Sequence & Scroll Choreography

**Files:**
- Modify: `src/App.tsx:256-279` (replace intro timeline with richer sequence)
- Create: `src/animations/entranceSequence.ts`
- Create: `src/animations/scrollChoreography.ts`

**Interfaces:**
- Consumes: `ChromeSculpture` ref, section elements
- Produces: GSAP context with entrance timeline + scroll-linked transformations

- [ ] **Step 1: Write failing test for entrance sequence**

```typescript
test('entranceSequence returns a GSAP timeline', () => {
  const mockRefs = { sculpture: { current: {} }, title: { current: {} } };
  const tl = entranceSequence(mockRefs as any);
  expect(tl).toBeInstanceOf(gsap.core.Timeline);
  tl.kill();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=entranceSequence`
Expected: FAIL

- [ ] **Step 3: Implement entrance sequence in `src/animations/entranceSequence.ts`**

Sequence phases (2.5s total):
1. **0.0-0.4s**: Viewport fade-in, hero grid lines draw in
2. **0.2-0.8s**: Sculpture resolves from formless noise → coherent chrome (material opacity + geometry resolution)
3. **0.4-1.2s**: Kicker lines slide up with stagger, title lines reveal per-word with elastic ease
4. **0.8-1.6s**: Hero bottom content fades up, side note writes out
5. **1.2-2.0s**: Sculpture idle animation settles into ambient flow

```typescript
export function entranceSequence(refs: {
  sculpture: React.RefObject<HTMLElement>;
  title: React.RefObject<HTMLElement>;
  kicker: React.RefObject<HTMLElement>;
  bottom: React.RefObject<HTMLElement>;
  sideNote: React.RefObject<HTMLElement>;
}): gsap.core.Timeline;
```

- [ ] **Step 4: Implement scroll choreography in `src/animations/scrollChoreography.ts`**

Scroll-linked behaviors:
- Sculpture: parallax translation (y, x), scale, slow rotation — scrubbed
- Title: opacity fade + y-translate — scrubbed
- Section transitions: each section has "enter" and "exit" scroll triggers that morph sculpture material/geometry
- Interlude: sculpture dissolves → reforms as new form for next section
- Work section: project cards stagger in with 3D depth

```typescript
export function setupScrollChoreography(ctx: gsap.Context, refs: {
  sculpture: React.RefObject<HTMLElement>;
  sections: React.RefObject<HTMLElement>[];
}): void;
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- --testPathPattern="entranceSequence|scrollChoreography"`
Expected: PASS

- [ ] **Step 6: Build and visually verify**

Run: `npm run build && npm run preview`
Check: Entrance plays on load, scroll transforms sculpture smoothly, section transitions feel intentional

- [ ] **Step 7: Commit**

```bash
git add src/animations/ src/App.tsx
git commit -m "feat: immersive entrance sequence and scroll-linked choreography"
```

---

### Task 3: Three.js-Powered Project Mini-Scenes

**Files:**
- Create: `src/three/ProjectMiniScene.tsx`
- Create: `src/three/miniScenes/formStudy.ts`
- Create: `src/three/miniScenes/chromaticMatter.ts`
- Create: `src/three/miniScenes/afterimage.ts`
- Modify: `src/App.tsx:235-254` (replace ProjectCard CSS art with ProjectMiniScene)
- Modify: `src/styles.css:39-55` (adjust project-card layout for canvas)

**Interfaces:**
- Consumes: Project data (number, className)
- Produces: `<ProjectMiniScene className="art-form" />` component rendering a unique Three.js scene per project

- [ ] **Step 1: Write failing test**

```typescript
test('ProjectMiniScene renders unique scene per className', () => {
  const { rerender } = render(<ProjectMiniScene className="art-form" />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  rerender(<ProjectMiniScene className="art-spectrum" />);
  expect(screen.getByRole('img')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=ProjectMiniScene`
Expected: FAIL

- [ ] **Step 3: Implement ProjectMiniScene in `src/three/ProjectMiniScene.tsx`**

Lightweight Three.js scene per project card:
- Shared renderer/camera pool (one per visible card via IntersectionObserver)
- Each className maps to a distinct procedural form:
  - `art-form`: Tension geometry — twisted torus knot with edge highlights
  - `art-spectrum`: Spectral prism — dispersing light through glass-like form
  - `art-after`: Afterimage ribbon — motion trail frozen in metal
- Shared iridescent material system from Task 1
- Hover: subtle time-scale acceleration + camera dolly
- Reduced-motion: static hero frame, no animation loop

```typescript
interface ProjectMiniSceneProps {
  className: 'art-form' | 'art-spectrum' | 'art-after';
  'aria-label': string;
}

export function ProjectMiniScene({ className, 'aria-label': ariaLabel }: ProjectMiniSceneProps): JSX.Element;
```

- [ ] **Step 4: Implement three mini-scene definitions**

Each exports a `createMiniScene(renderer, className)` returning `{ scene, camera, animate, dispose }`

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- --testPathPattern=ProjectMiniScene`
Expected: PASS

- [ ] **Step 6: Build and visually verify**

Run: `npm run build && npm run preview`
Check: Three distinct mini-scenes render in project grid, hover responds, mobile performs

- [ ] **Step 7: Commit**

```bash
git add src/three/ProjectMiniScene.tsx src/three/miniScenes/ src/App.tsx src/styles.css
git commit -m "feat: Three.js-powered project mini-scenes replacing CSS art"
```

---

### Task 4: Interlude as 3D Transition Moment

**Files:**
- Create: `src/three/InterludeScene.tsx`
- Modify: `src/App.tsx:317-321` (replace CSS interlude with InterludeScene)
- Modify: `src/styles.css:56-58` (adjust interlude layout)

**Interfaces:**
- Consumes: ScrollTrigger progress from preceding section
- Produces: Full-viewport Three.js scene that morphs based on scroll

- [ ] **Step 1: Write failing test**

```typescript
test('InterludeScene mounts and responds to scroll progress', () => {
  const { unmount } = render(<InterludeScene progress={0.5} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  unmount();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=InterludeScene`
Expected: FAIL

- [ ] **Step 3: Implement InterludeScene in `src/three/InterludeScene.tsx`**

A cinematic transition moment between Work and Capabilities:
- Full-screen WebGL canvas, fixed position
- Morphing form: liquid chrome → dispersing particles → reassembling as new sculpture
- Driven by ScrollTrigger progress (0-1 across interlude viewport)
- Content overlay (text) remains in React, blended via CSS
- Reduced-motion: static midpoint frame

```typescript
interface InterludeSceneProps {
  progress: number; // 0-1 from ScrollTrigger
}

export function InterludeScene({ progress }: InterludeSceneProps): JSX.Element;
```

- [ ] **Step 4: Integrate with scroll choreography**

In `scrollChoreography.ts`, drive `progress` prop from ScrollTrigger scrub

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- --testPathPattern=InterludeScene`
Expected: PASS

- [ ] **Step 6: Build and visually verify**

Run: `npm run build && npm run preview`
Check: Interlude morphs smoothly on scroll, text remains readable, mobile performs

- [ ] **Step 7: Commit**

```bash
git add src/three/InterludeScene.tsx src/App.tsx src/styles.css src/animations/scrollChoreography.ts
git commit -m "feat: interlude as 3D scroll-driven transition moment"
```

---

### Task 5: Contact Section Interactive 3D Orbit

**Files:**
- Create: `src/three/ContactOrbit.tsx`
- Modify: `src/App.tsx:333-337` (replace CSS orbit with ContactOrbit)
- Modify: `src/styles.css:61-63` (adjust contact layout)

**Interfaces:**
- Consumes: Pointer position, reduced-motion preference
- Produces: Interactive 3D orbit with core + satellites responding to cursor

- [ ] **Step 1: Write failing test**

```typescript
test('ContactOrbit renders and responds to pointer', () => {
  render(<ContactOrbit />);
  fireEvent.mouseMove(screen.getByRole('img'), { clientX: 100, clientY: 100 });
  expect(screen.getByRole('img')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=ContactOrbit`
Expected: FAIL

- [ ] **Step 3: Implement ContactOrbit in `src/three/ContactOrbit.tsx`**

Replace CSS-only orbit with true 3D:
- Central core: liquid chrome sphere (shared material)
- Orbital rings: 2-3 thin torus geometries with iridescent edges
- Satellites: small chrome forms orbiting on different axes
- Pointer: orbits subtly tilt toward cursor; core has magnetic pull
- Click/tap: brief pulse animation on core
- Reduced-motion: static composition, no orbit animation

```typescript
export function ContactOrbit(): JSX.Element;
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --testPathPattern=ContactOrbit`
Expected: PASS

- [ ] **Step 5: Build and visually verify**

Run: `npm run build && npm run preview`
Check: Orbit responds to pointer, click pulses, mobile touch works, reduced-motion respected

- [ ] **Step 6: Commit**

```bash
git add src/three/ContactOrbit.tsx src/App.tsx src/styles.css
git commit -m "feat: interactive 3D contact orbit replacing CSS version"
```

---

### Task 6: Project Detail Views & Case Study Structure

**Files:**
- Create: `src/pages/ProjectDetail.tsx`
- Create: `src/components/ProjectDetailContent.tsx`
- Create: `src/data/projects.ts` (real project data structure)
- Modify: `src/App.tsx` (add routing for detail views)
- Modify: `src/styles.css` (detail view styles)
- Modify: `vite.config.ts` (configure SPA routing if needed)

**Interfaces:**
- Consumes: Project slug from URL
- Produces: Full-page project case study with hero, process, outcomes

- [ ] **Step 1: Define real project data structure in `src/data/projects.ts`**

```typescript
export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  thumbnail: string; // or procedural generator key
  hero: { type: 'chrome' | 'spectrum' | 'afterimage'; config: any };
  description: string;
  process: Array<{ title: string; body: string; visuals: string[] }>;
  outcomes: string[];
  tags: string[];
}
```

- [ ] **Step 2: Implement ProjectDetail page with Three.js hero**

- Unique hero sculpture per project (extends ChromeSculpture system)
- Editorial layout: process timeline, outcome metrics, reflection
- Back navigation with animated transition
- SEO meta tags per project

- [ ] **Step 3: Wire up navigation from ProjectCard**

Click → navigate to `/work/[slug]` with GSAP page transition

- [ ] **Step 4: Build and verify**

Run: `npm run build && npm run preview`
Check: Project cards link to detail views, detail views render correctly, transitions smooth

- [ ] **Step 5: Commit**

```bash
git add src/pages/ src/components/ProjectDetailContent.tsx src/data/projects.ts src/App.tsx src/styles.css
git commit -m "feat: project detail views with case study structure"
```

---

### Task 7: Mobile Optimization & Accessibility Polish

**Files:**
- Modify: `src/three/ChromeSculpture.tsx` (mobile quality presets)
- Modify: `src/three/ProjectMiniScene.tsx` (IntersectionObserver render pooling)
- Modify: `src/three/InterludeScene.tsx` (mobile fallback)
- Modify: `src/three/ContactOrbit.tsx` (touch interaction)
- Modify: `src/styles.css` (mobile typography, layout, touch targets)
- Create: `src/hooks/useReducedMotion.ts`
- Create: `src/hooks/useWebGL.ts`

**Interfaces:**
- Consumes: Device capabilities, user preferences
- Produces: Optimized render settings, fallback strategies

- [ ] **Step 1: Implement quality presets**

```typescript
// In ChromeSculpture.tsx
const QUALITY_PRESETS = {
  desktop: { pixelRatio: 1.8, subdivisions: 112, shaderComplexity: 'high' },
  tablet: { pixelRatio: 1.5, subdivisions: 84, shaderComplexity: 'medium' },
  mobile: { pixelRatio: 1.2, subdivisions: 56, shaderComplexity: 'low' }
};
```

- [ ] **Step 2: Implement render pooling for ProjectMiniScene**

Only animate/render cards intersecting viewport + 100px margin

- [ ] **Step 3: Touch interaction parity**

- Pointer events → touch events for orbit, mini-scenes
- Swipe to rotate sculpture on mobile hero

- [ ] **Step 4: Reduced-motion refinements**

- All time-based animations pause
- Scroll scrub still works but with `scrub: true` (no easing delay)
- Static hero frames for each section

- [ ] **Step 5: Build and test on mobile viewport**

Run: `npm run build && npm run preview`
Test: Chrome DevTools device toolbar (iPhone 14, Pixel 7), check fps, layout, touch

- [ ] **Step 6: Commit**

```bash
git add src/three/ src/hooks/ src/styles.css
git commit -m "feat: mobile optimization and accessibility polish"
```

---

### Task 8: Final Integration Review & Build Verification

**Files:**
- All modified files
- `package.json` (verify dependencies)

**Interfaces:** N/A — integration task

- [ ] **Step 1: Full production build**

Run: `npm run build`
Expected: Clean build, no TypeScript errors, chunk size reasonable

- [ ] **Step 2: Preview and comprehensive visual review**

Run: `npm run preview`
Check:
- Hero entrance sequence plays correctly
- Sculpture material looks like liquid chrome (not plastic)
- Scroll choreography feels intentional, not mechanical
- Project mini-scenes are distinct and compelling
- Interlude morphs smoothly
- Contact orbit responds to pointer/touch
- Project detail views work end-to-end
- Mobile: layout, performance, touch
- Reduced-motion: all animations respect preference
- WebGL fallback: disable WebGL, verify CSS fallbacks render

- [ ] **Step 3: Accessibility audit**

- Tab navigation works throughout
- ARIA labels present on all canvas elements
- Color contrast meets WCAG AA
- Focus indicators visible
- Screen reader announces section changes

- [ ] **Step 4: Performance audit**

- Lighthouse: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90
- Bundle size: JS < 300KB gzipped (currently 247KB — maintain)
- First Contentful Paint < 1.5s
- No layout shifts (CLS < 0.1)

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: SILVER THEORY portfolio complete — hero, scroll, projects, interlude, contact, details"
```

---

## Execution Recommendation

**Plan complete and saved to `docs/superpowers/plans/2026-11-28-silver-theory-portfolio.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

**For this plan I recommend Native, because the tasks are highly sequential (each builds on the previous Three.js/GSAP foundation), interfaces are tightly coupled, and a single implementer maintaining mental model of the shader/material system across all tasks will produce more cohesive results.** Does the plan capture what you want, and which approach should we use?