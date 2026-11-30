# KRONOS SmartWatch Webpage — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the existing KRONOS jewelry portfolio into a cinematic luxury SmartWatch product page with scroll-driven 3D hero, interactive timepiece explorer, exploded engineering view, craft narrative, lifestyle editorial, live configurator, and reserve CTA — all with procedural 3D (no external models), self-hosted assets, and 6k-budget motion quality.

**Architecture:** Strategic refactor preserving Three.js/GSAP infrastructure. Replace KronosCrown with parametric WatchHero (case, crown, strap, dial, hands). New section components for product narrative. New PBR shader suite for watch materials (titanium, steel, gold, ceramic, sapphire, lume). GSAP ScrollTrigger choreography for all scroll-driven sequences. Obsidian + Champagne color system.

**Tech Stack:** React 19 + TypeScript + Vite + Three.js r181 + GSAP 3.14 + ScrollTrigger. Fonts: Fraunces (display), Inter Tight (body), Geist Mono (mono). No external 3D models — fully procedural.

**Spec:** `docs/superpowers/specs/2026-11-30-kronos-smartwatch-webpage-design.md`

---

## Global Constraints

- **Color system**: Exact CSS variables from spec (obsidian ramp + champagne gold accent)
- **Fonts**: Fraunces / Cormorant Garamond (display), Inter Tight / Geist (body), Geist Mono (mono)
- **Asset policy**: Every asset downloaded → inspected → verified → licensed → self-hosted → logged in ASSETS.md
- **Performance**: 60fps desktop / 30fps mobile; Lighthouse Perf ≥ 90, A11y ≥ 95
- **Reduced motion**: Full static fallback for all 3D/animations via `prefers-reduced-motion`
- **Responsive**: 390 / 768 / 1440 breakpoints; touch-aware interactions
- **No external 3D models**: All geometry procedural (parametric case, crown, strap links, dial, hands)
- **Self-contained**: Zero CDN dependencies for production assets

---

## Review Focus

| Input / Condition | Expected Behavior | Test Location |
|-------------------|-------------------|---------------|
| `prefers-reduced-motion: reduce` | All 3D static, no scroll scrub, instant reveals, no parallax | Task 3 (Hero), Task 5 (Timepiece), Task 7 (Engineering) |
| Mobile viewport (390px) | Hero canvas ≤ 480px, touch drag rotates watch, no hover states | Task 3, Task 5 |
| No WebGL / WebGL error | Fallback radial gradient renders, aria-label present | Task 3 (WatchHero fallback) |
| Scroll at 100vh/sec | No frame drops, ScrollTrigger scrubs smooth, no layout shift | Task 3, Task 7 |
| Keyboard navigation | Tab through all interactive: header nav, material selector, configurator, CTA | Task 2 (Header), Task 5 (Selector), Task 9 (Configurator) |
| Rapid scroll direction change | No animation queue buildup, GSAP scrubs interpolate correctly | Task 3, Task 7 |

---

## Task Breakdown

### Task 1: Color System & Design Tokens

**Files:**
- Modify: `src/styles.css:1-29` (replace root variables)
- Create: `src/lib/designTokens.ts` (TypeScript token export for JS access)

**Interfaces:**
- Consumes: —
- Produces: `designTokens` object with colors, spacing, typography, breakpoints

- [ ] **Step 1: Write failing test for design tokens**

```typescript
// src/lib/designTokens.test.ts
import { designTokens } from './designTokens';

test('exports obsidian and champagne color ramps', () => {
  expect(designTokens.colors.obsidian[100]).toBe('#E8E6E3');
  expect(designTokens.colors.champagne[300]).toBe('#D4BA7A');
  expect(designTokens.colors.bg).toBe('#050608');
});

test('exports font stacks', () => {
  expect(designTokens.fonts.display).toContain('Fraunces');
  expect(designTokens.fonts.body).toContain('Inter Tight');
  expect(designTokens.fonts.mono).toContain('Geist Mono');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- src/lib/designTokens.test.ts
# Expected: FAIL - module not found
```

