import { render, screen, cleanup } from '@testing-library/react';
import { KronosCrown } from '../three/KronosCrown';
import { ThreeProvider } from '../three/ThreeContext';

const renderWithProvider = (ui: React.ReactElement) => {
  return render(<ThreeProvider quality="low">{ui}</ThreeProvider>);
};

describe('KronosCrown', () => {
  afterEach(() => {
    cleanup();
  });

  test('mounts and unmounts without error', () => {
    const { unmount } = renderWithProvider(<KronosCrown aria-label="Test crown" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  test('renders container with img role', () => {
    renderWithProvider(<KronosCrown />);
    const container = screen.getByRole('img');
    // In test environment, WebGL fails so fallback div is rendered
    expect(container).toBeInstanceOf(HTMLDivElement);
  });

  test('applies custom className', () => {
    const { container } = renderWithProvider(<KronosCrown className="custom-class" />);
    const canvas = container.firstChild as HTMLElement;
    expect(canvas.classList.contains('custom-class')).toBe(true);
  });

  test('accepts morphProgress prop', () => {
    const { unmount } = renderWithProvider(<KronosCrown morphProgress={0.5} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  test('accepts quality prop', () => {
    const { unmount } = renderWithProvider(<KronosCrown quality="low" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });
});