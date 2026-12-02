// src/lib/typography.ts - Premium Horology Typography System
// Fraunces (variable opsz) for editorial display, Syne for geometric headlines, Inter Tight for body, Geist Mono for technical

export const typographyTokens = {
  fontFamilies: {
    // Fraunces - editorial serif with optical sizing (opsz)
    display: ['Fraunces', 'Cormorant Garamond', 'Georgia', 'serif'],
    // Syne - geometric, distinctive, luxury feel for hero headlines
    headline: ['Syne', 'Fraunces', 'Cormorant Garamond', 'serif'],
    // Inter Tight - tight tracking for premium UI density
    body: ['Inter Tight', 'Inter', 'Geist', 'system-ui', 'sans-serif'],
    // Geist Mono - technical, precise for data/specs
    mono: ['Geist Mono', 'JetBrains Mono', 'SF Mono', 'monospace'],
    // UI labels - uppercase, tracking
    label: ['Inter Tight', 'Inter', 'Geist', 'system-ui', 'sans-serif'],
  },
  scale: {
    // Display — editorial oversized headings (Fraunces)
    displayXl: { fontSize: 'clamp(4rem, 18vw, 14rem)', lineHeight: 0.88, letterSpacing: '-0.045em', fontWeight: 600 },
    displayLg: { fontSize: 'clamp(3rem, 12vw, 8rem)', lineHeight: 0.9, letterSpacing: '-0.035em', fontWeight: 600 },
    displayMd: { fontSize: 'clamp(2.5rem, 8vw, 5rem)', lineHeight: 0.93, letterSpacing: '-0.025em', fontWeight: 500 },
    displaySm: { fontSize: 'clamp(2rem, 6vw, 3.5rem)', lineHeight: 0.96, letterSpacing: '-0.015em', fontWeight: 500 },
    displayXs: { fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', lineHeight: 1.0, letterSpacing: '-0.01em', fontWeight: 500 },

    // Headlines — geometric, impactful (Syne)
    headlineXl: { fontSize: 'clamp(3.5rem, 14vw, 10rem)', lineHeight: 0.9, letterSpacing: '-0.03em', fontWeight: 700 },
    headlineLg: { fontSize: 'clamp(2.5rem, 10vw, 6rem)', lineHeight: 0.92, letterSpacing: '-0.02em', fontWeight: 700 },
    headlineMd: { fontSize: 'clamp(1.75rem, 5vw, 3.5rem)', lineHeight: 1.0, letterSpacing: '-0.01em', fontWeight: 600 },
    headlineSm: { fontSize: 'clamp(1.25rem, 3vw, 2rem)', lineHeight: 1.1, letterSpacing: '0', fontWeight: 600 },

    // Headings — structured content (Fraunces)
    headingLg: { fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', lineHeight: 1.15, letterSpacing: '-0.01em', fontWeight: 500 },
    headingMd: { fontSize: 'clamp(1.125rem, 2vw, 1.5rem)', lineHeight: 1.25, letterSpacing: '0', fontWeight: 500 },
    headingSm: { fontSize: 'clamp(1rem, 1.5vw, 1.125rem)', lineHeight: 1.3, letterSpacing: '0', fontWeight: 500 },

    // Body — reading text (Inter Tight)
    bodyLg: { fontSize: 'clamp(1.125rem, 1.25vw, 1.25rem)', lineHeight: 1.8, letterSpacing: '0', fontWeight: 400 },
    bodyMd: { fontSize: 'clamp(1rem, 1vw, 1.125rem)', lineHeight: 1.75, letterSpacing: '0', fontWeight: 400 },
    bodySm: { fontSize: 'clamp(0.875rem, 0.875vw, 1rem)', lineHeight: 1.65, letterSpacing: '0', fontWeight: 400 },
    bodyXs: { fontSize: 'clamp(0.8125rem, 0.75vw, 0.875rem)', lineHeight: 1.6, letterSpacing: '0', fontWeight: 400 },

    // Utility — labels, captions, data (Geist Mono / Inter Tight)
    labelLg: { fontSize: 'clamp(0.8125rem, 0.75vw, 0.875rem)', lineHeight: 1.5, letterSpacing: '0.08em', fontWeight: 500, textTransform: 'uppercase' },
    labelMd: { fontSize: 'clamp(0.75rem, 0.7vw, 0.8125rem)', lineHeight: 1.5, letterSpacing: '0.1em', fontWeight: 500, textTransform: 'uppercase' },
    labelSm: { fontSize: 'clamp(0.6875rem, 0.65vw, 0.75rem)', lineHeight: 1.4, letterSpacing: '0.12em', fontWeight: 500, textTransform: 'uppercase' },
    caption: { fontSize: 'clamp(0.75rem, 0.75vw, 0.875rem)', lineHeight: 1.5, letterSpacing: '0.02em', fontWeight: 400 },
    micro: { fontSize: 'clamp(0.625rem, 0.6vw, 0.75rem)', lineHeight: 1.4, letterSpacing: '0.1em', fontWeight: 500, textTransform: 'uppercase' },

    // Data — specs, prices, metrics (Geist Mono)
    dataLg: { fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.02em', fontWeight: 600 },
    dataMd: { fontSize: 'clamp(1.125rem, 1.5vw, 1.5rem)', lineHeight: 1.2, letterSpacing: '-0.01em', fontWeight: 500 },
    dataSm: { fontSize: 'clamp(0.875rem, 1vw, 1rem)', lineHeight: 1.4, letterSpacing: '0', fontWeight: 500 },
    price: { fontSize: 'clamp(1.75rem, 4vw, 3rem)', lineHeight: 1.0, letterSpacing: '-0.02em', fontWeight: 700 },
  },
  weights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  // Variable font settings for Fraunces (opsz axis)
  variableFonts: {
    fraunces: {
      opsz: { min: 9, max: 144 },
      wght: { min: 100, max: 900 },
      SOFT: { min: 0, max: 100 }, // Softness axis
      WONK: { min: 0, max: 100 }, // Wonky axis
    },
    syne: {
      wght: { min: 100, max: 800 },
    },
    interTight: {
      wght: { min: 100, max: 900 },
    },
  },
} as const;

export type TypographyTokens = typeof typographyTokens;

// Font loading hints for preload
export const fontPreloadHints = [
  { family: 'Fraunces', weights: '100..900', style: 'normal', display: 'swap' },
  { family: 'Syne', weights: '100..800', style: 'normal', display: 'swap' },
  { family: 'Inter Tight', weights: '100..900', style: 'normal', display: 'swap' },
  { family: 'Geist Mono', weights: '100..900', style: 'normal', display: 'swap' },
];

// Generate @font-face declarations for CSS
export function generateFontFaces(): string {
  return `
/* Fraunces - Variable Optical Size */
@font-face {
  font-family: 'Fraunces';
  font-style: normal;
  font-weight: 100 900;
  font-stretch: 25% 151%;
  font-display: swap;
  src: url('https://fonts.gstatic.com/s/fraunces/v32/LhWgMVZs8-P0QXEuYqs3R7-aEA.woff2') format('woff2-variations');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* Syne - Variable Weight */
@font-face {
  font-family: 'Syne';
  font-style: normal;
  font-weight: 100 800;
  font-display: swap;
  src: url('https://fonts.gstatic.com/s/syne/v14/K2F0fZVofEMWmKX7.woff2') format('woff2-variations');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* Inter Tight - Variable Weight */
@font-face {
  font-family: 'Inter Tight';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('https://fonts.gstatic.com/s/intertight/v4/6NuO9JnWvY5pR_NJ1hRirF3wjxI.woff2') format('woff2-variations');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* Geist Mono - Variable Weight */
@font-face {
  font-family: 'Geist Mono';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('https://fonts.gstatic.com/s/geistmono/v2/memvYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsjZ0B4gaVQUwaE.woff2') format('woff2-variations');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`;
}