# KRONOS SmartWatch Webpage — Design Specification

> **Transforming the existing KRONOS jewelry portfolio into a cinematic SmartWatch product page**

---

## Intent & Why

The current KRONOS site is a jewelry portfolio exploring "time poured in silver" — liquid chrome crowns, morphing states, editorial typography. The client now wants a **SmartWatch product page** at 6k budget quality: cinematic scroll hero, 3D motion language, premium UI components, best-in-class color palette, live motions. No existing assets — we must source/procedurally generate everything.

This is not a portfolio anymore. It's a **product launch page** for a luxury smartwatch brand. Every section must sell the product, tell its story, and feel like Apple/Hermès/Bell & Ross level craft.

---

## Goals

| Goal | Success Metric |
|------|----------------|
| **Cinematic scroll hero** | 3D watch hero that responds to scroll (parallax, explode view, material transitions) |
| **Product storytelling** | Clear narrative: problem → solution → tech → craft → lifestyle → purchase |
| **Premium motion language** | GSAP + Three.js choreography rivaling apple.com, hermes.com, bellross.com |
| **Asset sourcing strategy** | Zero watermarks; all assets self-hosted, licensed, logged in ASSETS.md |
| **Performance** | 60fps desktop, 30fps mobile; Lighthouse Perf ≥ 90, A11y ≥ 95 |
| **Accessibility** | Full keyboard nav, reduced-motion, screen reader support, WCAG AA |

## Non-Goals

- E-commerce checkout (CTA leads to external store)
- User accounts / auth
- Multi-language (EN only for v1)
- CMS integration (static content)

## Anti-Goals (What Would Make This Fail)

- Generic "template" feel — must read as bespoke luxury
- Janky scroll / low fps on mid-range devices
- Watermarked or unlicensed assets
- Cookie-cutter color palette (no default Tailwind blues)
- Portfolio-style copy — must be product-selling copy

---

## Constraints

