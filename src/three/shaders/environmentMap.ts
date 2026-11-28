import * as THREE from 'three';

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep void background
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#030408');
  bg.addColorStop(0.2, '#06080e');
  bg.addColorStop(0.5, '#04050a');
  bg.addColorStop(0.8, '#070910');
  bg.addColorStop(1, '#020306');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 2048, 1024);

  // Key light - warm highlight strip
  const keyLight = ctx.createLinearGradient(400, 0, 800, 400);
  keyLight.addColorStop(0, 'rgba(255,248,230,0)');
  keyLight.addColorStop(0.3, 'rgba(255,248,230,0.35)');
  keyLight.addColorStop(0.5, 'rgba(255,250,240,0.65)');
  keyLight.addColorStop(0.7, 'rgba(255,248,230,0.35)');
  keyLight.addColorStop(1, 'rgba(255,248,230,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = keyLight;
  ctx.fillRect(400, 100, 400, 300);
  ctx.restore();

  // Fill light - cool side
  const fillLight = ctx.createLinearGradient(1400, 200, 1800, 600);
  fillLight.addColorStop(0, 'rgba(180,200,255,0)');
  fillLight.addColorStop(0.4, 'rgba(180,200,255,0.22)');
  fillLight.addColorStop(0.6, 'rgba(200,215,255,0.38)');
  fillLight.addColorStop(1, 'rgba(180,200,255,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = fillLight;
  ctx.fillRect(1400, 200, 400, 400);
  ctx.restore();

  // Rim light - top edge
  const rimLight = ctx.createLinearGradient(0, 0, 2048, 120);
  rimLight.addColorStop(0, 'rgba(255,255,255,0.15)');
  rimLight.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  rimLight.addColorStop(1, 'rgba(255,255,255,0.15)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = rimLight;
  ctx.fillRect(0, 0, 2048, 120);
  ctx.restore();

  // Accent - subtle spectral highlights
  const accents = [
    { x: 300, y: 300, color: 'rgba(120,180,255,0.18)', r: 180 },
    { x: 1700, y: 400, color: 'rgba(255,160,220,0.14)', r: 150 },
    { x: 1024, y: 800, color: 'rgba(100,255,200,0.12)', r: 200 },
    { x: 600, y: 750, color: 'rgba(255,220,100,0.10)', r: 140 },
  ];

  accents.forEach(({ x, y, color, r }) => {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  });

  // Ground reflection strip
  const ground = ctx.createLinearGradient(0, 850, 0, 1024);
  ground.addColorStop(0, 'rgba(255,255,255,0.08)');
  ground.addColorStop(0.3, 'rgba(200,220,255,0.06)');
  ground.addColorStop(1, 'rgba(10,10,20,0)');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 850, 2048, 174);

  // Vignette
  const vignette = ctx.createRadialGradient(1024, 512, 100, 1024, 512, 1200);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.6, 'rgba(0,0,0,0.15)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 2048, 1024);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const target = pmrem.fromEquirectangular(texture);
  texture.dispose();
  pmrem.dispose();

  return target.texture;
}

export function createFallbackEnvironment(): THREE.Texture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0a0c14');
  grad.addColorStop(0.3, '#1a2030');
  grad.addColorStop(0.5, '#2a3048');
  grad.addColorStop(0.7, '#1a2030');
  grad.addColorStop(1, '#0a0c14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return texture;
}