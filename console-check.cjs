const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  const warnings = [];
  const requests = [];
  const failedRequests = [];

  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
    if (msg.type() === 'warning') warnings.push(msg.text());
  });

  page.on('requestfailed', request => {
    failedRequests.push({
      url: request.url(),
      failure: request.failure()?.errorText
    });
  });

  page.on('requestfinished', request => {
    try {
      const response = request.response();
      if (response && typeof response.status === 'function' && response.status() >= 400) {
        failedRequests.push({
          url: request.url(),
          status: response.status()
        });
      }
    } catch (e) {
      // Ignore response errors
    }
  });

  try {
    await page.goto('http://localhost:5174/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000); // Wait for animations and lazy loading

    // Scroll to trigger lazy-loaded images
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await page.waitForTimeout(2000);

    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1000);

  } catch (e) {
    errors.push(`Navigation error: ${e.message}`);
  }

  await browser.close();

  console.log('\n=== CONSOLE ERRORS ===');
  errors.forEach(e => console.log('❌', e));

  console.log('\n=== CONSOLE WARNINGS ===');
  warnings.forEach(w => console.log('⚠️', w));

  console.log('\n=== FAILED REQUESTS ===');
  failedRequests.forEach(r => console.log('🔴', r.url, r.status || r.failure));

  console.log('\n=== SUMMARY ===');
  console.log(`Errors: ${errors.length}`);
  console.log(`Warnings: ${warnings.length}`);
  console.log(`Failed requests: ${failedRequests.length}`);
})();