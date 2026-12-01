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