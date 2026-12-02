const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false,
    args: [
      '--enable-webgl',
      '--use-gl=swiftshader',
      '--enable-gpu',
      '--disable-gpu-sandbox',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-angle=swiftshader',
    ]
  });
  const page = await browser.newPage();

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('CONSOLE ERROR:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('PAGE ERROR:', error.message);
  });

  // Capture failed requests
  page.on('requestfailed', request => {
    console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText);
  });

  // Capture responses
  page.on('response', response => {
    if (response.status() >= 400) {
      console.log('RESPONSE ERROR:', response.status(), response.url());
    }
  });

  try {
    console.log('Navigating to http://localhost:5174...');
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle', timeout: 30000 });

    // Wait for canvas elements
    await page.waitForTimeout(3000);

    // Check for canvas elements
    const canvases = await page.$$('canvas');
    console.log(`Found ${canvases.length} canvas elements`);

    for (let i = 0; i < canvases.length; i++) {
      const canvas = canvases[i];
      const boundingBox = await canvas.boundingBox();
      const isVisible = await canvas.isVisible();
      console.log(`Canvas ${i}: visible=${isVisible}, size=${boundingBox ? `${boundingBox.width}x${boundingBox.height}` : 'none'}`);

      // Check WebGL context
      const webglInfo = await canvas.evaluate(el => {
        const gl = el.getContext('webgl2') || el.getContext('webgl');
        if (!gl) return { error: 'No WebGL context' };
        return {
          vendor: gl.getParameter(gl.VENDOR),
          renderer: gl.getParameter(gl.RENDERER),
          version: gl.getParameter(gl.VERSION),
          shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
        };
      });
      console.log(`Canvas ${i} WebGL:`, webglInfo);
    }

    // Check for black screen (canvas with all black pixels)
    for (let i = 0; i < canvases.length; i++) {
      const canvas = canvases[i];
      const pixelData = await canvas.evaluate(el => {
        const ctx = el.getContext('2d');
        if (!ctx) return { error: 'No 2D context' };
        const w = el.width;
        const h = el.height;
        if (!w || !h) return { error: 'Zero dimensions' };
        const imageData = ctx.getImageData(0, 0, Math.min(w, 100), Math.min(h, 100));
        const data = imageData.data;
        let blackCount = 0;
        let totalPixels = 0;
        for (let j = 0; j < data.length; j += 4) {
          const r = data[j], g = data[j+1], b = data[j+2], a = data[j+3];
          if (a > 0 && r < 10 && g < 10 && b < 10) blackCount++;
          totalPixels++;
        }
        return { blackPercent: (blackCount / totalPixels * 100).toFixed(1), totalPixels, sampleSize: Math.min(w, 100) * Math.min(h, 100) };
      });
      console.log(`Canvas ${i} pixel analysis:`, pixelData);
    }

    // Check for specific elements
    const sections = await page.$$('section');
    console.log(`Found ${sections.length} sections`);

    // Screenshot for debugging
    await page.screenshot({ path: '/tmp/kronos-screenshot.png', fullPage: true });
    console.log('Screenshot saved to /tmp/kronos-screenshot.png');

  } catch (error) {
    console.log('NAVIGATION ERROR:', error.message);
  }

  await browser.close();
})();