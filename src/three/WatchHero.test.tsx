import { render, screen } from '@testing-library/react';
import { WatchHero } from './WatchHero';

test('renders canvas container with fallback', () => {
  render(<WatchHero quality="low" />);
  const canvas = screen.getByRole('img', { name: /luxury smartwatch/i });
  expect(canvas).toBeInTheDocument();
});

test('exposes morphProgress prop for scroll control', () => {
  const { rerender } = render(<WatchHero quality="low" morphProgress={0.5} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  rerender(<WatchHero quality="low" morphProgress={1} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
});