- [ ] **Step 3: Implement `designTokens.ts` and update `styles.css` root variables**

`src/lib/designTokens.ts`:
```typescript
export const designTokens = {
  colors: {
    bg: '#050608',
    bgRaised: '#0A0C0F',
    obsidian: {
      100: '#E8E6E3', 200: '#B8B4AF', 300: '#8A857F', 400: '#5D5A55', 500: '#3D3B38',
    },
    champagne: {
      100: '#F5E6C8', 200: '#E8D4A8', 300: '#D4BA7A', 400: '#B8985A', 500: '#8A733D',
    },
    line: 'rgba(245, 230, 200, 0.12)',
    lineStrong: 'rgba(245, 230, 200, 0.25)',
  },
  fonts: {
    display: "'Fraunces', 'Cormorant Garamond', Georgia, serif",
    body: "'Inter Tight', 'Geist', system-ui, sans-serif",
    mono: "'Geist Mono', 'JetBrains Mono', monospace",
  },
  spacing: { /* clamp values from spec */ },
  breakpoints: { sm: 390, md: 768, lg: 1024, xl: 1440 },
  containerMax: 1440,
  headerHeight: 80,
} as const;
```

`src/styles.css` — replace `:root` block (lines 2-29) with new variables.

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- src/lib/designTokens.test.ts
# Expected: PASS
```

- [ ] **Step 5: Commit**

```bash
git add src/styles.css src/lib/designTokens.ts src/lib/designTokens.test.ts
git commit -m "feat: implement obsidian + champagne color system and design tokens"
```

---

### Task 2: Header & Navigation Component

**Files:**
- Create: `src/components/Header.tsx`
- Create: `src/components/ui/Button.tsx` (premium button variants)
- Modify: `src/App.tsx` (import Header, replace existing header)

**Interfaces:**
- Consumes: `designTokens` (colors, fonts), `copy.ts` (nav labels)
- Produces: `Header` component with sticky backdrop, nav links, CTA button

- [ ] **Step 1: Write failing test**

```typescript
// src/components/Header.test.tsx
import { render, screen } from '@testing-library/react';
import { Header } from './Header';

test('renders wordmark and navigation links', () => {
  render(<Header />);
  expect(screen.getByText('KRONOS')).toBeInTheDocument();
  expect(screen.getByText('TIMEPIECE')).toBeInTheDocument();
  expect(screen.getByText('ENGINEERING')).toBeInTheDocument();
  expect(screen.getByText('CRAFT')).toBeInTheDocument();
  expect(screen.getByText('LIFESTYLE')).toBeInTheDocument();
  expect(screen.getByText('CONFIGURE')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /reserve/i })).toBeInTheDocument();
});

