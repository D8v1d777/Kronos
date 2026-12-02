// src/components/WebGLFallback.tsx
import { colorTokens } from '../lib/colorSystem';

interface WebGLFallbackProps {
  variant?: 'hero' | 'watch' | 'crown' | 'collection' | 'editorial';
  className?: string;
  'aria-label'?: string;
}

const gradients = {
  hero: `radial-gradient(ellipse at 50% 30%, ${colorTokens.gradient.heroStrong} 0%, ${colorTokens.background.primary} 60%)`,
  watch: `radial-gradient(ellipse at 45% 42%, ${colorTokens.metal.gold} 0%, ${colorTokens.text.secondary} 20%, ${colorTokens.background.tertiary} 45%, transparent 80%)`,
  crown: `radial-gradient(ellipse at 50% 40%, ${colorTokens.surface.glass} 0%, ${colorTokens.metal.platinum} 15%, ${colorTokens.text.muted} 35%, ${colorTokens.background.primary} 70%)`,
  collection: `radial-gradient(ellipse at 50% 50%, ${colorTokens.accent.goldLight} 0%, transparent 50%), ${colorTokens.background.primary}`,
  editorial: `linear-gradient(180deg, ${colorTokens.background.primary} 0%, ${colorTokens.background.tertiary} 50%, ${colorTokens.background.primary} 100%)`,
};

export function WebGLFallback({ variant = 'hero', className = '', 'aria-label': ariaLabel }: WebGLFallbackProps) {
  return (
    <div
      className={`webgl-fallback ${className}`}
      role="img"
      aria-label={ariaLabel}
      style={{
        width: '100%',
        height: '100%',
        background: gradients[variant],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}