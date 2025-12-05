/**
 * Cucumber.js Configuration File
 * 
 * This file configures how Cucumber runs your tests.
 * It specifies:
 * - Where to find feature files
 * - Where to find step definitions
 * - What format to use for output
 * - How to handle failures
 */

module.exports = {
  // Path to feature files (Gherkin scenarios)
  // Cucumber.js will automatically look in 'features' directory if not specified
  // Explicitly specifying to ensure they are found
  paths: ['features/**/*.feature'],
  
  // Path to step definition files and support files
  require: [
    'support/world.js',           // Custom world setup
    'step-definitions/hooks.js',  // Hooks (must load before step definitions)
    'step-definitions/**/*.js'     // All step definitions
  ],
  
  // Format for console output
  format: [
    'progress-bar',                    // Shows progress in terminal
    'json:reports/cucumber-report.json', // JSON report for Allure
    'message:reports/cucumber-messages.ndjson', // Messages for Allure
    'allure-cucumberjs:reports/allure-results' // Allure results
  ],
  
  // Publish test results (for Allure)
  publishQuiet: true,
  
  // Fail fast - stop on first failure
  failFast: false,
  
  // Retry failed scenarios
  retry: 0,
  
  // World parameters (passed to step definitions)
  worldParameters: {
    browser: 'chromium',  // Default browser: chromium, firefox, webkit
    headed: false,        // Run in headless mode by default
    slowMo: 0,           // Slow down operations (milliseconds)
    timeout: 30000       // Default timeout (milliseconds)
  }
};