test('CTA button has premium variant styling', () => {
  render(<Header />);
  const btn = screen.getByRole('button', { name: /reserve/i });
  expect(btn).toHaveClass('btn--premium');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- src/components/Header.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Implement `Button.tsx` with variants: `premium`, `ghost`, `outline`**

```tsx
// src/components/ui/Button.tsx
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'premium' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'premium', size = 'md', className, children, ...props }: ButtonProps) {
  const base = 'btn font-mono uppercase tracking-wider transition-all duration-300';
  const variants = {
    premium: 'bg-champagne-300 text-bg px-6 py-3 hover:bg-champagne-200 active:scale-[0.98]',
    ghost: 'bg-transparent text-obsidian-100 px-6 py-3 hover:bg-obsidian-500/20',
    outline: 'border border-champagne-300/30 text-champagne-300 px-6 py-3 hover:bg-champagne-300/10',
  };
  const sizes = { sm: 'text-xs py-2 px-4', md: 'text-sm py-3 px-6', lg: 'text-base py-4 px-8' };
  return (
    <button className={clsx(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}
```

- [ ] **Step 4: Implement `Header.tsx`**

```tsx
// src/components/Header.tsx
import { Button } from './ui/Button';
import { navItems, ctaLabel } from '../data/copy';

export function Header() {
  return (
    <header className="site-header" role="banner">
      <div className="container header-inner">
        <a className="wordmark" href="#top" aria-label="Kronos home">
          KRONOS<span>®</span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          {navItems.map(item => (
            <a key={item.id} href={item.href} className="nav-link">{item.label}</a>
          ))}
        </nav>
        <Button variant="premium" size="sm" className="header-cta">
          {ctaLabel}
        </Button>
      </div>
    </header>
  );
}
```

- [ ] **Step 5: Add Header styles to `styles.css`** (header, nav, wordmark, responsive)

- [ ] **Step 6: Run test to verify it passes**

```bash
npm test -- src/components/Header.test.tsx
# Expected: PASS
```

- [ ] **Step 7: Commit**

```bash
git add src/components/Header.tsx src/components/ui/Button.tsx src/styles.css src/App.tsx
git commit -m "feat: add Header component with premium Button and navigation"
```

---

### Task 3: WatchHero — Scroll-Driven 3D Hero Section

**Files:**
- Create: `src/three/WatchHero.tsx` (main 3D watch component)
- Create: `src/three/WatchCase.tsx` (parametric case geometry)
- Create: `src/three/WatchCrown.tsx` (functional crown with knurling)
- Create: `src/three/WatchStrap.tsx` (procedural strap: link/leather/rubber/nato)
- Create: `src/three/WatchDial.tsx` (procedural dial + hands)
- Create: `src/three/shaders/watchCaseMaterial.ts` (PBR: Ti, SS, Gold, Ceramic)
- Create: `src/three/shaders/dialMaterial.ts` (sunburst/guilloché)
- Create: `src/three/shaders/lumeMaterial.ts` (superluminova)
- Create: `src/three/shaders/sapphireMaterial.ts` (crystal with AR coating)
- Create: `src/three/shaders/strapMaterial.ts` (leather/metal/rubber)
- Create: `src/three/loaders/hdriLoader.ts` (async HDRI + PMREM)
- Create: `src/components/Hero.tsx` (section wrapper with scroll choreography)
- Modify: `src/styles.css` (hero styles)
- Modify: `src/App.tsx` (import Hero)

**Interfaces:**
- Consumes: `designTokens`, `watchConfig.ts` (materials, dimensions), `hdriLoader`
- Produces: `WatchHero` component with scroll-driven rotation → explode → material xray → reassemble

- [ ] **Step 1: Write failing test for WatchHero**

```typescript
// src/three/WatchHero.test.tsx
import { render, screen } from '@testing-library/react';
import { WatchHero } from './WatchHero';

test('renders canvas container with fallback', () => {
  render(<WatchHero quality="low" />);
  const canvas = screen.getByRole('img', { name: /luxury smartwatch/i });
  expect(canvas).toBeInTheDocument();
});

test('exposes morphProgress prop for scroll control', () => {
  const { rerender } = render(<WatchHero quality="low" morphProgress={0.5} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  rerender(<WatchHero quality="low" morphProgress={1} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- src/three/WatchHero.test.tsx
# Expected: FAIL
```

- [ ] **Step 3: Implement procedural geometries**

`WatchCase.tsx` — Parametric rounded rectangle with bezel, crown guards, lugs:
```typescript
export function createWatchCaseGeometry(params: CaseParams): THREE.BufferGeometry {
  // Rounded rect extruded, bevel edges, crown guard cutouts, lug holes
  // Return BufferGeometry with position, normal, uv
}
```

`WatchCrown.tsx` — Adapt KronosCrown torus-knot → knurled crown:
```typescript
export function createCrownGeometry(): THREE.BufferGeometry {
  // Cylinder + torus knurling pattern + flat top
}
```

`WatchStrap.tsx` — Procedural link bracelet / leather / rubber / NATO:
```typescript
export function createLinkStrapGeometry(links: number): THREE.BufferGeometry {
  // Instanced mesh: single link geometry × N, positioned along curve
}
export function createLeatherStrapGeometry(): THREE.BufferGeometry {
  // Plane with displacement for stitching holes, edge bevel
}
```

`WatchDial.tsx` — Sunburst/guilloché shader (no texture):
```typescript
export function createDialGeometry(): THREE.BufferGeometry {
  // Circle with center hole for hands, applied indices for subdials
}
```

- [ ] **Step 4: Implement shader materials**

`watchCaseMaterial.ts` — PBR with material presets:
```typescript
export const caseMaterials = {
  titanium: { color: 0xB8B4AF, roughness: 0.35, metalness: 0.9, clearcoat: 0.1 },
  steel: { color: 0xE8E6E3, roughness: 0.15, metalness: 1.0, clearcoat: 0.3 },
  gold: { color: 0xD4BA7A, roughness: 0.1, metalness: 1.0, clearcoat: 0.5 },
  ceramic: { color: 0x1A1A1A, roughness: 0.02, metalness: 0.0, clearcoat: 1.0 },
};
```

`dialMaterial.ts` — Procedural sunburst:
```glsl
// Fragment: radial gradient + angular noise for sunburst rays
vec2 uv = vUv - 0.5;
float angle = atan(uv.y, uv.x);
float radius = length(uv);
float sunburst = sin(angle * 60.0) * 0.5 + 0.5;
```

`sapphireMaterial.ts` — Thin-film interference for AR coating:
```glsl
// Iridescence via thin-film formula (thickness ~150nm)
```

- [ ] **Step 5: Implement `hdriLoader.ts`**

```typescript
export async function loadHDRI(renderer: THREE.WebGLRenderer, url: string): Promise<THREE.Texture> {
  const loader = new RGBELoader();
  const texture = await loader.loadAsync(url);
  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(texture).texture;
  texture.dispose();
  pmrem.dispose();
  return envMap;
}
```

- [ ] **Step 6: Implement `WatchHero.tsx`** — Composition of Case + Crown + Strap + Dial + Hands + Crystal
  - Refs for morphProgress, currentMaterial, pointer interaction
  - Animation loop: rotation, crown interaction, hand movement (real time)
  - Scroll-driven morph: `morphProgress` 0→1 triggers explode sequence
  - Fallback: radial gradient matching design tokens

- [ ] **Step 7: Implement `Hero.tsx` section with GSAP ScrollTrigger**

```tsx
// Scroll choreography:
gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } })
  .to(watchHeroRef.current, { morphProgress: 1 }, 0)
  .to('.hero-copy', { opacity: 0, y: -60 }, 0)
  .to('.hero-scroll-indicator', { opacity: 1 }, 0.8);
```

- [ ] **Step 8: Add Hero styles to `styles.css`**

- [ ] **Step 9: Run test to verify it passes**

```bash
npm test -- src/three/WatchHero.test.tsx
# Expected: PASS
```

- [ ] **Step 10: Commit**

```bash
git add src/three/WatchHero.tsx src/three/WatchCase.tsx src/three/WatchCrown.tsx \
  src/three/WatchStrap.tsx src/three/WatchDial.tsx src/three/shaders/*.ts \
  src/three/loaders/hdriLoader.ts src/components/Hero.tsx src/styles.css src/App.tsx
git commit -m "feat: add WatchHero with procedural geometries, PBR materials, scroll choreography"
```

---

### Task 4: Data Layer — Product Config, Copy, Assets

**Files:**
- Create: `src/data/watchConfig.ts` (specs, materials, straps, pricing)
- Create: `src/data/copy.ts` (all headlines, body, CTAs)
- Create: `src/data/assets.ts` (image/video/HDRI manifests)

**Interfaces:**
- Consumes: —
- Produces: Typed config objects for all sections

- [ ] **Step 1: Write failing test**

```typescript
// src/data/watchConfig.test.ts
import { watchConfig } from './watchConfig';

test('exports case materials with PBR params', () => {
  expect(watchConfig.caseMaterials.titanium.roughness).toBe(0.35);
  expect(watchConfig.caseMaterials.gold.metalness).toBe(1.0);
});

test('exports strap catalog', () => {
  expect(watchConfig.straps.link.titanium).toBeDefined();
  expect(watchConfig.straps.leather.colors.length).toBeGreaterThan(3);
});
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement `watchConfig.ts`**

```typescript
export const watchConfig = {
  caseMaterials: {
    titanium: { name: 'Titanium', color: '#B8B4AF', roughness: 0.35, metalness: 0.9, price: 0 },
    steel: { name: 'Stainless Steel', color: '#E8E6E3', roughness: 0.15, metalness: 1.0, price: 200 },
    gold: { name: '18K Gold', color: '#D4BA7A', roughness: 0.1, metalness: 1.0, price: 8000 },
    ceramic: { name: 'Ceramic', color: '#1A1A1A', roughness: 0.02, metalness: 0.0, price: 1200 },
  },
  straps: {
    link: { titanium: {}, steel: {}, gold: {} },
    leather: { colors: ['Obsidian', 'Midnight', 'Cognac', 'Sand', 'Forest'] },
    rubber: { colors: ['Black', 'Navy', 'Olive', 'Orange'] },
    nato: { patterns: ['Classic', 'Striped', 'Herringbone'] },
  },
  specs: {
    case: { diameter: 42, thickness: 11.2, waterResistance: '100m' },
    movement: { type: 'Automatic', powerReserve: '72h', accuracy: '-3/+5 sec/day' },
    sensors: ['Heart Rate', 'SpO2', 'ECG', 'Temperature', 'Compass', 'Barometer'],
    battery: { life: '14 days', charging: 'Wireless 30min to 80%' },
    crystal: 'Sapphire with AR coating (double-sided)',
    lume: 'Super-LumiNova C3 (hands) / BGW9 (indices)',
  },
  pricing: { base: 4200, currency: 'USD' },
} as const;
```

- [ ] **Step 4: Implement `copy.ts`** — All headlines, subheads, body copy, CTAs

- [ ] **Step 5: Implement `assets.ts`** — Manifests for HDRI, lifestyle images, video loops

- [ ] **Step 6: Run test to verify it passes**

- [ ] **Step 7: Commit**

```bash
git add src/data/watchConfig.ts src/data/copy.ts src/data/assets.ts
git commit -m "feat: add product data layer (config, copy, asset manifests)"
```

---

### Task 5: Timepiece — Interactive 3D Explorer with Material Selector

**Files:**
- Create: `src/components/Timepiece.tsx` (section with pinned 3D + UI)
- Create: `src/components/ui/Selector.tsx` (material/color/strap picker)
- Create: `src/components/ui/Card.tsx` (spec cards)
- Modify: `src/styles.css` (timepiece styles)
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `WatchHero` (reused), `watchConfig`, `designTokens`
- Produces: Pinned section with interactive 3D watch + material/strap selectors

- [ ] **Step 1: Write failing test**

```typescript
// src/components/Timepiece.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Timepiece } from './Timepiece';

test('renders material selector with case options', () => {
  render(<Timepiece />);
  expect(screen.getByRole('radiogroup', { name: /case material/i })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /titanium/i })).toBeChecked();
  expect(screen.getByRole('radio', { name: /gold/i })).toBeInTheDocument();
});

