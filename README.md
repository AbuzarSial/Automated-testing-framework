# Web UI Test Automation Framework

A complete, production-ready test automation framework built with **Playwright**, **Cucumber.js (BDD)**, **Allure Reporting**, and **Page Object Model** pattern.

## 🚀 Framework Stack

- **Playwright**: Modern browser automation with multi-browser support
- **Cucumber.js**: BDD framework for writing tests in Gherkin syntax
- **Allure**: Beautiful test reporting with screenshots and logs
- **Page Object Model**: Maintainable and reusable page interactions
- **Data-Driven Testing**: Support for JSON, CSV, Excel, Database, and Redis

## 📁 Project Structure

```
SQE_final_project/
├── features/              # Gherkin feature files (.feature)
│   ├── login.feature     # Login test scenarios
│   ├── search.feature    # Search test scenarios
│   └── form.feature      # Form submission scenarios
├── step-definitions/      # Step definition files (.js)
│   ├── hooks.js          # Before/after hooks
│   ├── common.steps.js   # Common step definitions
│   ├── login.steps.js    # Login step definitions
│   ├── search.steps.js   # Search step definitions
│   └── form.steps.js     # Form step definitions
├── pages/                 # Page Object Model classes (.js)
│   ├── base.page.js      # Base page class
│   ├── login.page.js     # Login page object
│   ├── search.page.js    # Search page object
│   └── form.page.js      # Form page object
├── data/                  # Test data files
│   ├── test-users.json   # User credentials (JSON)
│   ├── search-keywords.json # Search test data (JSON)
│   ├── form-data.json    # Form test data (JSON)
│   ├── test-data.csv     # Test data (CSV)
│   └── test-data.xlsx    # Test data (Excel)
├── utils/                 # Utility functions
│   ├── browser.js         # Browser management
│   └── dataReader.js      # Data source readers (JSON/CSV/Excel/DB/Redis)
├── support/               # Support files
│   └── world.js          # Custom Cucumber world
├── reports/               # Test reports
│   ├── allure-results/   # Allure raw results
│   ├── allure-report/    # Generated Allure reports
│   ├── screenshots/      # Test screenshots
│   └── videos/          # Test execution videos
├── cucumber.config.js     # Cucumber configuration
├── playwright.config.js   # Playwright configuration
├── .allurerc.json        # Allure configuration
├── .env.example          # Environment variables example
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm (comes with Node.js)

### Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npx playwright install chromium
   # Or install all browsers:
   npx playwright install
   ```

3. **Configure environment (optional):**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Verify installation:**
   ```bash
   npm test
   ```

## 🎯 Running Tests

### Run all tests (headless mode):
```bash
npm test
```

### Run tests in headed mode (see browser):
```bash
npm run test:headed
```

### Run tests in specific browser:
```bash
npm run test:chrome    # Chromium
npm run test:firefox   # Firefox
npm run test:webkit    # WebKit (Safari)
```

### Run specific scenarios by tags:
```bash
npm test -- --tags "@smoke"        # Run smoke tests
npm test -- --tags "@login"        # Run login tests
npm test -- --tags "not @skip"     # Run all except skipped
```

## 📊 Generating Reports

### Generate Allure report:
```bash
npm run report:generate
```

### Open Allure report in browser:
```bash
npm run report:open
```

### Serve Allure report (auto-opens):
```bash
npm run report:serve
```

## 📝 Data Sources

The framework supports multiple data sources for data-driven testing:

### 1. JSON Files
```javascript
const DataReader = require('./utils/dataReader');
const users = DataReader.getTestUsers('valid');
```

### 2. CSV Files
```javascript
const data = await DataReader.readCSV('test-data.csv');
```

### 3. Excel Files (.xlsx)
```javascript
const data = DataReader.readExcel('test-data.xlsx', 'Sheet1');
```

### 4. Database (MySQL/PostgreSQL)
```javascript
// Set environment variables: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
const data = await DataReader.readFromDB('SELECT * FROM users');
```

### 5. Redis Cache
```javascript
// Set environment variables: REDIS_HOST, REDIS_PORT
const data = await DataReader.readFromRedis('user:123');
```

## 📝 Writing Tests

### 1. Feature Files (Gherkin)
Create `.feature` files in the `features/` directory:

