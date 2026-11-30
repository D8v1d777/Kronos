export const designTokens = {
  colors: {
    bg: '#050608',
    bgRaised: '#0A0C0F',
    obsidian: {
      100: '#E8E6E3',
      200: '#B8B4AF',
      300: '#8A857F',
      400: '#5D5A55',
      500: '#3D3B38',
    },
    champagne: {
      100: '#F5E6C8',
      200: '#E8D4A8',
      300: '#D4BA7A',
      400: '#B8985A',
      500: '#8A733D',
    },
    line: 'rgba(245, 230, 200, 0.12)',
    lineStrong: 'rgba(245, 230, 200, 0.25)',
  },
  fonts: {
    display: "'Fraunces', 'Cormorant Garamond', Georgia, serif",
    body: "'Inter Tight', 'Geist', system-ui, sans-serif",
    mono: "'Geist Mono', 'JetBrains Mono', monospace",
  },
  spacing: {
    xs: 'clamp(8px, 1.5vw, 12px)',
    sm: 'clamp(16px, 2vw, 24px)',
    md: 'clamp(32px, 4vw, 48px)',
    lg: 'clamp(64px, 8vw, 96px)',
    xl: 'clamp(128px, 12vw, 192px)',
  },
  breakpoints: { sm: 390, md: 768, lg: 1024, xl: 1440 },
  containerMax: 1440,
  headerHeight: 80,
} as const;