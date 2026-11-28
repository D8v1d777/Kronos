import { render, screen, cleanup } from '@testing-library/react';
import { ChromeSculpture } from '../three/ChromeSculpture';

describe('ChromeSculpture', () => {
  afterEach(() => {
    cleanup();
  });

  test('mounts and unmounts without error', () => {
    const { unmount } = render(<ChromeSculpture aria-label="Test sculpture" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  test('renders container div with img role', () => {
    render(<ChromeSculpture />);
    const container = screen.getByRole('img');
    expect(container).toBeInstanceOf(HTMLDivElement);
  });

  test('applies custom className', () => {
    const { container } = render(<ChromeSculpture className="custom-class" />);
    const div = container.firstChild as HTMLElement;
    expect(div.classList.contains('custom-class')).toBe(true);
  });
});