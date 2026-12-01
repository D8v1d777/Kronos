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