/**
 * Form Step Definitions
 * 
 * Connects form.feature steps to FormPage methods.
 * Handles data tables and scenario outlines for data-driven testing.
 */

const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const FormPage = require('../pages/form.page');

let formPage;

When('I navigate to the contact page', async function () {
  console.log('[Form Steps] Navigating to contact page...');
  
  formPage = new FormPage(this.page);
  
  try {
    await formPage.navigateToContact();
    console.log('[Form Steps] Successfully navigated to contact page');
  } catch (error) {
    console.error('[Form Steps] Failed to navigate to contact page:', error.message);
    throw error;
  }
});

When('I navigate to the registration page', async function () {
  console.log('[Form Steps] Navigating to registration page...');
  
  formPage = new FormPage(this.page);
  
  try {
    await formPage.navigateToRegistration();
    console.log('[Form Steps] Successfully navigated to registration page');
  } catch (error) {
    console.error('[Form Steps] Failed to navigate to registration page:', error.message);
    throw error;
  }
});

When('I fill in the contact form with:', async function (dataTable) {
  console.log('[Form Steps] Filling contact form with data table...');
  
  // Convert Cucumber data table to object
  // Use hashes() to get array of objects (skips header row automatically)
  const rows = dataTable.hashes();
  const formData = {};
  
  // Process each row and merge into formData object
  for (const row of rows) {
    const field = row.field;
    const value = row.value;
    if (field && field.trim() && value !== undefined) {
      formData[field.trim()] = value.trim();
    }
  }
  
  console.log('[Form Steps] Form data:', JSON.stringify(formData));
  
  try {
    // Ensure form page is initialized
    if (!formPage) {
      formPage = new FormPage(this.page);
    }
    
    // Wait for page to be ready
    await this.page.waitForLoadState('networkidle');
    
    await formPage.fillContactForm(formData);
    console.log('[Form Steps] Successfully filled contact form');
  } catch (error) {
    console.error('[Form Steps] Failed to fill contact form:', error.message);
    throw error;
  }
});

When('I fill in registration form with:', async function (dataTable) {
  console.log('[Form Steps] Filling registration form with data table...');
  
  // Convert Cucumber data table to object
  // Use hashes() to get array of objects (skips header row automatically)
  const rows = dataTable.hashes();
  const formData = {};
  
  // Process each row and merge into formData object
  for (const row of rows) {
    const field = row.field;
    const value = row.value;
    if (field && field.trim() && value !== undefined) {
      formData[field.trim()] = value.trim();
    }
  }
  
  console.log('[Form Steps] Form data:', JSON.stringify(formData));
  
  try {
    // Ensure form page is initialized
    if (!formPage) {
      formPage = new FormPage(this.page);
    }
    
    // Wait for page to be ready
    await this.page.waitForLoadState('networkidle');
    
    await formPage.fillRegistrationForm(formData);
    console.log('[Form Steps] Successfully filled registration form');
  } catch (error) {
    console.error('[Form Steps] Failed to fill registration form:', error.message);
    throw error;
  }
});

When('I fill in name {string}', async function (name) {
  console.log(`[Form Steps] Filling name field: ${name}`);
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.fillInField('name', name);
});

When('I fill in email {string}', async function (email) {
  console.log(`[Form Steps] Filling email field: ${email}`);
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.fillInField('email', email);
});

When('I fill in subject {string}', async function (subject) {
  console.log(`[Form Steps] Filling subject field: ${subject}`);
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.fillInField('subject', subject);
});

When('I fill in message {string}', async function (message) {
  console.log(`[Form Steps] Filling message field: ${message}`);
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.fillInField('message', message);
});

When('I click the submit button', async function () {
  console.log('[Form Steps] Clicking submit button...');
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.clickSubmitButton();
  
  // Wait for form submission to complete
  await this.page.waitForLoadState('networkidle');
  console.log('[Form Steps] Submit button clicked');
});

When('I click the register button', async function () {
  console.log('[Form Steps] Clicking register button...');
  
  if (!formPage) {
    formPage = new FormPage(this.page);
  }
  
  await this.page.waitForLoadState('networkidle');
  await formPage.clickRegisterButton();
  
  // Wait for form submission to complete
  await this.page.waitForLoadState('networkidle');
  console.log('[Form Steps] Register button clicked');
});

When('I accept the terms and conditions', async function () {
  await formPage.acceptTermsAndConditions();
});

Then('I should see a success message {string}', async function (expectedMessage) {
  await formPage.verifySuccessMessage(expectedMessage);
});

Then('I should see validation errors for required fields', async function () {
  await formPage.verifyValidationErrorsForRequiredFields();
});

Then('I should remain on the contact page', async function () {
  await formPage.verifyOnFormPage();
});

Then('the form should be cleared', async function () {
  await formPage.verifyFormCleared();
});

Then('I should be redirected to the login page', async function () {
  await formPage.verifyRedirectedToLogin();
});

