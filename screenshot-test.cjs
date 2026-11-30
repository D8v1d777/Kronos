const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  const widths = [390, 768, 1440];
  const height = 1000;
  
  for (const width of widths) {
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);
    
    // Check console errors
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', err => errors.push(err.message));
    
    // Check for horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    
    // Get FPS
    const fps = await page.evaluate(() => {
      return new Promise(resolve => {
        let frames = 0;
        let start = performance.now();
        function tick() {
          frames++;
          if (performance.now() - start < 1000) {
            requestAnimationFrame(tick);
          } else {
            resolve(frames);
          }
        }
        requestAnimationFrame(tick);
      });
    });
    
    await page.screenshot({ path: `/home/D/Kronos/screenshot-${width}.png`, fullPage: false });
    
    console.log(`Width: ${width}px`);
    console.log(`  Horizontal scroll: ${hasHorizontalScroll ? 'YES (BAD)' : 'NO'}`);
    console.log(`  FPS: ${fps}`);
    console.log(`  Console errors: ${errors.length > 0 ? errors.join(', ') : 'NONE'}`);
    console.log('');
  }
  
  await browser.close();
})();
