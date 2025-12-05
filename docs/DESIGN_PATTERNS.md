# Design Patterns Documentation

## Overview

This document explains the design patterns used in the Test Automation Framework and why they were chosen.

## 1. Page Object Model (POM)

### What is POM?

Page Object Model is a design pattern that creates an object repository for web UI elements. Each web page is represented by a class, and the class contains the page's locators and methods.

### Why POM?

1. **Maintainability**: When UI changes, update locators in one place
2. **Reusability**: Page methods can be reused across multiple tests
3. **Readability**: Tests focus on business logic, not implementation
4. **Scalability**: Easy to add new pages and functionality
5. **Test Independence**: Tests don't depend on page implementation details

### Implementation

```javascript
// Base Page - Common functionality
class BasePage {
  constructor(page) {
    this.page = page;
  }
  
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }
  
  async click(selector) {
    await this.page.click(selector);
  }
}

// Specific Page - Extends BasePage
class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      usernameInput: 'input[name="username"]',
      passwordInput: 'input[name="password"]',
      loginButton: 'button[type="submit"]'
    };
  }
  
  async enterUsername(username) {
    await this.type(this.locators.usernameInput, username);
  }
  
  async enterPassword(password) {
    await this.type(this.locators.passwordInput, password);
  }
  
  async clickLoginButton() {
    await this.click(this.locators.loginButton);
  }
}
```

### Benefits in Our Framework

- **Centralized Locators**: All selectors in one place per page
- **Method Reusability**: `navigateTo()` used by all pages
- **Easy Maintenance**: Change locator once, affects all tests
- **Clear Structure**: Each page has its own file

## 2. Inheritance Pattern

### What is Inheritance?

Inheritance allows a class to inherit properties and methods from a parent class, promoting code reuse.

### Why Inheritance?

1. **Code Reuse**: Common methods defined once in BasePage
2. **Consistency**: All pages use same navigation, waiting, assertion methods
3. **Reduced Duplication**: No need to rewrite common functionality
4. **Easy Updates**: Update BasePage, all child pages benefit

### Implementation

```javascript
// BasePage provides common functionality
class BasePage {
  async waitForElement(selector, timeout = 20000) {
    await this.page.waitForSelector(selector, { 
      state: 'visible', 
      timeout 
    });
  }
  
  async type(selector, text) {
    await this.waitForElement(selector);
    await this.page.fill(selector, text);
  }
}

// Child pages inherit and extend
class FormPage extends BasePage {
  // Inherits waitForElement, type, click, etc.
  // Adds form-specific methods
  async fillContactForm(formData) {
    // Uses inherited methods
    await this.type(this.locators.nameInput, formData.name);
    await this.type(this.locators.emailInput, formData.email);
  }
}
```

### Hierarchy

```
BasePage (Abstract Base Class)
├── Common methods (navigateTo, click, type, waitForElement)
├── Common assertions (assertText, assertVisible)
└── Common utilities (takeScreenshot, getCurrentUrl)

LoginPage extends BasePage
├── Login-specific locators
└── Login-specific methods

SearchPage extends BasePage
├── Search-specific locators
└── Search-specific methods

FormPage extends BasePage
├── Form-specific locators
└── Form-specific methods
```

## 3. Factory Pattern (Data Sources)

### What is Factory Pattern?

Factory pattern provides an interface for creating objects without specifying their exact classes.

### Why Factory Pattern for Data Sources?

1. **Unified Interface**: Same method signature for different data sources
2. **Easy Extension**: Add new data source without changing existing code
3. **Flexibility**: Switch data sources without changing test code
4. **Abstraction**: Tests don't need to know data source implementation

### Implementation

```javascript
class DataReader {
  // Factory methods for different data sources
  static readJSON(filename) {
    // JSON implementation
  }
  
  static readCSV(filename) {
    // CSV implementation
  }
  
  static readExcel(filename, sheetName) {
    // Excel implementation
  }
  
  static async readFromDB(query) {
    // Database implementation
  }
  
  static async readFromRedis(key) {
    // Redis implementation
  }
}

// Usage - Same interface, different sources
const jsonData = DataReader.readJSON('users.json');
const csvData = await DataReader.readCSV('users.csv');
const excelData = DataReader.readExcel('users.xlsx');
const dbData = await DataReader.readFromDB('SELECT * FROM users');
const redisData = await DataReader.readFromRedis('user:123');
```

### Benefits

- **Consistency**: Same API for all data sources
- **Test Flexibility**: Easy to switch from JSON to Database
- **Maintainability**: Data source logic centralized
- **Testability**: Easy to mock data sources

## 4. Strategy Pattern (Browser Selection)

### What is Strategy Pattern?

