export type WebGLContextLifecycleCallbacks = {
  onLost: (event: Event) => void;
  onRestored: () => void;
};

export function attachWebGLContextLifecycle(
  canvas: HTMLCanvasElement,
  callbacks: WebGLContextLifecycleCallbacks
): () => void;
