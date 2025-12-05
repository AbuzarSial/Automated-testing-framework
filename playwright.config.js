/**
 * Playwright Configuration File
 * 
 * This file configures Playwright browser settings.
 * It's used by our page objects to launch browsers.
 */

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  // Test timeout (30 seconds)
  timeout: 30000,
  
  // Expect timeout (5 seconds for assertions)
  expect: {
    timeout: 5000
  },
  
  // Run tests in parallel
  fullyParallel: false,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests
  workers: 1,
  
  // Reporter configuration
  reporter: [
    ['html'],
    ['json', { outputFile: 'reports/playwright-report.json' }]
  ],
  
  // Shared settings for all projects
  use: {
    // Base URL for all tests
    baseURL: 'https://example.com', // Update this with your test URL
    
    // Browser context options
    viewport: { width: 1280, height: 720 },
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Take screenshot on failure
    screenshot: 'only-on-failure',
    
    // Record video on failure
    video: 'retain-on-failure',
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});