```gherkin
Feature: User Login
  Scenario: Successful login
    Given I navigate to the login page
    When I enter username "testuser@example.com"
    And I enter password "TestPassword123!"
    And I click the login button
    Then I should be redirected to the dashboard
```

### 2. Scenario Outlines (Data-Driven)
```gherkin
Scenario Outline: Login with multiple credentials
  When I enter username "<username>"
  And I enter password "<password>"
  Then I should see "<expected_result>"
  
  Examples:
    | username | password | expected_result |
    | user1    | pass1    | Welcome back    |
    | user2    | pass2    | Welcome back    |
```

### 3. Step Definitions
Step definitions connect Gherkin steps to Page Object methods in `step-definitions/`.

### 4. Page Objects
Page objects contain locators and methods in `pages/` directory.

## 🔧 Configuration

### Update Base URL
Edit `playwright.config.js`:
```javascript
baseURL: 'https://your-application.com'
```

### Update Locators
Edit page objects in `pages/` directory to match your application.

### Environment Variables
Copy `.env.example` to `.env` and configure:
- `BASE_URL`: Application base URL
- `DB_*`: Database configuration (optional)
- `REDIS_*`: Redis configuration (optional)

## 🎓 Key Features

- ✅ **BDD**: Tests written in plain English (Gherkin)
- ✅ **Page Object Model**: Maintainable and reusable page interactions
- ✅ **Data-Driven Testing**: Support for JSON, CSV, Excel, DB, Redis
- ✅ **Multi-Browser**: Support for Chromium, Firefox, and WebKit
- ✅ **Allure Reports**: Visual reports with screenshots and logs
- ✅ **Screenshots**: Automatic screenshots on test failure
- ✅ **Scenario Outlines**: Data-driven testing with Examples tables
- ✅ **Hooks**: Automatic browser setup/teardown
- ✅ **Modular**: Clean, scalable, and maintainable architecture

## 📚 Framework Components

✅ **Feature Files**: Gherkin scenarios for login, search, and form submission  
✅ **Page Objects**: Reusable page classes with locators and methods  
✅ **Step Definitions**: Connect Gherkin steps to Page Object methods  
✅ **Test Data**: JSON, CSV, Excel files for data-driven testing  
✅ **Data Sources**: Support for Database and Redis (optional)  
✅ **Hooks**: Browser setup/teardown and screenshot capture  
✅ **Allure Reporting**: Beautiful HTML reports with screenshots  

## 🚀 Quick Start

1. **Install:**
   ```bash
   npm install
   npx playwright install chromium
   ```

2. **Configure:**
   - Update `playwright.config.js` with your base URL
   - Update locators in Page Objects

3. **Run:**
   ```bash
   npm test
   npm run report:serve
   ```

## 📖 Example Test Scenarios

The framework includes example scenarios for:
- **Login**: Successful login, invalid credentials, validation errors
- **Search**: Search functionality, filters, no results
- **Forms**: Contact form, registration form, validation

All scenarios include data-driven examples using Scenario Outlines.

## 📚 Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Architecture Documentation](./docs/ARCHITECTURE.md)** - Framework structure and design
- **[Design Patterns](./docs/DESIGN_PATTERNS.md)** - Design patterns used and why
- **[Setup Guide](./docs/SETUP_GUIDE.md)** - Detailed installation and configuration
- **[Data Sources Guide](./docs/DATA_SOURCES.md)** - Data source integration examples
- **[Contributing Guide](./docs/CONTRIBUTING.md)** - How to contribute to the project

## 🔄 GitHub Integration

### Repository Management

- **Issues**: Track bugs, features, and enhancements
- **Pull Requests**: Code review and integration
- **Workflows**: Automated CI/CD pipelines

### Issue Templates

- **Bug Report**: Report issues with detailed template
- **Feature Request**: Suggest new features
- **Test Enhancement**: Request test improvements

### CI/CD Workflows

- **CI Pipeline**: Automated testing on push/PR
- **Multi-Browser Testing**: Tests run on Chromium, Firefox, WebKit
- **Report Generation**: Automatic Allure report generation
- **Artifact Upload**: Screenshots and videos on failure

## 🎯 Task 2 Requirements Checklist

### ✅ Test Automation Framework
- [x] Web UI automation with Playwright
- [x] Multi-browser support (Chromium, Firefox, WebKit)
- [x] Multi-platform support
- [x] Modular and scalable architecture
- [x] Flexible for growing test cases

