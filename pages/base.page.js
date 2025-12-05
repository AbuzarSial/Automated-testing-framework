/**
 * Base Page Object Model
 * 
 * This is the parent class for all page objects in the test automation framework.
 * It provides common methods and utilities that all page objects inherit.
 * 
 * @class BasePage
 * @description Abstract base class for all page objects following Page Object Model (POM) pattern
 * 
 * @example
 * class LoginPage extends BasePage {
 *   constructor(page) {
 *     super(page);
 *     this.locators = { usernameInput: 'input[name="username"]' };
 *   }
 * }
 * 
 * Design Principles:
 * - DRY (Don't Repeat Yourself): Common methods written once
 * - Consistency: All pages use the same methods for common actions
 * - Maintainability: Update common functionality in one place
 * - Inheritance: Child pages extend BasePage to inherit common functionality
 */

const { expect } = require('@playwright/test');

/**
 * Base Page Object Model Class
 * 
 * @class BasePage
 */
class BasePage {
  /**
   * Creates an instance of BasePage
   * 
   * @param {import('@playwright/test').Page} page - Playwright page instance
   * @constructor
   */
  constructor(page) {
    /**
     * @type {import('@playwright/test').Page}
     * @description Playwright page instance for browser interactions
     */
    this.page = page;
  }

  /**
   * Navigate to a URL (relative or absolute)
   * 
   * @param {string} url - The URL to navigate to (can be relative or absolute)
   * @returns {Promise<void>}
   * @throws {Error} If navigation fails
   * 
   * @example
   * await page.navigateTo('/login');
   * await page.navigateTo('https://example.com');
   */
  async navigateTo(url) {
    // If URL is relative (starts with /), prepend base URL
    if (url.startsWith('/')) {
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      url = baseUrl + url;
    }
    
    console.log(`[Navigation] Navigating to: ${url}`);
    
    try {
      await this.page.goto(url, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });
      
      // Wait for page to be fully loaded
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForLoadState('domcontentloaded');
      
      console.log(`[Navigation] Successfully navigated to: ${url}`);
      console.log(`[Navigation] Current URL: ${this.page.url()}`);
    } catch (error) {
      console.error(`[Navigation] Failed to navigate to ${url}:`, error.message);
      throw error;
    }
  }

  /**
   * Click on an element
   * 
   * @param {string} selector - CSS selector or locator
   * @returns {Promise<void>}
   * @throws {Error} If element is not found or not clickable
   * 
   * @example
   * await page.click('button[type="submit"]');
   */
  async click(selector) {
    console.log(`[Click] Clicking on: ${selector}`);
    
    // Wait for element to be visible before clicking
    await this.waitForElement(selector, 20000);
    await this.page.click(selector);
    
    // Wait for navigation or state change after click
    await this.page.waitForLoadState('networkidle');
    
    console.log(`[Click] Successfully clicked: ${selector}`);
  }

  /**
   * Type text into an input field
   * 
   * @param {string} selector - CSS selector or locator
   * @param {string} text - Text to type
   * @returns {Promise<void>}
   * @throws {Error} If element is not found or not editable
   * 
   * @example
   * await page.type('input[name="username"]', 'testuser');
   */
  async type(selector, text) {
    console.log(`[Type] Typing into: ${selector}`);
    
    // Wait for element to be visible before typing
    await this.waitForElement(selector, 20000);
    await this.page.fill(selector, text);
    
    console.log(`[Type] Successfully typed text into: ${selector}`);
  }

  /**
   * Get text content of an element
   * @param {string} selector - CSS selector or locator
   * @returns {Promise<string>} Text content
   */
  async getText(selector) {
    return await this.page.textContent(selector);
  }

  /**
   * Check if element is visible
   * @param {string} selector - CSS selector or locator
   * @returns {Promise<boolean>} True if visible
   */
  async isVisible(selector) {
    return await this.page.isVisible(selector);
  }

  /**
   * Wait for element to be visible
   * 
   * @param {string} selector - CSS selector or locator
   * @param {number} [timeout=20000] - Timeout in milliseconds (default: 20000ms)
   * @returns {Promise<void>}
   * @throws {Error} If element is not visible within timeout
   * 
   * @example
   * await page.waitForElement('form', 30000);
   */
  async waitForElement(selector, timeout = 20000) {
    console.log(`[Wait] Waiting for element: ${selector} (timeout: ${timeout}ms)`);
    
    try {
      await this.page.waitForSelector(selector, { 
        state: 'visible', 
        timeout 
      });
      console.log(`[Wait] Element found: ${selector}`);
    } catch (error) {
      console.error(`[Wait] Element not found: ${selector}`);
      console.error(`[Wait] Current URL: ${this.page.url()}`);
      
      // Try to get page content for debugging
      try {
        const bodyText = await this.page.textContent('body');
        console.log(`[Wait] Page body preview: ${bodyText.substring(0, 200)}...`);
      } catch (e) {
        console.error(`[Wait] Could not get page content`);
      }
      
      throw error;
    }
  }

  /**
   * Wait for element to be hidden
   * @param {string} selector - CSS selector or locator
   */
  async waitForElementHidden(selector) {
    await this.page.waitForSelector(selector, { state: 'hidden' });
  }

  /**
   * Get element count
   * @param {string} selector - CSS selector or locator
   * @returns {Promise<number>} Number of elements
   */
  async getElementCount(selector) {
    return await this.page.locator(selector).count();
  }

  /**
   * Assert text content matches expected value
   * @param {string} selector - CSS selector or locator
   * @param {string} expectedText - Expected text
   */
  async assertText(selector, expectedText) {
    const actualText = await this.getText(selector);
    expect(actualText).toContain(expectedText);
  }

  /**
   * Assert element is visible
   * @param {string} selector - CSS selector or locator
   */
  async assertVisible(selector) {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  /**
   * Assert element is not visible
   * @param {string} selector - CSS selector or locator
   */
  async assertNotVisible(selector) {
    await expect(this.page.locator(selector)).not.toBeVisible();
  }

  /**
   * Assert URL contains expected path
   * @param {string} expectedPath - Expected URL path
   */
  async assertUrlContains(expectedPath) {
    const currentUrl = this.page.url();
    expect(currentUrl).toContain(expectedPath);
  }

  /**
   * Take screenshot
   * @param {string} filename - Screenshot filename
   */
  async takeScreenshot(filename) {
    await this.page.screenshot({
      path: `reports/screenshots/${filename}`,
      fullPage: true
    });
  }

  /**
   * Wait for navigation
   */
  async waitForNavigation() {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get current URL
   * @returns {string} Current URL
   */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Press Enter key
   */
  async pressEnter() {
    await this.page.keyboard.press('Enter');
  }

  /**
   * Select option from dropdown
   * @param {string} selector - Dropdown selector
   * @param {string} value - Option value to select
   */
  async selectOption(selector, value) {
    await this.page.selectOption(selector, value);
  }

  /**
   * Check checkbox
   * @param {string} selector - Checkbox selector
   */
  async checkCheckbox(selector) {
    await this.page.check(selector);
  }

  /**
   * Uncheck checkbox
   * @param {string} selector - Checkbox selector
   */
  async uncheckCheckbox(selector) {
    await this.page.uncheck(selector);
  }
}

module.exports = BasePage;

