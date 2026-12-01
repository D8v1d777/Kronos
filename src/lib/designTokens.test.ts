import { describe, it, expect } from 'vitest';
import { colorTokens, typographyTokens, spacingTokens, motionTokens } from './designTokens';

describe('Design Tokens', () => {
  it('exports complete color palette with luxury horology semantics', () => {
    expect(colorTokens.background.primary).toBeDefined();
    expect(colorTokens.background.secondary).toBeDefined();
    expect(colorTokens.surface.elevated).toBeDefined();
    expect(colorTokens.surface.pressed).toBeDefined();
    expect(colorTokens.text.primary).toBeDefined();
    expect(colorTokens.text.secondary).toBeDefined();
    expect(colorTokens.text.muted).toBeDefined();
    expect(colorTokens.accent.gold).toBeDefined();
    expect(colorTokens.accent.platinum).toBeDefined();
    expect(colorTokens.accent.burgundy).toBeDefined();
    expect(colorTokens.accent.emerald).toBeDefined();
    expect(colorTokens.border.subtle).toBeDefined();
    expect(colorTokens.border.strong).toBeDefined();
    expect(colorTokens.shadow.ambient).toBeDefined();
    expect(colorTokens.shadow.elevated).toBeDefined();
    expect(colorTokens.metallic.highlight).toBeDefined();
  });

  it('exports typography scale with editorial display and body', () => {
    expect(typographyTokens.fontFamilies.display).toContain('Fraunces');
    expect(typographyTokens.fontFamilies.body).toContain('Inter Tight');
    expect(typographyTokens.fontFamilies.mono).toContain('Geist Mono');
    expect(typographyTokens.scale.displayXl).toBeDefined();
    expect(typographyTokens.scale.displayLg).toBeDefined();
    expect(typographyTokens.scale.displayMd).toBeDefined();
    expect(typographyTokens.scale.displaySm).toBeDefined();
    expect(typographyTokens.scale.headingLg).toBeDefined();
    expect(typographyTokens.scale.headingMd).toBeDefined();
    expect(typographyTokens.scale.headingSm).toBeDefined();
    expect(typographyTokens.scale.bodyLg).toBeDefined();
    expect(typographyTokens.scale.bodyMd).toBeDefined();
    expect(typographyTokens.scale.bodySm).toBeDefined();
    expect(typographyTokens.scale.caption).toBeDefined();
    expect(typographyTokens.scale.micro).toBeDefined();
  });

  it('exports spacing tokens with fluid clamp values', () => {
    expect(spacingTokens.xs).toMatch(/clamp/);
    expect(spacingTokens.sm).toMatch(/clamp/);
    expect(spacingTokens.md).toMatch(/clamp/);
    expect(spacingTokens.lg).toMatch(/clamp/);
    expect(spacingTokens.xl).toMatch(/clamp/);
  });

  it('exports motion tokens with spring and duration presets', () => {
    expect(motionTokens.duration.instant).toBe('50ms');
    expect(motionTokens.duration.fast).toBe('150ms');
    expect(motionTokens.duration.normal).toBe('300ms');
    expect(motionTokens.duration.slow).toBe('500ms');
    expect(motionTokens.duration.cinematic).toBe('800ms');
    expect(motionTokens.easing.standard).toBeDefined();
    expect(motionTokens.easing.entrance).toBeDefined();
    expect(motionTokens.easing.exit).toBeDefined();
    expect(motionTokens.spring.gentle).toBeDefined();
    expect(motionTokens.spring.bouncy).toBeDefined();
  });
});