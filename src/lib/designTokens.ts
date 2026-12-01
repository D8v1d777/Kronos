// src/lib/designTokens.ts (aggregate exports)
import { colorTokens } from './colorSystem';
import { typographyTokens } from './typography';

export { colorTokens };
export { typographyTokens };

export const spacingTokens = {
  xs: 'clamp(4px, 1vw, 8px)',
  sm: 'clamp(8px, 1.5vw, 16px)',
  md: 'clamp(16px, 3vw, 32px)',
  lg: 'clamp(32px, 5vw, 64px)',
  xl: 'clamp(64px, 8vw, 128px)',
  xxl: 'clamp(128px, 12vw, 256px)',
  container: 'clamp(24px, 5vw, 80px)',
  containerMax: '1440px',
} as const;

export const motionTokens = {
  duration: {
    instant: '50ms',
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
    cinematic: '800ms',
    epic: '1200ms',
  },
  easing: {
    standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
    entrance: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  spring: {
    gentle: { stiffness: 120, damping: 18, mass: 1 },
    standard: { stiffness: 180, damping: 20, mass: 1 },
    bouncy: { stiffness: 280, damping: 18, mass: 1 },
    stiff: { stiffness: 400, damping: 25, mass: 1 },
  },
} as const;

export const breakpointTokens = {
  xs: '360px',
  sm: '480px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1440px',
  xxxl: '1920px',
} as const;

export type SpacingTokens = typeof spacingTokens;
export type MotionTokens = typeof motionTokens;
export type BreakpointTokens = typeof breakpointTokens;

// CSS variable generator for styles.css
export function generateCSSVariables(): string {
  const vars: string[] = [':root {'];

  // Colors
  Object.entries(flattenObject(colorTokens)).forEach(([key, value]) => {
    vars.push(`  --color-${kebabCase(key)}: ${value};`);
  });

  // Spacing
  Object.entries(spacingTokens).forEach(([key, value]) => {
    vars.push(`  --space-${key}: ${value};`);
  });

  // Typography
  Object.entries(typographyTokens.scale).forEach(([key, value]) => {
    if (typeof value === 'object') {
      Object.entries(value).forEach(([prop, val]) => {
        vars.push(`  --typo-${kebabCase(key)}-${kebabCase(prop)}: ${val};`);
      });
    }
  });

  // Font families
  Object.entries(typographyTokens.fontFamilies).forEach(([key, value]) => {
    vars.push(`  --font-${key}: ${value.join(', ')};`);
  });

  // Motion
  Object.entries(motionTokens.duration).forEach(([key, value]) => {
    vars.push(`  --duration-${key}: ${value};`);
  });
  Object.entries(motionTokens.easing).forEach(([key, value]) => {
    vars.push(`  --easing-${key}: ${value};`);
  });

  // Breakpoints
  Object.entries(breakpointTokens).forEach(([key, value]) => {
    vars.push(`  --bp-${key}: ${value};`);
  });

  vars.push('}');
  return vars.join('\n');
}

function flattenObject(obj: any, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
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

function kebabCase(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}