test('switching material updates watch', () => {
  render(<Timepiece />);
  fireEvent.click(screen.getByRole('radio', { name: /gold/i }));
  expect(screen.getByRole('radio', { name: /gold/i })).toBeChecked();
});
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement `Selector.tsx`** — Radio group for case material, select for strap type/color

- [ ] **Step 4: Implement `Timepiece.tsx`** — Pin with ScrollTrigger, sync WatchHero material/strap via props

- [ ] **Step 5: Add styles**

- [ ] **Step 6: Run test to verify it passes**

- [ ] **Step 7: Commit**

```bash
git add src/components/Timepiece.tsx src/components/ui/Selector.tsx src/components/ui/Card.tsx src/styles.css src/App.tsx
git commit -m "feat: add Timepiece section with interactive material/strap selector"
```

---

### Task 6: Engineering — Exploded View + Tech Specs

**Files:**
- Create: `src/three/ExplodedView.tsx` (scroll-driven explode animation)
- Create: `src/components/Engineering.tsx` (section with pinned explode + spec callouts)
- Modify: `src/styles.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `WatchHero` sub-components (Case, Crown, Strap, Dial, Hands, Crystal), `watchConfig.specs`
- Produces: Scroll-driven exploded view with floating spec callouts

- [ ] **Step 1: Write failing test**

```typescript
// src/three/ExplodedView.test.tsx
import { render, screen } from '@testing-library/react';
import { ExplodedView } from './ExplodedView';

