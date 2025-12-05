# Setup and Usage Guide

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running Tests](#running-tests)
5. [Writing Tests](#writing-tests)
6. [Data Sources](#data-sources)
7. [Generating Reports](#generating-reports)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Node.js**: Version 16 or higher
  - Download from [nodejs.org](https://nodejs.org/)
  - Verify installation: `node --version`

- **npm**: Comes with Node.js
  - Verify installation: `npm --version`

- **Git**: For version control
  - Download from [git-scm.com](https://git-scm.com/)
  - Verify installation: `git --version`

### Optional Software

- **MySQL/PostgreSQL**: For database data source
- **Redis**: For Redis cache data source
- **Allure Commandline**: For report generation (installed via npm)

## Installation

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd SQE_final_project
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs:
- Playwright
- Cucumber.js
- Allure reporting
- Data source libraries (xlsx, csv-parser, mysql2, redis)

### Step 3: Install Playwright Browsers

```bash
# Install Chromium only (recommended for quick start)
npx playwright install chromium

# Or install all browsers
npx playwright install
```

### Step 4: Verify Installation

```bash
npm test -- --dry-run
```

This should show all scenarios without executing them.

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Application Base URL
BASE_URL=http://localhost:3000

# Database Configuration (Optional)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=testdb
DB_PORT=3306

# Redis Configuration (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### Cucumber Configuration

Edit `cucumber.config.js` to customize:
- Feature file paths
- Step definition paths
- Report formats
- World parameters (browser, timeout, etc.)

### Playwright Configuration

Edit `playwright.config.js` to customize:
- Browser settings
- Viewport size
- Timeouts
- Screenshot/video settings

## Running Tests

### Basic Commands

```bash
# Run all tests (headless mode)
npm test

# Run tests with visible browser
npm run test:headed

# Run tests in specific browser
npm run test:chrome    # Chromium
npm run test:firefox   # Firefox
npm run test:webkit    # WebKit (Safari)
```

### Running Specific Tests

```bash
# Run tests by tag
npm test -- --tags "@smoke"
npm test -- --tags "@login"
npm test -- --tags "not @skip"

# Run specific feature file
npm test -- features/login.feature

# Run specific scenario
npm test -- --name "Successful login"
```

### Running with Custom Parameters

```bash
# Custom browser and timeout
npm test -- --world-parameters '{"browser":"firefox","timeout":30000}'

# Custom base URL
BASE_URL=https://staging.example.com npm test
```

### Starting Test Server

If testing against local application:

```bash
# Terminal 1: Start server
npm run server

# Terminal 2: Run tests
npm test
```

## Writing Tests

### 1. Create Feature File

Create a new `.feature` file in `features/`:

```gherkin
Feature: User Registration
  As a new user
  I want to register an account
  So that I can access the application

  @registration @smoke
  Scenario: Successful registration
    Given I navigate to the application homepage
    When I navigate to the registration page
    And I fill in registration form with:
      | field          | value                |
      | firstName      | John                 |
      | lastName       | Doe                  |
      | email          | john@example.com     |
      | password       | SecurePass123!       |
      | confirmPassword| SecurePass123!       |
    And I accept the terms and conditions
    And I click the register button
    Then I should see a success message "Registration successful"
```

### 2. Create Step Definitions

Create step definitions in `step-definitions/`:

```javascript
const { When, Then } = require('@cucumber/cucumber');
const RegistrationPage = require('../pages/registration.page');

let registrationPage;

When('I navigate to the registration page', async function () {
  registrationPage = new RegistrationPage(this.page);
  await registrationPage.navigate();
});

When('I fill in registration form with:', async function (dataTable) {
  const formData = {};
  for (const row of dataTable.raw()) {
    const [field, value] = row;
    formData[field] = value;
  }
  await registrationPage.fillRegistrationForm(formData);
});
```

### 3. Create Page Object

Create page object in `pages/`:

```javascript
const BasePage = require('./base.page');

class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      firstNameInput: 'input[name="firstName"]',
      lastNameInput: 'input[name="lastName"]',
      emailInput: 'input[name="email"]',
      passwordInput: 'input[name="password"]',
      confirmPasswordInput: 'input[name="confirmPassword"]',
      termsCheckbox: 'input[name="terms"]',
      registerButton: 'button[type="submit"]'
    };
  }

  async navigate() {
    await this.navigateTo('/register');
    await this.waitForElement(this.locators.firstNameInput);
  }

  async fillRegistrationForm(formData) {
    if (formData.firstName) await this.type(this.locators.firstNameInput, formData.firstName);
    if (formData.lastName) await this.type(this.locators.lastNameInput, formData.lastName);
    if (formData.email) await this.type(this.locators.emailInput, formData.email);
    if (formData.password) await this.type(this.locators.passwordInput, formData.password);
    if (formData.confirmPassword) await this.type(this.locators.confirmPasswordInput, formData.confirmPassword);
  }
}

module.exports = RegistrationPage;
```

### 4. Data-Driven Testing with Scenario Outline

```gherkin
Scenario Outline: Registration with multiple data sets
  Given I navigate to the registration page
  When I fill in firstName "<firstName>"
  And I fill in email "<email>"
  And I fill in password "<password>"
  And I click the register button
  Then I should see "<expected_result>"

  Examples:
    | firstName | email              | password        | expected_result                    |
    | John      | john@example.com   | SecurePass123! | Registration successful            |
    | Jane      | jane@example.com   | SecurePass456! | Registration successful            |
    |           | invalid@example.com| SecurePass123! | Please fill in all required fields |
```

## Data Sources

### JSON Files

**Location**: `data/`

```javascript
const DataReader = require('./utils/dataReader');

// Read JSON file
const users = DataReader.readJSON('test-users.json');

// Get specific user type
const validUsers = DataReader.getTestUsers('valid');
```

### CSV Files

```javascript
// Read CSV file
const csvData = await DataReader.readCSV('test-data.csv');

// Use in test
for (const row of csvData) {
  await loginPage.login(row.username, row.password);
}
```

### Excel Files

```javascript
// Read Excel file
const excelData = DataReader.readExcel('test-data.xlsx', 'Sheet1');

// Or read specific sheet
const users = DataReader.readExcel('test-data.xlsx', 'Users');
```

### Database

**Setup**:
1. Install MySQL/PostgreSQL
2. Create database and table
3. Configure `.env` with database credentials

```javascript
// Read from database
const users = await DataReader.readFromDB('SELECT * FROM users WHERE active = 1');

// Use in test
for (const user of users) {
  await loginPage.login(user.username, user.password);
}
```

### Redis

**Setup**:
1. Install Redis
2. Configure `.env` with Redis credentials

```javascript
// Read from Redis
const userData = await DataReader.readFromRedis('user:123');

// Use in test
await loginPage.login(userData.username, userData.password);
```

## Generating Reports

### Generate Allure Report

```bash
npm run report:generate
```

### View Report

```bash
# Open in browser
npm run report:open

# Or serve (auto-opens)
npm run report:serve
```

### Report Location

- **Results**: `reports/allure-results/`
- **Report**: `reports/allure-report/`
- **Screenshots**: `reports/screenshots/`
- **Videos**: `reports/videos/`

## Troubleshooting

### Common Issues

#### 1. Tests Not Running

**Problem**: `0 scenarios, 0 steps`

**Solution**:
- Check feature file syntax
- Verify step definitions match feature steps
- Ensure `cucumber.config.js` points to correct paths

#### 2. Browser Not Found

**Problem**: `Executable doesn't exist`

**Solution**:
```bash
npx playwright install
```

#### 3. Connection Refused

**Problem**: `ERR_CONNECTION_REFUSED`

**Solution**:
- Ensure test server is running: `npm run server`
- Check `BASE_URL` in `.env`
- Verify server is accessible

#### 4. Element Not Found

**Problem**: `Timeout waiting for selector`

**Solution**:
- Increase timeout in `base.page.js`
- Verify selector is correct
- Check if element is visible (not hidden)
- Add `waitForLoadState('networkidle')` before interaction

#### 5. Data Source Errors

**Problem**: Database/Redis connection failed

**Solution**:
- Verify service is running
- Check credentials in `.env`
- Ensure network connectivity
- Check if dependencies are installed

### Debug Mode

Run tests with verbose logging:

```bash
DEBUG=pw:api npm test
```

### Screenshots on Failure

Screenshots are automatically saved to `reports/screenshots/` on test failure.

### Video Recordings

Videos are saved to `reports/videos/` for failed scenarios.

## Next Steps

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) for framework structure
2. Read [DESIGN_PATTERNS.md](./DESIGN_PATTERNS.md) for design decisions
3. Review example tests in `features/`
4. Customize for your application

## Support

For issues or questions:
1. Check [Troubleshooting](#troubleshooting) section
2. Review existing issues on GitHub
3. Create new issue with bug report template

