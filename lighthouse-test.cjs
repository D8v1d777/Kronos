const { chromium } = require('playwright');
const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');

(async () => {
  // Launch Chrome using Playwright's chromium
  const chrome = await chromeLauncher.launch({
    chromePath: require('playwright').chromium.executablePath(),
    chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox'],
  });
  
  const options = {
    logLevel: 'info',
    output: 'json',
    onlyCategories: ['performance', 'accessibility'],
    port: chrome.port,
  };
  
  const runnerResult = await lighthouse.default('http://localhost:5173', options);
  
  const report = runnerResult.lhr;
  console.log('Performance:', Math.round(report.categories.performance.score * 100));
  console.log('Accessibility:', Math.round(report.categories.accessibility.score * 100));
  
  await chrome.kill();
})();
