/**
 * Browser Utility
 * 
 * This utility provides a centralized way to manage Playwright browsers.
 * It handles browser launch, context creation, and cleanup.
 */

const { chromium, firefox, webkit } = require('@playwright/test');

class BrowserManager {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
  }

  /**
   * Launch browser based on configuration
   * @param {Object} options - Browser options (browser type, headed mode, etc.)
   * @returns {Promise<void>}
   */
  async launch(options = {}) {
    const {
      browser = 'chromium',  // 'chromium', 'firefox', or 'webkit'
      headed = false,         // Show browser window
      slowMo = 0,            // Slow down operations
      timeout = 30000        // Timeout in milliseconds
    } = options;

    // Select browser type
    let browserType;
    switch (browser.toLowerCase()) {
      case 'firefox':
        browserType = firefox;
        break;
      case 'webkit':
        browserType = webkit;
        break;
      case 'chromium':
      default:
        browserType = chromium;
        break;
    }

    // Launch browser
    this.browser = await browserType.launch({
      headless: !headed,
      slowMo: slowMo,
      timeout: timeout
    });

    // Create browser context
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: {
        dir: 'reports/videos/',
        size: { width: 1280, height: 720 }
      }
    });

    // Create new page
    this.page = await this.context.newPage();

    return this.page;
  }

  /**
   * Get current page instance
   * @returns {Page}
   */
  getPage() {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }
    return this.page;
  }

  /**
   * Navigate to a URL
   * @param {string} url - URL to navigate to
   * @returns {Promise<void>}
   */
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }

  /**
   * Take screenshot
   * @param {string} filename - Screenshot filename
   * @returns {Promise<Buffer>}
   */
  async takeScreenshot(filename) {
    return await this.page.screenshot({
      path: `reports/screenshots/${filename}`,
      fullPage: true
    });
  }

  /**
   * Close browser and cleanup
   * @returns {Promise<void>}
   */
  async close() {
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
    this.browser = null;
    this.context = null;
    this.page = null;
  }
}

// Export singleton instance
module.exports = new BrowserManager();


