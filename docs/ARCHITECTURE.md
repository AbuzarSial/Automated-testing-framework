# Framework Architecture Documentation

## Overview

This document describes the architecture, design decisions, and structure of the Web UI Test Automation Framework built with Playwright, Cucumber.js, and Allure Reporting.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Test Execution Layer                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Feature    │  │   Feature    │  │   Feature    │      │
│  │   Files      │  │   Files      │  │   Files      │      │
│  │ (.feature)   │  │ (.feature)   │  │ (.feature)   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
└─────────┼─────────────────┼──────────────────┼───────────────┘
          │                 │                  │
          ▼                 ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                  Step Definitions Layer                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  common.steps│  │  login.steps  │  │  form.steps   │      │
│  │              │  │              │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
└─────────┼─────────────────┼──────────────────┼───────────────┘
          │                 │                  │
          ▼                 ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                   Page Object Model Layer                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  base.page   │  │  login.page   │  │  form.page    │      │
│  │              │  │              │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
└─────────┼─────────────────┼──────────────────┼───────────────┘
          │                 │                  │
          ▼                 ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    Playwright API Layer                     │
│              (Browser Automation Engine)                     │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Sources Layer                       │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐         │
│  │ JSON │  │ CSV  │  │Excel │  │  DB  │  │Redis │         │
│  └──────┘  └──────┘  └──────┘  └──────┘  └──────┘         │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Reporting Layer                           │
│              (Allure Reports + Screenshots)                  │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Feature Files Layer (Gherkin/BDD)

**Location**: `features/`

**Purpose**: Business-readable test scenarios written in Gherkin syntax

**Structure**:
- `login.feature` - Login functionality tests
- `search.feature` - Search functionality tests
- `form.feature` - Form submission tests

**Key Features**:
- Scenario Outlines for data-driven testing
- Tags for test categorization (@smoke, @regression, etc.)
- Background steps for common setup

### 2. Step Definitions Layer

**Location**: `step-definitions/`

**Purpose**: Maps Gherkin steps to Page Object methods

**Components**:
- `hooks.js` - Before/After hooks for browser setup/teardown
- `common.steps.js` - Shared step definitions
- `login.steps.js` - Login-specific steps
- `search.steps.js` - Search-specific steps
- `form.steps.js` - Form-specific steps

**Design Pattern**: Each step definition calls corresponding Page Object method

### 3. Page Object Model Layer

**Location**: `pages/`

**Purpose**: Encapsulates page-specific logic and locators

**Structure**:
```
BasePage (Abstract)
├── LoginPage (extends BasePage)
├── SearchPage (extends BasePage)
└── FormPage (extends BasePage)
```

**Benefits**:
- Separation of concerns
- Reusability
- Maintainability
- Single source of truth for locators

### 4. Data Sources Layer

**Location**: `utils/dataReader.js`

**Purpose**: Unified interface for multiple data sources

**Supported Sources**:
1. **JSON Files** - Static test data
2. **CSV Files** - Tabular test data
3. **Excel Files** - Complex test data with multiple sheets
4. **Database** - Dynamic test data from MySQL/PostgreSQL
5. **Redis** - Cached test data

**Design Pattern**: Factory pattern with static methods

### 5. Reporting Layer

**Location**: `reports/`

**Components**:
- Allure HTML reports
- Screenshots on failure
- Video recordings
- Test execution logs

## Design Patterns Used

### 1. Page Object Model (POM)

**Why POM?**
- **Maintainability**: Locator changes only need updates in one place
- **Reusability**: Page methods can be reused across multiple tests
- **Readability**: Tests are more readable and business-focused
- **Scalability**: Easy to add new pages and functionality

**Implementation**:
```javascript
class BasePage {
  constructor(page) {
    this.page = page;
  }
  // Common methods
}

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = { /* ... */ };
  }
  // Login-specific methods
}
```

### 2. Inheritance Pattern

**BasePage** provides common functionality:
- Navigation
- Element interaction (click, type, wait)
- Assertions
- Screenshots

**Child Pages** extend BasePage and add:
- Page-specific locators
- Page-specific methods
- Page-specific validations

### 3. Factory Pattern (Data Sources)

**DataReader** class provides unified interface:
```javascript
DataReader.readJSON(filename)
DataReader.readCSV(filename)
DataReader.readExcel(filename, sheet)
DataReader.readFromDB(query)
DataReader.readFromRedis(key)
```

### 4. Strategy Pattern (Browser Selection)

Different browsers can be selected via configuration:
```javascript
// In hooks.js
switch (browserType) {
  case 'firefox': browserLauncher = firefox; break;
  case 'webkit': browserLauncher = webkit; break;
  default: browserLauncher = chromium;
}
```

## Data Flow

### Test Execution Flow

1. **Cucumber reads feature file** → Parses Gherkin scenarios
2. **Cucumber matches steps** → Finds corresponding step definitions
3. **Step definitions execute** → Call Page Object methods
4. **Page Objects interact** → Use Playwright API
5. **Playwright controls browser** → Executes actions
6. **Results captured** → Screenshots, logs, videos
7. **Allure generates report** → HTML report with all artifacts

### Data-Driven Testing Flow

1. **Feature file** → Scenario Outline with Examples table
2. **Step definition** → Reads data from DataReader
3. **DataReader** → Fetches from JSON/CSV/Excel/DB/Redis
4. **Test execution** → Runs scenario for each data row
5. **Results** → Allure report shows results for each iteration

## Configuration Management

### Environment-Based Configuration

- **Development**: `BASE_URL=http://localhost:3000`
- **Staging**: `BASE_URL=https://staging.example.com`
- **Production**: `BASE_URL=https://example.com`

### Browser Configuration

- Configurable via `cucumber.config.js` or CLI parameters
- Supports Chromium, Firefox, WebKit
- Headless/headed mode selection

### Timeout Configuration

- Default timeout: 20000ms (20 seconds)
- Configurable per element wait
- Network idle waiting for page loads

## Scalability Considerations

### Adding New Test Scenarios

1. Add feature file in `features/`
2. Create step definitions in `step-definitions/`
3. Create Page Object in `pages/`
4. Add test data in `data/`

### Adding New Data Sources

1. Extend `DataReader` class
2. Add static method for new source
3. Update documentation

### Adding New Browsers

1. Install browser via Playwright
2. Add browser option in hooks.js
3. Update configuration

## Best Practices Implemented

1. **Separation of Concerns**: Each layer has distinct responsibility
2. **DRY Principle**: Common code in BasePage
3. **Single Responsibility**: Each class has one purpose
4. **Open/Closed Principle**: Extend BasePage, don't modify it
5. **Dependency Injection**: Page objects receive page instance
6. **Error Handling**: Comprehensive try-catch with logging
7. **Logging**: Detailed console logs for debugging
8. **Documentation**: Inline comments and JSDoc

## Technology Stack

- **Playwright**: Browser automation
- **Cucumber.js**: BDD framework
- **Allure**: Test reporting
- **Node.js**: Runtime environment
- **npm**: Package management

## Future Enhancements

1. API testing integration
2. Mobile testing support
3. Visual regression testing
4. Performance testing
5. Test data management UI
6. Parallel test execution optimization
7. Cloud browser testing (Sauce Labs, BrowserStack)

