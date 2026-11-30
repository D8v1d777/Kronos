const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-gpu',
      '--disable-software-rasterizer',
      '--use-gl=swiftshader',
      '--enable-webgl',
      '--enable-webgl2',
      '--ignore-gpu-blocklist',
      '--use-angle=swiftshader',
    ]
  });
  const page = await browser.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  await page.goto('http://localhost:5181', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000); // Wait for Three.js to initialize

  // Check for canvas elements
  const canvases = await page.$$('canvas');
  console.log(`Canvas elements found: ${canvases.length}`);

  for (let i = 0; i < canvases.length; i++) {
    const canvas = canvases[i];
    const box = await canvas.boundingBox();
    const isVisible = await canvas.isVisible();
    console.log(`Canvas ${i}: visible=${isVisible}, size=${box?.width}x${box?.height}`);
  }

  // Check for WebGL context
  const webglInfo = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return { hasCanvas: false };
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return {
      hasCanvas: true,
      hasWebGL: !!gl,
      webglVersion: gl ? (canvas.getContext('webgl2') ? 'webgl2' : 'webgl1') : null,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      clientWidth: canvas.clientWidth,
      clientHeight: canvas.clientHeight,
    };
  });
  console.log('WebGL info:', JSON.stringify(webglInfo, null, 2));

  // Check for any Three.js objects
  const threeInfo = await page.evaluate(() => {
    // Check if THREE is available globally
    return {
      hasTHREE: typeof THREE !== 'undefined',
      hasGSAP: typeof gsap !== 'undefined',
      hasScrollTrigger: typeof ScrollTrigger !== 'undefined',
    };
  });
  console.log('Libraries:', JSON.stringify(threeInfo, null, 2));

  // Check page content
  const bodyHTML = await page.evaluate(() => document.body.innerHTML.substring(0, 5000));
  console.log('Body HTML (first 5000 chars):', bodyHTML);

  console.log('\nConsole errors:', errors);

  await browser.close();
})();