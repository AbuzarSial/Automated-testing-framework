/**
 * Cucumber Hooks
 * 
 * Hooks run before/after scenarios to set up and tear down the test environment.
 * 
 * Why Hooks?
 * - Browser setup: Launch browser before tests
 * - Cleanup: Close browser after tests
 * - Screenshots: Capture screenshots on failure
 * - Allure integration: Attach screenshots and logs to reports
 */

const { Before, After, BeforeAll, AfterAll, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, firefox, webkit } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Set default timeout for all steps (30 seconds)
setDefaultTimeout(30 * 1000);

// Browser instance (shared across scenarios)
let browser;
let context;
let page;

/**
 * BeforeAll Hook
 * Runs once before all scenarios
 * Used for global setup (if needed)
 */
BeforeAll(async function () {
  console.log('🚀 Starting test execution...');
});

/**
 * Before Hook
 * Runs before each scenario
 * Sets up browser and page for each test
 */
Before(async function (scenario) {
  // Get browser type from world parameters (set in cucumber.config.js or CLI)
  const browserType = this.parameters?.browser || 'chromium';
  const headed = this.parameters?.headed || false;
  const slowMo = this.parameters?.slowMo || 0;

  // Select browser
  let browserLauncher;
  switch (browserType.toLowerCase()) {
    case 'firefox':
      browserLauncher = firefox;
      break;
    case 'webkit':
      browserLauncher = webkit;
      break;
    case 'chromium':
    default:
      browserLauncher = chromium;
      break;
  }

  // Launch browser
  browser = await browserLauncher.launch({
    headless: !headed,
    slowMo: slowMo
  });

  // Ensure reports directories exist
  const reportsDir = path.join(process.cwd(), 'reports');
  const videosDir = path.join(reportsDir, 'videos');
  const screenshotsDir = path.join(reportsDir, 'screenshots');
  
  [reportsDir, videosDir, screenshotsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  // Create browser context with optimized settings
  context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    // Record video for all scenarios (can be optimized to only record on failure)
    recordVideo: {
      dir: videosDir,
      size: { width: 1280, height: 720 }
    },
    // Additional context options for better reliability
    ignoreHTTPSErrors: true,
    // Accept downloads
    acceptDownloads: true
  });

  // Create new page
  page = await context.newPage();

  // Attach page to world (accessible in step definitions via this.page)
  this.page = page;
  this.browser = browser;
  this.context = context;

  // Set base URL if provided (default to localhost for test server)
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  this.baseUrl = baseUrl;

  console.log(`📝 Running scenario: ${scenario.pickle.name}`);
});

/**
 * After Hook
 * Runs after each scenario
 * Handles cleanup, screenshots, videos, and Allure attachments
 */
After(async function (scenario) {
  const scenarioName = scenario.pickle.name.replace(/[^a-zA-Z0-9]/g, '_');
  const timestamp = Date.now();
  
  // Take screenshot on failure and attach to Allure
  if (scenario.result.status === 'FAILED') {
    try {
      // Ensure screenshots directory exists
      const screenshotsDir = path.join(process.cwd(), 'reports', 'screenshots');
      if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
      }
      
      const screenshotPath = path.join(screenshotsDir, `${scenarioName}_${timestamp}.png`);
      await this.page.screenshot({
        path: screenshotPath,
        fullPage: true
      });

      // Screenshot is automatically attached to Allure via the formatter
      console.log(`❌ Scenario failed: ${scenario.pickle.name}`);
      console.log(`📸 Screenshot saved: ${screenshotPath}`);
    } catch (error) {
      console.error(`Failed to capture screenshot: ${error.message}`);
    }

    // Save page source on failure (for debugging)
    try {
      const pageSourcePath = path.join(process.cwd(), 'reports', 'screenshots', `${scenarioName}_${timestamp}.html`);
      const pageSource = await this.page.content();
      fs.writeFileSync(pageSourcePath, pageSource, 'utf8');
      
      // Page source saved for debugging (Allure formatter handles attachments automatically)
      console.log(`📄 Page source saved: ${pageSourcePath}`);
    } catch (error) {
      console.error(`Failed to save page source: ${error.message}`);
    }
  } else if (scenario.result.status === 'PASSED') {
    console.log(`✅ Scenario passed: ${scenario.pickle.name}`);
  }

  // Video is automatically saved by Playwright context and will be available in reports
  // Allure formatter handles video attachments automatically from the results directory
  if (scenario.result.status === 'FAILED' && this.context) {
    console.log(`📹 Video recording available in reports/videos/`);
  }

  // Close browser context and page
  try {
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  } catch (error) {
    console.error(`Error during browser cleanup: ${error.message}`);
  }
});

/**
 * AfterAll Hook
 * Runs once after all scenarios
 * Used for global cleanup (if needed)
 */
AfterAll(async function () {
  console.log('🏁 Test execution completed!');
});

