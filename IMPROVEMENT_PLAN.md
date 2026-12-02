# KRONOS Improvement Plan

## Color System Overhaul (Priority: CRITICAL)
- Current: 3-5 colors (obsidian, champagne gold, platinum, burgundy, emerald)
- Target: Premium horology palette inspired by Lando Norris / high-end luxury
  - Deep carbon blacks (#030303, #0A0A0A, #141414)
  - Premium golds: Champagne (#D4BA7A), Rose Gold (#E8B4A0), White Gold (#F5F0E8)
  - Platinum family: Bright (#E8E6E3), Brushed (#B8B4AF), Dark (#8A857F)
  - Accent blues: Midnight (#0F1A2E), Sapphire (#1E3A5F), Electric (#00D4FF)
  - Accent reds: Burgundy (#6B2D3A), Copper (#B87333)
  - Carbon fiber: Dark (#1A1A1A), Texture (#2D2D2D)
  - Semantic: Success (#00C853), Warning (#FFD600), Error (#FF1744)

## Typography Overhaul (Priority: CRITICAL)
- Display: **Fraunces** (opsz variable) - already good, enhance with variable weight
- Body: **Inter Tight** - already good
- Mono: **Geist Mono** - already good
- Add: **Syne** for distinctive headlines (geometric, luxury feel)
- Better font loading with preload, fallback chains
- Variable font optimization

## 3D Experience Enhancement (Priority: HIGH)
- Hero: Cinematic watch hero with particle atmosphere
- Add: Floating particles, dust motes, volumetric lighting
- Add: Environment reflections, HDRI improvements
- Add: Morph targets for exploded view
- Add: Post-processing (bloom, DOF, vignette)
- Add: LOD system for performance
- Add: Instanced meshes for collection grid

## Performance Optimization (Priority: HIGH)
- Three.js: Reduce draw calls, instance meshes, frustum culling
- React: Memoize components, use useCallback/useMemo
- Bundle: Code splitting, lazy load sections
- Images: WebP/AVIF, responsive images, blur placeholders
- Fonts: Subset, preload critical
- CSS: Critical CSS inlining

## UI/UX Polish (Priority: HIGH)
- Micro-interactions on all interactive elements
- Better scroll animations with GSAP
- Consistent spacing system
- Premium button states (magnetic, ripple)
- Improved focus states for accessibility
- Better loading states

## Content Fixes (Priority: MEDIUM)
- Fix HTML tags in copy.ts (use dangerouslySetInnerHTML or parse)
- Add proper alt text for all images
- Improve copy quality

## Image Optimization (Priority: MEDIUM)
- Convert to WebP/AVIF
- Add responsive srcset
- Add blur placeholders
- Lazy load with IntersectionObserver

## Scrolltide-inspired Heroes (Priority: MEDIUM)
- Can't access paywall content
- Create custom premium scroll-driven heroes:
  - Hero 1: Watch assembly/disassembly scroll
  - Hero 2: Material transformation scroll
  - Hero 3: Light interaction scroll
  - Hero 4: Macro detail scroll

---

## Implementation Order:
1. Color system & typography (foundation)
2. ThreeContext performance & 3D enhancements
3. HeroWatch - cinematic scroll experience
4. Collection - instanced 3D grid
5. Timepiece/Configurator - material playground
6. Engineering - exploded view with annotations
7. Craft - macro 3D details
8. Lifestyle - editorial scroll gallery
9. Manifesto - morphing crown
10. Performance audit & Lighthouse optimization