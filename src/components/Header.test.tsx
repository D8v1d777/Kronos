import { render, screen } from '@testing-library/react';
import { Header } from './Header';

test('renders wordmark and navigation links', () => {
  render(<Header />);
  expect(screen.getByText('KRONOS')).toBeInTheDocument();
  expect(screen.getByText('TIMEPIECE')).toBeInTheDocument();
  expect(screen.getByText('ENGINEERING')).toBeInTheDocument();
  expect(screen.getByText('CRAFT')).toBeInTheDocument();
  expect(screen.getByText('LIFESTYLE')).toBeInTheDocument();
  expect(screen.getByText('CONFIGURE')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /reserve/i })).toBeInTheDocument();
});

test('CTA button has premium variant styling', () => {
  render(<Header />);
  const btn = screen.getByRole('button', { name: /reserve/i });
  expect(btn).toHaveClass('btn--premium');
});