test('renders exploded components at progress 1', () => {
  render(<ExplodedView explodeProgress={1} />);
  expect(screen.getByRole('img', { name: /exploded watch/i })).toBeInTheDocument();
});

test('components at rest position at progress 0', () => {
  render(<ExplodedView explodeProgress={0} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement `ExplodedView.tsx`**
  - Reuse WatchHero sub-meshes (case, crown, strap links, dial, hands, crystal)
  - GSAP-tweened positions per component based on `explodeProgress` (0-1)
  - Floating callout labels connected by lines
  - Sync with ScrollTrigger scrub in Engineering section

- [ ] **Step 4: Implement `Engineering.tsx`** — Pin, scrub explodeProgress, render spec cards from config

- [ ] **Step 5: Add styles**

- [ ] **Step 6: Run test to verify it passes**

- [ ] **Step 7: Commit**

```bash
git add src/three/ExplodedView.tsx src/components/Engineering.tsx src/styles.css src/App.tsx
git commit -m "feat: add Engineering section with scroll-driven exploded view"
```

---

### Task 7: Craft — Manufacturing Narrative

**Files:**
- Create: `src/components/Craft.tsx`
- Modify: `src/styles.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `watchConfig.craftSteps` (new config), `designTokens`
- Produces: 6-step process cards with macro shader close-ups

- [ ] **Step 1: Write failing test**

- [ ] **Step 2: Add `craftSteps` to `watchConfig.ts`**

```typescript
craftSteps: [
  { step: '01', title: 'FORGING', desc: 'Grade 5 titanium billet forged at 950°C. Grain structure aligned for maximum strength-to-weight.' },
  { step: '02', title: 'MACHINING', desc: '5-axis CNC mills case to 0.005mm tolerance. Crown guards, lugs, bezel cut in single setup.' },
  { step: '03', title: 'FINISHING', desc: 'Satin brushing on verticals, mirror polish on bevels. Each surface hand-inspected under 10x loupe.' },
  { step: '04', title: 'DIAL MAKING', desc: 'Brass base → galvanic treatment → sunburst engine-turning → appliqué indices → lume fill.' },
  { step: '05', title: 'ASSEMBLY', desc: 'Movement seated, hands pressed, crystal sealed. Pressure tested to 125% rated depth.' },
  { step: '06', title: 'REGULATION', desc: '7-position timing adjustment. COSC-grade accuracy verified. Final QC: 14-day wear test.' },
],
```

- [ ] **Step 3: Implement `Craft.tsx`** — Grid of cards with oversized step number watermark, hover lift

- [ ] **Step 4: Add styles**

- [ ] **Step 5: Run test to verify it passes**

- [ ] **Step 6: Commit**

```bash
git add src/components/Craft.tsx src/data/watchConfig.ts src/styles.css src/App.tsx
git commit -m "feat: add Craft section with manufacturing narrative"
```

---

### Task 8: Lifestyle — Editorial Image/Video Sequence

**Files:**
- Create: `src/components/Lifestyle.tsx`
- Create: `src/components/ui/ImageSequence.tsx` (parallax scroll image sequence)
- Modify: `src/styles.css`
- Modify: `src/App.tsx`
- **Asset sourcing**: Download 12-15 images from Unsplash/Pexels, 3-4 videos from Pexels/Coverr

**Interfaces:**
- Consumes: `assets.ts` (lifestyle manifest), `designTokens`
- Produces: Full-bleed parallax sequence with editorial captions

- [ ] **Step 1: Write failing test**

- [ ] **Step 2: Source and optimize assets** (manual + script)
  - Unsplash search: "luxury watch on wrist", "titanium watch macro", "watch lifestyle outdoor"
  - Pexels search: "smartwatch lifestyle", "watch photography"
  - Download → inspect → verify license → optimize (WebP/AVIF via sharp) → log in ASSETS.md

- [ ] **Step 3: Implement `ImageSequence.tsx`** — Scroll-driven parallax with `loading="lazy"`

- [ ] **Step 4: Implement `Lifestyle.tsx`** — Alternating image/video, captions from copy.ts

- [ ] **Step 5: Add styles**

- [ ] **Step 6: Run test to verify it passes**

- [ ] **Step 7: Commit**

```bash
git add src/components/Lifestyle.tsx src/components/ui/ImageSequence.tsx src/styles.css src/App.tsx public/images/lifestyle/* public/video/*
git commit -m "feat: add Lifestyle section with curated editorial imagery"
```

---

### Task 9: Configurator — Live 3D Builder

**Files:**
- Create: `src/components/Configurator.tsx`
- Modify: `src/styles.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `WatchHero` (reused), `watchConfig` (all combinations), `Selector` (UI)
- Produces: Live 3D preview + price calculator + reserve CTA

- [ ] **Step 1: Write failing test**

```typescript
// src/components/Configurator.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Configurator } from './Configurator';

test('shows base price and updates on material change', () => {
  render(<Configurator />);
  expect(screen.getByText(/\$4,200/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('radio', { name: /gold/i }));
  expect(screen.getByText(/\$12,200/)).toBeInTheDocument(); // base + 8000
});
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement `Configurator.tsx`**
  - Reuse WatchHero at `quality="medium"`
  - Selector for case material, strap type/color, engraving text
  - Live price calculation
  - Reserve CTA with selected config summary

- [ ] **Step 4: Add styles**

- [ ] **Step 5: Run test to verify it passes**

- [ ] **Step 6: Commit**

```bash
git add src/components/Configurator.tsx src/styles.css src/App.tsx
git commit -m "feat: add Configurator with live 3D preview and pricing"
```

---

### Task 10: Footer & Global Polish

**Files:**
- Create: `src/components/Footer.tsx`
- Create: `src/components/ui/ScrollProgress.tsx`
- Modify: `src/styles.css`
- Modify: `src/App.tsx`
- Modify: `src/hooks/useReducedMotion.ts` (hook)
- Modify: `src/hooks/useScroll.ts` (hook)

**Interfaces:**
- Consumes: `designTokens`, `copy.ts`
- Produces: Minimal footer, scroll progress indicator, global hooks

- [ ] **Step 1: Write failing test**

- [ ] **Step 2: Implement `Footer.tsx`** — Brand, newsletter, legal, back-to-top

- [ ] **Step 3: Implement `ScrollProgress.tsx`** — Thin top bar showing page progress

- [ ] **Step 4: Implement hooks** — `useReducedMotion`, `useScroll` (scrollY, progress, direction)

- [ ] **Step 5: Add styles**

- [ ] **Step 6: Run test to verify it passes**

- [ ] **Step 7: Commit**

```bash
git add src/components/Footer.tsx src/components/ui/ScrollProgress.tsx src/hooks/*.ts src/styles.css src/App.tsx
git commit -m "feat: add Footer, ScrollProgress, global hooks"
```

---

### Task 11: Asset Pipeline & Verification

**Files:**
- Create: `scripts/optimize-assets.js` (sharp pipeline for WebP/AVIF)
- Modify: `ASSETS.md` (log all new assets)
- Create: `vite.config.ts` (imagetools config)

**Interfaces:**
- Consumes: Raw assets in `public/_raw/`
- Produces: Optimized assets in `public/images/`, `public/video/`, `public/hdri/`

- [ ] **Step 1: Create asset optimization script**

```javascript
// scripts/optimize-assets.js
import sharp from 'sharp';
import { readdir, mkdir } from 'fs/promises';
import path from 'path';

// Process images: WebP (quality 82) + AVIF (quality 50)
// Process videos: ffmpeg -c:v libvpx-vp9 -crf 30 -b:v 0 (WebM) + H.264 (MP4 fallback)
```

- [ ] **Step 2: Run optimization on all sourced assets**

- [ ] **Step 3: Update `ASSETS.md`** with every new asset (HDRI ×4, lifestyle ×15, video ×4)

- [ ] **Step 4: Configure `viteImagetools` in `vite.config.ts`**

- [ ] **Step 5: Commit**

```bash
git add scripts/optimize-assets.js ASSETS.md vite.config.ts public/images/* public/video/* public/hdri/*
git commit -m "feat: add asset pipeline and log all production assets"
```

---

### Task 12: Performance, Accessibility, QA

**Files:**
- Modify: `vite.config.ts` (chunk splitting, compression)
- Create: `src/__tests__/a11y.test.ts` (axe-core tests)
- Create: `src/__tests__/performance.test.ts` (bundle size checks)

**Interfaces:**
- Consumes: All components
- Produces: Verified build meeting targets

- [ ] **Step 1: Configure Vite chunk splitting**

```typescript
// vite.config.ts
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor-three': ['three'],
        'vendor-gsap': ['gsap', '@gsap/react'],
        'vendor-react': ['react', 'react-dom'],
        'vendor-utils': ['clsx'],
      },
    },
  },
}
```

- [ ] **Step 2: Run build and verify chunk sizes**

- [ ] **Step 3: Write a11y tests** (axe-core on rendered components)

- [ ] **Step 4: Write performance tests** (bundle size < 200KB gzipped main chunk)

- [ ] **Step 5: Manual QA checklist**
  - [ ] 390px: Hero fits, touch drag works, no horizontal scroll
  - [ ] 768px: Two-column layouts work, pinch zoom not blocked
  - [ ] 1440px: Full fidelity, 60fps scroll
  - [ ] Reduced motion: Static hero, no scrub, instant reveals
  - [ ] Keyboard: Tab order logical, focus visible, skip links
  - [ ] Screen reader: ARIA labels, live regions for price updates
  - [ ] WebGL fallback: Renders gradient, accessible label

- [ ] **Step 6: Commit**

```bash
git add vite.config.ts src/__tests__/a11y.test.ts src/__tests__/performance.test.ts
git commit -m "feat: performance optimization, a11y tests, QA verification"
```

---

## Execution Order & Dependencies

```
Task 1 (Tokens) ──┬──→ Task 2 (Header, Button)
                  ├──→ Task 4 (Data Layer)
                  └──→ Task 10 (Hooks)

Task 3 (WatchHero + Hero) ← Task 1, Task 4, Task 10
Task 5 (Timepiece) ← Task 3, Task 4
Task 6 (Engineering) ← Task 3, Task 4
Task 7 (Craft) ← Task 4
Task 8 (Lifestyle) ← Task 4, Task 11 (assets)
Task 9 (Configurator) ← Task 3, Task 4, Task 5
Task 10 (Footer, Polish) ← Task 1
Task 11 (Assets) ← parallel with Task 3-9 (manual sourcing)
Task 12 (Perf/A11y/QA) ← All tasks complete
```

---

## Plan Complete

**Saved to:** `docs/superpowers/plans/2026-11-30-kronos-smartwatch-webpage-implementation.md`

**Recommended execution:** **Subagent-driven** — 12 tasks with clear interfaces, independent test cycles, and specialized Three.js/GSAP work that benefits from fresh contexts per task. A whole-branch review at the end catches integration issues.

**Does the plan capture what you want, and which approach should we use?**