| Constraint | Value |
|------------|-------|
| **Stack** | React 19 + TypeScript + Vite + Three.js (r181) + GSAP 3.14 + ScrollTrigger |
| **Fonts** | Display: Fraunces / Cormorant Garamond; Body: Inter Tight / Geist; Mono: Geist Mono |
| **Color System** | Deep obsidian base (#050608), Silver ramp, **New: Gold/Champagne accent** for luxury watch tier |
| **Budget Tier** | 6k — procedural 3D + curated free assets (Poly Haven, Unsplash, Pexels, HDRI Haven, AmbientCG) |
| **Asset Policy** | Every asset: downloaded → inspected → verified → licensed → self-hosted → logged |
| **Responsive** | 390 / 768 / 1440 breakpoints; touch-aware |
| **Reduced Motion** | Full static fallback for all 3D/animations |

---

## Approaches Considered

### Approach A: Extend Current Portfolio (Rejected)
- Keep jewelry crown, add watch as "new piece"
- **Trade-off**: Low effort but wrong mental model; portfolio ≠ product page

### Approach B: Full Rewrite from Scratch (Rejected)
- Throw away all Three.js/GSAP infrastructure
- **Trade-off**: Wastes 17KB of battle-tested procedural chrome crown, shaders, env map

### Approach C: **Strategic Refactor + Product Pivot (Selected)**
- **Reuse**: KronosCrown → WatchHero (procedural watch case/crown/strap), shaders, env map, GSAP choreography, scroll architecture
- **Replace**: Copy, sections, data, color accents, 3D model complexity
- **Add**: Explode view, material switcher, tech specs, lifestyle imagery, purchase CTA
- **Why**: Preserves 80% of engineering investment; pivots narrative to product

---

## The How (Decided)

### 1. Color Palette Evolution
```css
/* Current: Silver/Blue-white */
--bg: #07080A;
--silver-100: #F2F4F7; ... --accent: #DDE8FF;

/* New: Obsidian + Champagne Gold (luxury watch tier) */
--bg: #050608;                    /* Deeper black */
--bg-raised: #0A0C0F;
--obsidian-100: #E8E6E3;          /* Warm off-white */
--obsidian-200: #B8B4AF;
--obsidian-300: #8A857F;
--obsidian-400: #5D5A55;
--obsidian-500: #3D3B38;
--champagne-100: #F5E6C8;         /* Gold accent */
--champagne-200: #E8D4A8;
--champagne-300: #D4BA7A;
--champagne-400: #B8985A;
--champagne-500: #8A733D;
--line: rgba(245, 230, 200, 0.12);
--line-strong: rgba(245, 230, 200, 0.25);
```

### 2. Section Architecture (Product Page Narrative)

| Section | Purpose | 3D/Motion | Key Assets |
|---------|---------|-----------|------------|
| **Hero** | First impression: watch hero, scroll to reveal | Procedural watch case + crown + strap; scroll-driven rotate + explode | HDRI studio env, procedural materials |
| **Timepiece** | Product hero: interactive 3D, material/color selector | Real-time material swap (Ti/SS/Gold/Ceramic), strap switcher | Procedural PBR materials |
| **Engineering** | Tech specs: movement, sensors, battery, water | Exploded view on scroll; floating callouts | Procedural exploded components |
| **Craft** | Manufacturing: machining, finishing, assembly | Macro close-ups via shader displacement | Procedural surface details |
| **Lifestyle** | Editorial: on-wrist, environments, moments | Parallax image sequence, video loops | Unsplash/Pexels curated (self-hosted) |
| **Configurator** | Build yours: case + strap + finish + engraving | Live 3D preview updates | Procedural combinations |
| **Footer/CTA** | Reserve / Notify / Store link | Minimal, elegant | — |

### 3. 3D Strategy: Procedural Watch (No External Models)
- **Case**: Parametric rounded-rectangle with bezel, crown guards, lugs
- **Crown**: Reuse KronosCrown torus-knot logic → functional crown with knurling
- **Strap**: Procedural link bracelet / leather / rubber / NATO via geometry + displacement
- **Dial**: Procedural sunburst/guilloché shader (no texture needed)
- **Hands**: Procedural geometry, luminova shader
- **Explode**: GSAP-tweened positions per component

### 4. Asset Sourcing (Zero Budget, Zero Watermarks)

| Asset Type | Source | License | Strategy |
|------------|--------|---------|----------|
| HDRI Environments | Poly Haven / HDRI Haven | CC0 | Studio, garage, outdoor, night |
| Lifestyle Photography | Unsplash / Pexels | Free commercial | Curated search: "luxury watch wrist", "titanium watch macro", "watch lifestyle" |
| Texture References | AmbientCG / Poly Haven | CC0 | Brushed metal, leather grain, ceramic, titanium (reference only — we proceduralize) |
| Video Loops | Pexels / Coverr | Free commercial | Slow-mo watch rotations, macro details |
| Fonts | Google Fonts / Bunny Fonts | SIL OFL | Fraunces, Inter Tight, Geist, Geist Mono |

**Plugin/Tool Gaps to Fill:**
- No automated asset downloader — need manual curation + script
- No license validator — manual check per ASSETS.md format
- No image optimization pipeline — add sharp/vite-imagetools for WebP/AVIF
- Consider: `mcp__filesystem__search_files` for local asset audit

### 5. Motion Language (GSAP + Three.js Choreography)

| Pattern | Implementation |
|---------|----------------|
| **Scroll-driven hero** | ScrollTrigger scrub: rotate → explode → material xray → reassemble |
| **Staggered reveals** | `gsap.utils.toArray('.reveal').forEach(...)` with `scrollTrigger` |
| **Pinning** | `pin: true` for Timepiece (interactive 3D), Engineering (explode) |
| **Cursor parallax** | `pointer.x/y` → Three.js camera offset + DOM layer parallax |
| **Morph transitions** | Shader uniforms lerp (roughness, metalness, iridescence, displacement) |
| **Reduced motion** | `prefers-reduced-motion` → static hero, no scroll scrub, instant reveals |

---

## What's Left to the Builder

1. **Exact copy/headlines** — client provides; we design the typography system
2. **Product specs** — case dimensions, movement type, sensor list, battery life, water rating
3. **Pricing/tier names** — e.g., "Obsidian Ti", "Champagne Gold", "Midnight Ceramic"
4. **Strap catalog** — leather colors, metal link finishes, rubber variants
5. **CTA destination URL** — where "Reserve" button links
6. **Analytics events** — what to track (configure later)
7. **Legal copy** — warranty, shipping, returns links

---

## Asset Sourcing Checklist (for Devs/Subagents)

- [ ] **HDRI**: Download 4 studio/outdoor HDRIs from Poly Haven (CC0) → `public/hdri/`
- [ ] **Lifestyle**: Curate 12-15 images from Unsplash/Pexels → `public/images/lifestyle/`
- [ ] **Video**: Curate 3-4 slow-mo loops from Pexels/Coverr → `public/video/`
- [ ] **Optimize**: All images → WebP/AVIF via sharp; videos → WebM/MP4
- [ ] **Log**: Every asset in ASSETS.md with source, license, verification
- [ ] **Verify**: No watermarks, no trademarks visible, commercial-safe

---

## Skills/Plugins to Leverage

| Skill | Use For |
|-------|---------|
| `threejs-fundamentals` | Scene setup, camera, renderer, animation loop |
| `threejs-geometry` | Parametric watch case, crown, strap links |
| `threejs-materials` | PBR watch materials (Ti, SS, Gold, Ceramic, Sapphire) |
| `threejs-animation` | Explode view, morph transitions, hand rotation |
| `threejs-interaction` | Raycasting for material selector, crown interaction |
| `threejs-postprocessing` | Bloom for lume, DOF for macro shots |
| `gsap-scrolltrigger` | All scroll choreography, pinning, scrub |
| `motion-pages` | Award-site motion patterns reference |
| `immersive-3d-web` | High-end 3D web patterns |
| `modern-web-design` | 2024-25 design trends, accessibility, performance |
| `frontend-design` | Typography, color, component design |
| `animated-component-libraries` | Magic UI / React Bits for UI components (buttons, cards, etc.) |

---

## File Map (New / Modified)

```
src/
├── App.tsx                    ← REPLACE: new section composition
├── styles.css                 ← REPLACE: new color system + component styles
├── data/
│   ├── watchConfig.ts         ← NEW: product specs, materials, straps, pricing
│   ├── copy.ts                ← NEW: all headlines, body copy, CTAs
│   └── assets.ts              ← NEW: asset manifests (images, video, hdri)
├── components/
│   ├── Header.tsx             ← NEW: sticky header with config CTA
│   ├── Hero.tsx               ← NEW: scroll-driven 3D hero
│   ├── Timepiece.tsx          ← NEW: interactive 3D + material selector
│   ├── Engineering.tsx        ← NEW: exploded view + tech specs
│   ├── Craft.tsx              ← NEW: manufacturing story
│   ├── Lifestyle.tsx          ← NEW: editorial image/video sequence
│   ├── Configurator.tsx       ← NEW: live 3D builder
│   ├── Footer.tsx             ← NEW: minimal footer + reserve CTA
│   └── ui/
│       ├── Button.tsx         ← NEW: premium button variants
│       ├── Card.tsx           ← NEW: spec cards, material swatches
│       ├── Selector.tsx       ← NEW: material/color/strap picker
│       └── ScrollProgress.tsx ← NEW: scroll indicator
├── three/
│   ├── WatchHero.tsx          ← NEW: main 3D watch (replaces KronosCrown)
│   ├── WatchCase.tsx          ← NEW: parametric case geometry
│   ├── WatchCrown.tsx         ← NEW: functional crown (from KronosCrown)
│   ├── WatchStrap.tsx         ← NEW: procedural straps
│   ├── WatchDial.tsx          ← NEW: procedural dial + hands
│   ├── ExplodedView.tsx       ← NEW: scroll-driven explode
│   ├── shaders/
│   │   ├── watchCaseMaterial.ts  ← NEW: PBR case materials
│   │   ├── dialMaterial.ts       ← NEW: sunburst/guilloché
│   │   ├── lumeMaterial.ts       ← NEW: superluminova glow
│   │   ├── sapphireMaterial.ts   ← NEW: crystal with AR coating
│   │   └── strapMaterial.ts      ← NEW: leather/metal/rubber
│   └── loaders/
│       └── hdriLoader.ts     ← NEW: async HDRI + PMREM
├── hooks/
│   ├── useScroll.ts           ← NEW: scroll position/progress
│   ├── useReducedMotion.ts    ← NEW: prefers-reduced-motion hook
│   └── useThreeResize.ts      ← NEW: Three.js resize handling
└── lib/
    └── gsapUtils.ts           ← NEW: GSAP helper functions
```

---

## Approval Gate

**This design doc must be approved before any implementation begins.**

Review checklist:
- [ ] Color palette direction (obsidian + champagne) approved
- [ ] Section architecture matches product narrative
- [ ] Procedural 3D strategy (no external models) accepted
- [ ] Asset sourcing plan (free sources, self-hosted, logged) viable
- [ ] Motion language scope appropriate for 6k budget
- [ ] Non-goals/anti-goals clear

**Next step on approval**: Invoke `superpowers:writing-plans` for detailed task breakdown.