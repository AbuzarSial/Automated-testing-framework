/**
 * Common Step Definitions
 * 
 * Shared steps used across multiple features.
 * These steps are generic and can be used by any feature.
 */

const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

/**
 * Navigate to the application homepage
 * 
 * @step Given I navigate to the application homepage
 * @description Navigates to the base URL of the application
 * @throws {Error} If navigation fails or server is not accessible
 */
Given('I navigate to the application homepage', async function () {
  // Default to localhost:3000 if BASE_URL is not set
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  console.log(`[Common Steps] Navigating to homepage: ${baseUrl}`);
  
  try {
    // Navigate to homepage with proper error handling
    await this.page.goto(baseUrl, { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    // Wait for page to be fully loaded
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForLoadState('domcontentloaded');
    
    const currentUrl = this.page.url();
    const pageTitle = await this.page.title();
    
    console.log(`[Common Steps] Successfully navigated to homepage`);
    console.log(`[Common Steps] Current URL: ${currentUrl}`);
    console.log(`[Common Steps] Page title: ${pageTitle}`);
    
    // Verify we're on the correct page
    if (currentUrl.includes('example.com') && baseUrl !== 'https://example.com') {
      console.warn(`[Common Steps] WARNING: Still on example.com. Make sure your server is running at ${baseUrl}`);
    }
    
  } catch (error) {
    console.error(`[Common Steps] Failed to navigate to homepage: ${baseUrl}`);
    console.error(`[Common Steps] Error: ${error.message}`);
    
    // Provide helpful error message with troubleshooting steps
    if (error.message.includes('net::ERR_CONNECTION_REFUSED') || 
        error.message.includes('Navigation timeout') ||
        error.message.includes('ECONNREFUSED')) {
      const errorMsg = `Cannot connect to ${baseUrl}.\n` +
        `Please ensure:\n` +
        `1. Your application server is running (npm run server)\n` +
        `2. The server is accessible at ${baseUrl}\n` +
        `3. No firewall is blocking the connection\n` +
        `Error: ${error.message}`;
      throw new Error(errorMsg);
    }
    
    throw error;
  }
});

// Common validation error step - works for all pages
Then('I should see a validation error {string}', async function (expectedError) {
  // Try to find validation error on the page
  const validationSelectors = [
    '.validation-error',
    '.field-error',
    '.invalid-feedback',
    '[class*="error"]',
    '[role="alert"]'
  ];
  
  let found = false;
  for (const selector of validationSelectors) {
    try {
      const element = this.page.locator(selector).first();
      if (await element.isVisible({ timeout: 2000 })) {
        const text = await element.textContent();
        if (text && text.includes(expectedError)) {
          found = true;
          break;
        }
      }
    } catch (e) {
      // Continue to next selector
    }
  }
  
  if (!found) {
    // Fallback: check page body text
    const pageText = await this.page.textContent('body');
    expect(pageText).toContain(expectedError);
  }
});

// Common error message step - works for all pages
Then('I should see an error message {string}', async function (expectedError) {
  const errorSelectors = [
    '.error-message',
    '.alert-danger',
    '[role="alert"]',
    '.notification-error',
    '[data-testid="error"]'
  ];
  
  let found = false;
  for (const selector of errorSelectors) {
    try {
      const element = this.page.locator(selector).first();
      if (await element.isVisible({ timeout: 2000 })) {
        const text = await element.textContent();
        if (text && text.includes(expectedError)) {
          found = true;
          break;
        }
      }
    } catch (e) {
      // Continue to next selector
    }
  }
  
  if (!found) {
    // Fallback: check page body text
    const pageText = await this.page.textContent('body');
    expect(pageText).toContain(expectedError);
  }
});

// Generic "I should see" step - use with caution, prefer specific steps
Then('I should see {string}', async function (expectedText) {
  const pageText = await this.page.textContent('body');
  expect(pageText).toContain(expectedText);
});
