const { chromium } = require('playwright');

const urls = [
  { width: 390, height: 844, name: 'mobile-390' },
  { width: 768, height: 1024, name: 'tablet-768' },
  { width: 1440, height: 900, name: 'desktop-1440' },
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  for (const vp of urls) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5177', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Wait for canvas to render
    await page.waitForTimeout(3000);
    
    // Scroll to trigger animations
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1000);
    
    await page.screenshot({ 
      path: `screenshot-${vp.name}.png`, 
      fullPage: true 
    });
    console.log(`✓ Screenshot saved: screenshot-${vp.name}.png`);
    await page.close();
  }
  
  await browser.close();
  console.log('All screenshots captured!');
}

run().catch(console.error);
