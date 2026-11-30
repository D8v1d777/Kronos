import { render, screen, cleanup } from '@testing-library/react';
import { KronosCrown } from '../three/KronosCrown';

describe('KronosCrown', () => {
  afterEach(() => {
    cleanup();
  });

  test('mounts and unmounts without error', () => {
    const { unmount } = render(<KronosCrown aria-label="Test crown" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  test('renders container div with img role', () => {
    render(<KronosCrown />);
    const container = screen.getByRole('img');
    expect(container).toBeInstanceOf(HTMLDivElement);
  });

  test('applies custom className', () => {
    const { container } = render(<KronosCrown className="custom-class" />);
    const div = container.firstChild as HTMLElement;
    expect(div.classList.contains('custom-class')).toBe(true);
  });

  test('accepts morphProgress prop', () => {
    const { unmount } = render(<KronosCrown morphProgress={0.5} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  test('accepts quality prop', () => {
    const { unmount } = render(<KronosCrown quality="low" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });
});