Strategy pattern defines a family of algorithms, encapsulates each one, and makes them interchangeable.

### Why Strategy Pattern for Browsers?

1. **Runtime Selection**: Choose browser at runtime
2. **Easy Extension**: Add new browsers without modifying existing code
3. **Test Flexibility**: Run same tests on different browsers
4. **Configuration-Driven**: Browser selection via config

### Implementation

```javascript
// In hooks.js
Before(async function (scenario) {
  const browserType = this.parameters?.browser || 'chromium';
  
  // Strategy selection
  let browserLauncher;
  switch (browserType.toLowerCase()) {
    case 'firefox':
      browserLauncher = firefox;
      break;
    case 'webkit':
      browserLauncher = webkit;
      break;
    case 'chromium':
    default:
      browserLauncher = chromium;
      break;
  }
  
  // Use selected strategy
  browser = await browserLauncher.launch({
    headless: !headed,
    slowMo: slowMo
  });
});
```

### Benefits

- **Flexibility**: Switch browsers without code changes
- **Extensibility**: Easy to add new browsers
- **Configuration**: Browser selection via config file or CLI
- **Parallel Execution**: Run tests on multiple browsers simultaneously

## 5. Template Method Pattern (Test Execution)

### What is Template Method Pattern?

Template Method defines the skeleton of an algorithm in a method, deferring some steps to subclasses.

### Implementation in Hooks

```javascript
// Template method in hooks.js
Before(async function (scenario) {
  // Step 1: Setup (same for all)
  const browserType = this.parameters?.browser || 'chromium';
  
  // Step 2: Launch browser (varies by browser type)
  browser = await browserLauncher.launch({...});
  
  // Step 3: Create context (same for all)
  context = await browser.newContext({...});
  
  // Step 4: Create page (same for all)
  page = await context.newPage();
  
  // Step 5: Attach to world (same for all)
  this.page = page;
});
```

### Benefits

- **Consistent Setup**: All tests follow same setup pattern
- **Customization**: Browser-specific steps can vary
- **Maintainability**: Update template, all tests benefit

## 6. Singleton Pattern (DataReader)

### What is Singleton Pattern?

Singleton ensures a class has only one instance and provides global access to it.

### Implementation

```javascript
class DataReader {
  // Static methods - no instance needed
  static readJSON(filename) { ... }
  static readCSV(filename) { ... }
  // ...
}

// Usage - Direct class access
const data = DataReader.readJSON('users.json');
```

### Why Static Methods?

1. **No State**: DataReader doesn't maintain state
2. **Utility Class**: Pure utility functions
3. **Easy Access**: No need to instantiate
4. **Memory Efficient**: No object creation overhead

## 7. Builder Pattern (Test Data)

### What is Builder Pattern?

Builder pattern constructs complex objects step by step.

### Implementation in Test Data

```javascript
// Building test data object
const formData = {
  name: 'John Doe',
  email: 'john@example.com',
  subject: 'Inquiry',
  message: 'Test message'
};

// Or from data table
When('I fill in the contact form with:', async function (dataTable) {
  const formData = {};
  for (const row of dataTable.raw()) {
    const [field, value] = row;
    formData[field] = value; // Building object step by step
  }
  await formPage.fillContactForm(formData);
});
```

## Pattern Comparison

| Pattern | Purpose | Use Case |
|---------|---------|----------|
| **POM** | Page abstraction | All page objects |
| **Inheritance** | Code reuse | BasePage → Child pages |
| **Factory** | Data source abstraction | DataReader class |
| **Strategy** | Algorithm selection | Browser selection |
| **Template Method** | Test execution flow | Hooks |
| **Singleton** | Single instance | DataReader utilities |
| **Builder** | Complex object construction | Test data building |

## Best Practices

1. **Use POM for all pages** - Maintainability
2. **Inherit from BasePage** - Code reuse
3. **Use Factory for data sources** - Flexibility
4. **Strategy for browser selection** - Runtime flexibility
5. **Template for test flow** - Consistency
6. **Static methods for utilities** - No state needed

## When to Use Which Pattern?

- **New Page?** → Create class extending BasePage (POM + Inheritance)
- **New Data Source?** → Add static method to DataReader (Factory)
- **New Browser?** → Add case in switch statement (Strategy)
- **Common Setup?** → Add to hooks.js (Template Method)
- **Utility Function?** → Add static method (Singleton)

## Conclusion

These design patterns work together to create a:
- **Maintainable** framework (POM, Inheritance)
- **Flexible** framework (Factory, Strategy)
- **Scalable** framework (Template Method, Builder)
- **Efficient** framework (Singleton)

The combination of these patterns makes the framework production-ready and easy to extend.

