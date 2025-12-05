/**
 * Login Step Definitions
 * 
 * This file connects Gherkin steps from login.feature to Page Object Model methods.
 * Each step definition matches a step in the feature file and calls the appropriate POM method.
 * 
 * Flow: Feature File → Step Definition → Page Object → Playwright → Browser
 */

const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const LoginPage = require('../pages/login.page');

// Get page from world (set in hooks)
let loginPage;

When('I navigate to the login page', async function () {
  loginPage = new LoginPage(this.page);
  await loginPage.navigate();
});

When('I enter username {string}', async function (username) {
  await loginPage.enterUsername(username);
});

When('I enter password {string}', async function (password) {
  await loginPage.enterPassword(password);
});

When('I click the login button', async function () {
  await loginPage.clickLoginButton();
});

Then('I should be redirected to the dashboard', async function () {
  await loginPage.verifyRedirectedToDashboard();
});

Then('I should see the welcome message {string}', async function (expectedMessage) {
  await loginPage.verifyWelcomeMessage(expectedMessage);
});

Then('I should remain on the login page', async function () {
  await loginPage.verifyOnLoginPage();
});

