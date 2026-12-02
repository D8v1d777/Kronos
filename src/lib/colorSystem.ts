// src/lib/colorSystem.ts - Premium Horology Color System
// Inspired by high-end luxury watch brands (Patek, RM, Lando Norris aesthetic)

export const colorTokens = {
  // Deep carbon blacks - true OLED black for premium feel
  background: {
    primary: '#030303',           // True black - OLED perfect
    secondary: '#0A0A0A',         // Raised surface - subtle elevation
    tertiary: '#141414',          // Card backgrounds
    quaternary: '#1C1C1C',        // Deep cards, modals
    inverse: '#FAF8F5',           // Warm ivory for light mode
    carbon: '#0D0D0D',            // Carbon fiber base
    carbonLight: '#1A1A1A',       // Carbon fiber highlight
  },
  surface: {
    elevated: '#0E0E0E',
    pressed: '#181818',
    overlay: 'rgba(3,3,3,0.92)',
    glass: 'rgba(250,248,245,0.03)',
    glassStrong: 'rgba(250,248,245,0.06)',
    glassBorder: 'rgba(250,248,245,0.08)',
  },
  text: {
    primary: '#FAF8F5',           // Warm ivory - easy on eyes
    secondary: '#D4D0C8',         // Muted platinum
    tertiary: '#A8A4A0',          // Subtle text
    muted: '#807C78',             // Disabled/muted
    inverse: '#030303',           // On accent
    accent: '#E8D4A8',            // Champagne gold
    accentStrong: '#D4BA7A',      // Strong gold
    accentMuted: '#B8985A',       // Muted gold
    link: '#E8D4A8',              // Link color
    linkHover: '#FFE8B8',         // Link hover
  },
  // Premium metal palette - the heart of horology
  metal: {
    // Gold family
    gold: '#D4BA7A',              // Classic champagne gold
    goldLight: '#E8D4A8',         // Light champagne
    goldDark: '#B8985A',          // Deep gold
    goldRose: '#E8B4A0',          // Rose gold
    goldWhite: '#F5F0E8',         // White gold / platinum bright

    // Platinum family
    platinum: '#B8B4AF',          // Brushed platinum
    platinumLight: '#E8E6E3',     // Polished platinum
    platinumDark: '#8A857F',      // Dark platinum
    platinumMatte: '#9E9A95',     // Matte platinum

    // Steel family
    steel: '#C9C4BB',             // Polished steel
    steelLight: '#E0DDD8',        // Bright steel
    steelDark: '#9E9A95',         // Brushed steel
    steelBlue: '#8AA8C8',         // Blued steel

    // Titanium family
    titanium: '#A8A4A0',          // Brushed titanium
    titaniumLight: '#C8C4C0',     // Polished titanium
    titaniumDark: '#787470',      // Dark titanium
    titaniumDLC: '#1A1A1A',       // DLC coated

    // Carbon family
    carbon: '#0D0D0D',            // Carbon fiber
    carbonLight: '#1A1A1A',       // Carbon highlight
    carbonWeave: '#2D2D2D',       // Carbon weave pattern

    // Ceramic
    ceramic: '#0A0A0A',           // Black ceramic
    ceramicWhite: '#F5F0E8',      // White ceramic
    ceramicGrey: '#3D3D3D',       // Grey ceramic
  },
  // Accent colors - purposeful, not decorative
  accent: {
    // Primary brand gold
    gold: '#D4BA7A',
    goldLight: '#E8D4A8',
    goldDark: '#B8985A',

    // Functional accents
    blue: '#1E3A5F',              // Deep sapphire - trust, precision
    blueLight: '#2E5A8F',         // Lighter sapphire
    blueElectric: '#00D4FF',      // Electric blue - tech, data
    blueElectricMuted: '#00A8CC', // Muted electric

    red: '#6B2D3A',               // Burgundy - passion, heritage
    redLight: '#8B3D4D',          // Lighter burgundy
    copper: '#B87333',            // Copper - warmth, conductivity

    green: '#1A5C4A',             // Emerald - growth, balance
    greenLight: '#2A7C5A',        // Lighter emerald
    greenNeon: '#00E676',         // Neon green - health, live data

    orange: '#C87000',            // Amber - caution, warmth
    purple: '#4A2E6B',            // Amethyst - luxury, rarity
  },
  border: {
    subtle: 'rgba(212,186,122,0.06)',
    default: 'rgba(212,186,122,0.12)',
    strong: 'rgba(212,186,122,0.25)',
    focus: '#E8D4A8',
    error: '#FF1744',
    success: '#00C853',
    glass: 'rgba(250,248,245,0.08)',
    glassStrong: 'rgba(250,248,245,0.15)',
  },
  shadow: {
    ambient: '0 1px 3px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.3)',
    elevated: '0 4px 12px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)',
    high: '0 8px 32px rgba(0,0,0,0.6), 0 4px 8px rgba(0,0,0,0.4)',
    modal: '0 16px 48px rgba(0,0,0,0.7), 0 8px 16px rgba(0,0,0,0.5)',
    glow: '0 0 40px rgba(212,186,122,0.12)',
    glowStrong: '0 0 80px rgba(212,186,122,0.18)',
    inner: 'inset 0 1px 0 rgba(250,248,245,0.04)',
    innerStrong: 'inset 0 2px 4px rgba(0,0,0,0.3)',
    colored: '0 0 30px rgba(212,186,122,0.15)',
  },
  gradient: {
    // Metal gradients for 3D materials
    gold: 'linear-gradient(135deg, #E8D4A8 0%, #D4BA7A 35%, #B8985A 65%, #8A733D 100%)',
    goldRadial: 'radial-gradient(ellipse at 30% 30%, #E8D4A8 0%, #D4BA7A 40%, #B8985A 70%, #8A733D 100%)',
    platinum: 'linear-gradient(135deg, #E8E6E3 0%, #B8B4AF 40%, #8A857F 70%, #5D5A55 100%)',
    platinumRadial: 'radial-gradient(ellipse at 30% 30%, #E8E6E3 0%, #B8B4AF 40%, #8A857F 70%, #5D5A55 100%)',
    steel: 'linear-gradient(135deg, #E0DDD8 0%, #C9C4BB 40%, #9E9A95 70%, #787470 100%)',
    titanium: 'linear-gradient(135deg, #C8C4C0 0%, #A8A4A0 40%, #787470 70%, #4D4A48 100%)',
    carbon: 'linear-gradient(135deg, #1A1A1A 0%, #0D0D0D 50%, #030303 100%)',
    carbonRadial: 'radial-gradient(ellipse at center, #1A1A1A 0%, #0D0D0D 60%, #030303 100%)',

    // UI gradients
    hero: 'radial-gradient(ellipse at 50% 25%, rgba(212,186,122,0.08) 0%, transparent 60%), radial-gradient(ellipse at 85% 85%, rgba(14,14,14,0.5) 0%, transparent 50%)',
    heroStrong: 'radial-gradient(ellipse at 50% 30%, rgba(212,186,122,0.12) 0%, transparent 55%), radial-gradient(ellipse at 80% 80%, rgba(14,14,14,0.6) 0%, transparent 45%)',
    card: 'linear-gradient(180deg, rgba(250,248,245,0.02) 0%, rgba(250,248,245,0.005) 100%)',
    cardHover: 'linear-gradient(180deg, rgba(250,248,245,0.04) 0%, rgba(250,248,245,0.01) 100%)',
    button: 'linear-gradient(135deg, #E8D4A8 0%, #D4BA7A 100%)',
    buttonHover: 'linear-gradient(135deg, #FFE8B8 0%, #E8D4A8 100%)',
    buttonActive: 'linear-gradient(135deg, #D4BA7A 0%, #B8985A 100%)',

    // Text gradients
    textGold: 'linear-gradient(135deg, #FAF8F5 0%, #E8D4A8 50%, #D4BA7A 100%)',
    textPlatinum: 'linear-gradient(135deg, #FAF8F5 0%, #E8E6E3 50%, #B8B4AF 100%)',
  },
  semantic: {
    success: '#00C853',
    successLight: '#69F0AE',
    successDark: '#009624',
    warning: '#FFD600',
    warningLight: '#FFEA69',
    warningDark: '#C49A2A',
    error: '#FF1744',
    errorLight: '#FF6B7A',
    errorDark: '#C4001B',
    info: '#00D4FF',
    infoLight: '#69E8FF',
    infoDark: '#00A8CC',
  },
  // Opacity tokens for consistent transparency
  opacity: {
    disabled: 0.38,
    hover: 0.08,
    focus: 0.12,
    pressed: 0.16,
    overlay: 0.92,
    glass: 0.03,
    glassStrong: 0.06,
    backdrop: 0.85,
  },
} as const;

export type ColorTokens = typeof colorTokens;

// CSS Variable Generator
export function generateCSSVariables(): Record<string, string> {
  const cssVars: Record<string, string> = {};

  function flatten(obj: Record<string, unknown>, prefix = ''): void {
    for (const [key, value] of Object.entries(obj)) {
      const cssKey = prefix ? `${prefix}-${key}` : key;
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        flatten(value as Record<string, unknown>, cssKey);
      } else {
        cssVars[`--color-${cssKey}`] = String(value);
      }
    }
  }

  flatten(colorTokens);
  return cssVars;
}