### ✅ Gherkin Language and BDD Support
- [x] Cucumber.js integration
- [x] Gherkin syntax support
- [x] Scenario Outline support
- [x] Data-driven testing with Examples tables
- [x] Multiple test scenarios (Login, Search, Forms)

### ✅ Integration with Reporting Tools
- [x] Allure reporting integrated
- [x] Detailed HTML reports
- [x] Screenshots on failure
- [x] Video recordings
- [x] Test execution logs

### ✅ Data Source Integration
- [x] JSON file support
- [x] CSV file support
- [x] Excel file support (.xlsx)
- [x] Database support (MySQL/PostgreSQL)
- [x] Redis cache support
- [x] DataReader utility class

### ✅ Design Patterns
- [x] Page Object Model (POM) implemented
- [x] Inheritance pattern (BasePage)
- [x] Factory pattern (DataReader)
- [x] Strategy pattern (Browser selection)
- [x] Template method pattern (Hooks)

### ✅ Example Test Cases
- [x] Login scenarios (success, failure, validation)
- [x] Search scenarios (valid, invalid, filters)
- [x] Form submission scenarios (contact, registration)
- [x] Data-driven examples
- [x] Minimum 3-4 scenarios per feature

### ✅ GitHub Repository Management
- [x] GitHub repository structure
- [x] Issue templates (Bug, Feature, Test Enhancement)
- [x] GitHub Workflows (CI/CD)
- [x] Pull Request templates
- [x] Clear commit history

### ✅ Documentation
- [x] Setup and installation instructions
- [x] Usage examples
- [x] Design decisions explained
- [x] Data source integration guide
- [x] GitHub management guidelines
- [x] Architecture documentation
- [x] Contributing guide

## 🚀 Quick Start

1. **Clone Repository**:
   ```bash
   git clone <repository-url>
   cd SQE_final_project
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   npx playwright install chromium
   ```

3. **Start Test Server**:
   ```bash
   npm run server
   ```

4. **Run Tests**:
   ```bash
   npm test
   ```

5. **View Reports**:
   ```bash
   npm run report:serve
   ```

## 📊 Test Coverage

The framework includes comprehensive test scenarios:

- **Login Tests**: 4 scenarios (success, invalid, empty fields, data-driven)
- **Search Tests**: 5 scenarios (valid, no results, empty, filters, data-driven)
- **Form Tests**: 6 scenarios (contact, registration, validation, data-driven)

**Total**: 15+ scenarios with 100+ steps

## 🏗️ Project Structure

```
SQE_final_project/
├── .github/
│   ├── workflows/          # CI/CD pipelines
│   └── ISSUE_TEMPLATE/     # Issue templates
├── docs/                    # Comprehensive documentation
│   ├── ARCHITECTURE.md
│   ├── DESIGN_PATTERNS.md
│   ├── SETUP_GUIDE.md
│   ├── DATA_SOURCES.md
│   └── CONTRIBUTING.md
├── features/                # Gherkin feature files
├── step-definitions/        # Step definitions
├── pages/                   # Page Object Model
├── data/                    # Test data files
├── utils/                   # Utility classes
├── support/                 # Support files
├── reports/                 # Test reports
└── public/                  # Test application pages
```

## 🔧 Configuration Files

- `cucumber.config.js` - Cucumber configuration
- `playwright.config.js` - Playwright configuration
- `package.json` - Dependencies and scripts
- `.env` - Environment variables (create from .env.example)

## 📈 CI/CD Pipeline

The framework includes GitHub Actions workflows:

1. **CI Pipeline** (`ci.yml`):
   - Runs on push/PR
   - Tests on multiple browsers
   - Generates Allure reports
   - Uploads artifacts

2. **PR Check** (`pr-check.yml`):
   - Validates code quality
   - Runs smoke tests
   - Comments on PR

## 🎓 Learning Resources

- [Playwright Documentation](https://playwright.dev/)
- [Cucumber.js Documentation](https://github.com/cucumber/cucumber-js)
- [Allure Reporting](https://docs.qameta.io/allure/)
- [Page Object Model Pattern](https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/)

## 📝 License

This project is for educational purposes.

## 👥 Contributors

See [CONTRIBUTING.md](./docs/CONTRIBUTING.md) for contribution guidelines.

---

**Status**: ✅ **Framework is Complete and Production-Ready!**

**Last Updated**: 2024

**Version**: 1.0.0
