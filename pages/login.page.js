/**
 * Login Page Object Model
 * 
 * This class contains all locators and methods for the Login page.
 * It extends BasePage to inherit common methods.
 * 
 * Why Page Object Model?
 * - Centralized locators: If UI changes, update in one place
 * - Reusable methods: Write once, use in multiple tests
 * - Clean test code: Tests focus on behavior, not implementation
 */

const BasePage = require('./base.page');
const { expect } = require('@playwright/test');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Page URL
    this.url = '/login';
    
    // Locators - All selectors for login page elements
    // Using data-testid for better reliability (if available)
    // Fallback to CSS selectors
    this.locators = {
      usernameInput: 'input[name="username"], input[type="email"], input[id="username"], input[placeholder*="username" i], input[placeholder*="email" i]',
      passwordInput: 'input[name="password"], input[type="password"], input[id="password"]',
      loginButton: 'button[type="submit"], button:has-text("Login"), button:has-text("Sign In"), input[type="submit"][value*="Login" i]',
      welcomeMessage: '.welcome-message, [data-testid="welcome"], h1:has-text("Welcome"), .dashboard-title',
      errorMessage: '.error-message, .alert-danger, [role="alert"], .notification-error, [data-testid="error"]',
      validationError: '.validation-error, .field-error, .invalid-feedback, [class*="error"]',
      loginForm: 'form, [data-testid="login-form"]',
      forgotPasswordLink: 'a:has-text("Forgot"), a[href*="forgot"]',
      rememberMeCheckbox: 'input[type="checkbox"][name*="remember"], input[id*="remember"]'
    };
  }

  /**
   * Navigate to login page
   */
  async navigate() {
    await this.navigateTo(this.url);
    await this.waitForElement(this.locators.loginForm);
  }

  /**
   * Enter username/email
   * @param {string} username - Username or email to enter
   */
  async enterUsername(username) {
    await this.waitForElement(this.locators.usernameInput);
    await this.type(this.locators.usernameInput, username);
  }

  /**
   * Enter password
   * @param {string} password - Password to enter
   */
  async enterPassword(password) {
    await this.waitForElement(this.locators.passwordInput);
    await this.type(this.locators.passwordInput, password);
  }

  /**
   * Click login button
   */
  async clickLoginButton() {
    await this.waitForElement(this.locators.loginButton);
    await this.click(this.locators.loginButton);
    // Wait for navigation or error message
    await this.page.waitForTimeout(1000);
  }

  /**
   * Perform complete login action
   * @param {string} username - Username or email
   * @param {string} password - Password
   */
  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLoginButton();
  }

  /**
   * Verify welcome message is displayed
   * @param {string} expectedMessage - Expected welcome message text
   */
  async verifyWelcomeMessage(expectedMessage = 'Welcome') {
    // Wait for welcome message to be visible
    await this.page.waitForSelector(this.locators.welcomeMessage, { state: 'visible', timeout: 10000 });
    // Get text content and verify it contains the expected message (trim whitespace)
    const welcomeText = (await this.page.textContent(this.locators.welcomeMessage)).trim();
    expect(welcomeText).toContain(expectedMessage);
  }

  /**
   * Verify error message is displayed
   * @param {string} expectedError - Expected error message text
   */
  async verifyErrorMessage(expectedError) {
    await this.waitForElement(this.locators.errorMessage);
    await this.assertText(this.locators.errorMessage, expectedError);
  }

  /**
   * Verify validation error is displayed
   * @param {string} expectedError - Expected validation error text
   */
  async verifyValidationError(expectedError) {
    await this.waitForElement(this.locators.validationError);
    await this.assertText(this.locators.validationError, expectedError);
  }

  /**
   * Verify user is on login page
   */
  async verifyOnLoginPage() {
    await this.assertUrlContains('/login');
    await this.assertVisible(this.locators.loginForm);
  }

  /**
   * Verify user is redirected to dashboard
   */
  async verifyRedirectedToDashboard() {
    // Wait for navigation to dashboard with increased timeout
    await this.page.waitForURL('**/dashboard**', { timeout: 15000 });
    await this.page.waitForLoadState('networkidle');
    await this.assertUrlContains('/dashboard');
  }

  /**
   * Check if error message is visible
   * @returns {Promise<boolean>} True if error is visible
   */
  async isErrorMessageVisible() {
    return await this.isVisible(this.locators.errorMessage);
  }

  /**
   * Get error message text
   * @returns {Promise<string>} Error message text
   */
  async getErrorMessage() {
    if (await this.isErrorMessageVisible()) {
      return await this.getText(this.locators.errorMessage);
    }
    return '';
  }

  /**
   * Clear login form
   */
  async clearForm() {
    await this.page.fill(this.locators.usernameInput, '');
    await this.page.fill(this.locators.passwordInput, '');
  }
}

module.exports = LoginPage;

