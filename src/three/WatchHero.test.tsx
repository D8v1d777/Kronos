import { render, screen, act } from '@testing-library/react';
import { WatchHero } from './WatchHero';
import { ThreeProvider } from './ThreeContext';

const renderWithProvider = (ui: React.ReactElement) => {
  return render(<ThreeProvider quality="low">{ui}</ThreeProvider>);
};

test('renders canvas container with fallback', () => {
  renderWithProvider(<WatchHero quality="low" />);
  const canvas = screen.getByRole('img', { name: /luxury smartwatch/i });
  expect(canvas).toBeInTheDocument();
});

test('exposes morphProgress prop for scroll control', () => {
  const { rerender } = renderWithProvider(<WatchHero quality="low" morphProgress={0.5} />);
  expect(screen.getByRole('img')).toBeInTheDocument();
  act(() => {
    rerender(<ThreeProvider quality="low"><WatchHero quality="low" morphProgress={1} /></ThreeProvider>);
  });
  expect(screen.getByRole('img')).toBeInTheDocument();
});