/**
 * Custom World
 * 
 * Cucumber World object - shared context across all step definitions.
 * This allows step definitions to share state (like page, browser, etc.)
 */

const { setWorldConstructor } = require('@cucumber/cucumber');

class CustomWorld {
  constructor({ parameters }) {
    // Store world parameters from cucumber.config.js
    this.parameters = parameters;
    
    // Will be set by hooks
    this.page = null;
    this.browser = null;
    this.context = null;
    this.baseUrl = process.env.BASE_URL || 'https://example.com';
  }
}

setWorldConstructor(CustomWorld);

