import { designTokens } from './designTokens';

test('exports obsidian and champagne color ramps', () => {
  expect(designTokens.colors.obsidian[100]).toBe('#E8E6E3');
  expect(designTokens.colors.champagne[300]).toBe('#D4BA7A');
  expect(designTokens.colors.bg).toBe('#050608');
});

test('exports font stacks', () => {
  expect(designTokens.fonts.display).toContain('Fraunces');
  expect(designTokens.fonts.body).toContain('Inter Tight');
  expect(designTokens.fonts.mono).toContain('Geist Mono');
});