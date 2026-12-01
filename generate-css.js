// generate-css.js - Run with: node generate-css.js

const colorTokens = {
  background: { primary: '#050608', secondary: '#0A0C0F', tertiary: '#111317', inverse: '#F5F0E8' },
  surface: { elevated: '#0E1014', pressed: '#15181D', overlay: 'rgba(5,6,8,0.85)', glass: 'rgba(245,240,232,0.04)' },
  text: { primary: '#F5F0E8', secondary: '#C9C4BB', muted: '#8A857F', inverse: '#050608', accent: '#D4BA7A' },
  accent: { gold: '#D4BA7A', goldLight: '#E8D4A8', goldDark: '#B8985A', platinum: '#B8B4AF', platinumLight: '#E8E6E3', burgundy: '#6B2D3A', emerald: '#1A5C4A', sapphire: '#1E3A5F' },
  border: { subtle: 'rgba(212,186,122,0.08)', default: 'rgba(212,186,122,0.15)', strong: 'rgba(212,186,122,0.3)', focus: '#D4BA7A' },
  shadow: { ambient: '0 2px 8px rgba(0,0,0,0.4)', elevated: '0 8px 32px rgba(0,0,0,0.5)', glow: '0 0 40px rgba(212,186,122,0.15)', inner: 'inset 0 1px 0 rgba(245,240,232,0.05)' },
  metallic: { highlight: 'linear-gradient(135deg, #E8E6E3 0%, #D4BA7A 50%, #B8B4AF 100%)', reflection: 'rgba(245,240,232,0.1)', bevel: 'linear-gradient(180deg, #F5F0E8 0%, #D4BA7A 100%)' },
  semantic: { success: '#2E7D32', warning: '#C49A2A', error: '#C62828', info: '#1565C0' },
};

const typographyTokens = {
  fontFamilies: { display: ['Fraunces', 'Cormorant Garamond', 'Georgia', 'serif'], body: ['Inter Tight', 'Geist', 'system-ui', 'sans-serif'], mono: ['Geist Mono', 'JetBrains Mono', 'monospace'] },
  scale: {
    displayXl: { fontSize: 'clamp(4rem, 18vw, 14rem)', lineHeight: 0.9, letterSpacing: '-0.04em', fontWeight: 600 },
    displayLg: { fontSize: 'clamp(3rem, 12vw, 8rem)', lineHeight: 0.92, letterSpacing: '-0.03em', fontWeight: 600 },
    displayMd: { fontSize: 'clamp(2.5rem, 8vw, 5rem)', lineHeight: 0.95, letterSpacing: '-0.02em', fontWeight: 500 },
    displaySm: { fontSize: 'clamp(2rem, 6vw, 3.5rem)', lineHeight: 1.0, letterSpacing: '-0.01em', fontWeight: 500 },
    headingLg: { fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.01em', fontWeight: 500 },
    headingMd: { fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)', lineHeight: 1.2, letterSpacing: '0', fontWeight: 500 },
    headingSm: { fontSize: 'clamp(1rem, 1.5vw, 1.25rem)', lineHeight: 1.3, letterSpacing: '0', fontWeight: 500 },
    bodyLg: { fontSize: 'clamp(1.125rem, 1.25vw, 1.25rem)', lineHeight: 1.75, letterSpacing: '0', fontWeight: 400 },
    bodyMd: { fontSize: 'clamp(1rem, 1vw, 1.125rem)', lineHeight: 1.7, letterSpacing: '0', fontWeight: 400 },
    bodySm: { fontSize: 'clamp(0.875rem, 0.875vw, 1rem)', lineHeight: 1.6, letterSpacing: '0', fontWeight: 400 },
    caption: { fontSize: 'clamp(0.75rem, 0.75vw, 0.875rem)', lineHeight: 1.5, letterSpacing: '0.02em', fontWeight: 400 },
    micro: { fontSize: 'clamp(0.625rem, 0.6vw, 0.75rem)', lineHeight: 1.4, letterSpacing: '0.1em', fontWeight: 500, textTransform: 'uppercase' },
  },
};

const spacingTokens = { xs: 'clamp(4px, 1vw, 8px)', sm: 'clamp(8px, 1.5vw, 16px)', md: 'clamp(16px, 3vw, 32px)', lg: 'clamp(32px, 5vw, 64px)', xl: 'clamp(64px, 8vw, 128px)', xxl: 'clamp(128px, 12vw, 256px)', container: 'clamp(24px, 5vw, 80px)', containerMax: '1440px' };

const motionTokens = {
  duration: { instant: '50ms', fast: '150ms', normal: '300ms', slow: '500ms', cinematic: '800ms', epic: '1200ms' },
  easing: { standard: 'cubic-bezier(0.4, 0, 0.2, 1)', entrance: 'cubic-bezier(0.2, 0.7, 0.2, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)', spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)', elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)' },
  spring: { gentle: { stiffness: 120, damping: 18, mass: 1 }, standard: { stiffness: 180, damping: 20, mass: 1 }, bouncy: { stiffness: 280, damping: 18, mass: 1 }, stiff: { stiffness: 400, damping: 25, mass: 1 } },
};

const breakpointTokens = { xs: '360px', sm: '480px', md: '768px', lg: '1024px', xl: '1280px', xxl: '1440px', xxxl: '1920px' };

function flattenObject(obj, prefix = '') {
  const result = {};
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

function kebabCase(str) {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

const vars = [':root {'];

Object.entries(flattenObject(colorTokens)).forEach(([key, value]) => { vars.push(`  --color-${kebabCase(key)}: ${value};`); });
Object.entries(spacingTokens).forEach(([key, value]) => { vars.push(`  --space-${key}: ${value};`); });
Object.entries(typographyTokens.scale).forEach(([key, value]) => { if (typeof value === 'object') { Object.entries(value).forEach(([prop, val]) => { vars.push(`  --typo-${kebabCase(key)}-${kebabCase(prop)}: ${val};`); }); } });
Object.entries(typographyTokens.fontFamilies).forEach(([key, value]) => { vars.push(`  --font-${key}: ${value.join(', ')};`); });
Object.entries(motionTokens.duration).forEach(([key, value]) => { vars.push(`  --duration-${key}: ${value};`); });
Object.entries(motionTokens.easing).forEach(([key, value]) => { vars.push(`  --easing-${key}: ${value};`); });
Object.entries(breakpointTokens).forEach(([key, value]) => { vars.push(`  --bp-${key}: ${value};`); });

vars.push('}');
console.log(vars.join('\n'));