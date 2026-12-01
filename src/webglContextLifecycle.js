/**
 * Bind WebGL context lifecycle events and return a disposer.
 * The loss event must be cancelled to allow the browser to restore the context.
 */
export function attachWebGLContextLifecycle(canvas, { onLost, onRestored }) {
  const handleLost = (event) => {
    event.preventDefault();
    onLost(event);
  };
  const handleRestored = () => onRestored();

  canvas.addEventListener("webglcontextlost", handleLost, false);
  canvas.addEventListener("webglcontextrestored", handleRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost, false);
    canvas.removeEventListener("webglcontextrestored", handleRestored, false);
  };
}
