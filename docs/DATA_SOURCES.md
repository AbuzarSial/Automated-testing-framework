# Data Source Integration Guide

## Overview

This framework supports multiple data sources for data-driven testing:
- JSON Files
- CSV Files
- Excel Files (.xlsx)
- Database (MySQL/PostgreSQL)
- Redis Cache

## DataReader Utility

All data sources are accessed through the `DataReader` class in `utils/dataReader.js`:

```javascript
const DataReader = require('./utils/dataReader');
```

## 1. JSON Files

### Setup

Place JSON files in `data/` directory.

### Example JSON Structure

```json
{
  "validUsers": [
    {
      "username": "testuser@example.com",
      "password": "TestPassword123!",
      "expectedResult": "Welcome back"
    }
  ],
  "invalidUsers": [
    {
      "username": "invalid@example.com",
      "password": "WrongPassword",
      "expectedResult": "Invalid credentials"
    }
  ]
}
```

### Usage

```javascript
// Read entire JSON file
const data = DataReader.readJSON('test-users.json');

// Get specific user type
const validUsers = DataReader.getTestUsers('valid');
const invalidUsers = DataReader.getTestUsers('invalid');

// Use in step definition
When('I login with valid credentials', async function () {
  const user = DataReader.getTestUsers('valid')[0];
  await loginPage.enterUsername(user.username);
  await loginPage.enterPassword(user.password);
});
```

### Example Feature File

```gherkin
Scenario Outline: Login with JSON data
  When I enter username "<username>"
  And I enter password "<password>"
  Then I should see "<expected_result>"

  Examples:
    | username              | password           | expected_result    |
    | testuser@example.com  | TestPassword123!    | Welcome back       |
    | invalid@example.com   | WrongPassword      | Invalid credentials|
```

## 2. CSV Files

### Setup

Place CSV files in `data/` directory.

### Example CSV Structure

```csv
username,password,expected_result
testuser@example.com,TestPassword123!,Welcome back
invalid@example.com,WrongPassword,Invalid credentials
admin@example.com,AdminPass456!,Welcome back
```

### Usage

```javascript
// Read CSV file (async)
const csvData = await DataReader.readCSV('test-data.csv');

// Use in step definition
When('I login with CSV data', async function () {
  const users = await DataReader.readCSV('test-data.csv');
  
  for (const user of users) {
    await loginPage.enterUsername(user.username);
    await loginPage.enterPassword(user.password);
    await loginPage.clickLoginButton();
    // Verify result
  }
});
```

### Example Feature File

```gherkin
Scenario: Login with CSV data
  Given I navigate to the login page
  When I login with data from CSV file "test-data.csv"
  Then I should see the expected results
```

## 3. Excel Files

### Setup

1. Place `.xlsx` files in `data/` directory
2. Ensure `xlsx` package is installed: `npm install xlsx`

### Example Excel Structure

| username | password | expected_result |
|----------|----------|-----------------|
| testuser@example.com | TestPassword123! | Welcome back |
| invalid@example.com | WrongPassword | Invalid credentials |

### Usage

```javascript
// Read entire Excel file (first sheet)
const excelData = DataReader.readExcel('test-data.xlsx');

// Read specific sheet
const users = DataReader.readExcel('test-data.xlsx', 'Users');

// Use in step definition
When('I login with Excel data', async function () {
  const users = DataReader.readExcel('test-data.xlsx', 'LoginData');
  
  for (const user of users) {
    await loginPage.enterUsername(user.username);
    await loginPage.enterPassword(user.password);
    await loginPage.clickLoginButton();
  }
});
```

### Example Feature File

```gherkin
Scenario: Login with Excel data
  Given I navigate to the login page
  When I login with data from Excel file "test-data.xlsx" sheet "Users"
  Then I should see the expected results
```

## 4. Database (MySQL/PostgreSQL)

### Setup

1. **Install Database**:
   ```bash
   # MySQL
   brew install mysql  # macOS
   # or
   sudo apt-get install mysql-server  # Linux
   
   # PostgreSQL
   brew install postgresql  # macOS
   # or
   sudo apt-get install postgresql  # Linux
   ```

2. **Create Database and Table**:
   ```sql
   CREATE DATABASE testdb;
   USE testdb;
   
   CREATE TABLE users (
     id INT AUTO_INCREMENT PRIMARY KEY,
     username VARCHAR(255),
     password VARCHAR(255),
     expected_result VARCHAR(255),
     active BOOLEAN DEFAULT TRUE
   );
   
   INSERT INTO users (username, password, expected_result) VALUES
   ('testuser@example.com', 'TestPassword123!', 'Welcome back'),
   ('invalid@example.com', 'WrongPassword', 'Invalid credentials');
   ```

3. **Configure Environment Variables**:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=testdb
   DB_PORT=3306
   ```

4. **Install Dependencies**:
   ```bash
   npm install mysql2  # For MySQL
   # or
   npm install pg  # For PostgreSQL
   ```

### Usage

```javascript
// Read from database
const users = await DataReader.readFromDB('SELECT * FROM users WHERE active = 1');

// Use in step definition
When('I login with database data', async function () {
  const users = await DataReader.readFromDB(
    'SELECT username, password, expected_result FROM users WHERE active = 1'
  );
  
  for (const user of users) {
    await loginPage.enterUsername(user.username);
    await loginPage.enterPassword(user.password);
    await loginPage.clickLoginButton();
    await loginPage.verifyMessage(user.expected_result);
  }
});
```

### Example Feature File

```gherkin
Scenario: Login with database data
  Given I navigate to the login page
  When I login with data from database query "SELECT * FROM users WHERE active = 1"
  Then I should see the expected results
```

## 5. Redis Cache

### Setup

1. **Install Redis**:
   ```bash
   # macOS
   brew install redis
   brew services start redis
   
   # Linux
   sudo apt-get install redis-server
   sudo systemctl start redis
   ```

2. **Configure Environment Variables**:
   ```env
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   ```

3. **Install Dependencies**:
   ```bash
   npm install redis
   ```

4. **Populate Redis**:
   ```bash
   redis-cli
   > SET user:123 '{"username":"testuser@example.com","password":"TestPassword123!"}'
   > SET user:456 '{"username":"admin@example.com","password":"AdminPass456!"}'
   ```

### Usage

```javascript
// Read from Redis
const userData = await DataReader.readFromRedis('user:123');

// Use in step definition
When('I login with Redis data', async function () {
  const userData = await DataReader.readFromRedis('user:123');
  
  await loginPage.enterUsername(userData.username);
  await loginPage.enterPassword(userData.password);
  await loginPage.clickLoginButton();
});
```

### Example Feature File

```gherkin
Scenario: Login with Redis data
  Given I navigate to the login page
  When I login with data from Redis key "user:123"
  Then I should see "Welcome back"
```

## Combining Data Sources

### Example: JSON + Database

```javascript
// Get base data from JSON
const baseUsers = DataReader.getTestUsers('valid');

// Get additional data from database
const dbUsers = await DataReader.readFromDB('SELECT * FROM users WHERE active = 1');

// Combine
const allUsers = [...baseUsers, ...dbUsers];
```

### Example: CSV + Excel

```javascript
// Get data from CSV
const csvData = await DataReader.readCSV('test-data.csv');

// Get data from Excel
const excelData = DataReader.readExcel('test-data.xlsx');

// Use both
for (const csvRow of csvData) {
  // Process CSV data
}

for (const excelRow of excelData) {
  // Process Excel data
}
```

## Best Practices

### 1. Data Organization

- **Static Data**: Use JSON files
- **Tabular Data**: Use CSV or Excel
- **Dynamic Data**: Use Database
- **Cached Data**: Use Redis

### 2. Data Validation

```javascript
// Validate data before use
const users = DataReader.getTestUsers('valid');
if (!users || users.length === 0) {
  throw new Error('No test users found');
}
```

### 3. Error Handling

```javascript
try {
  const data = await DataReader.readFromDB('SELECT * FROM users');
  // Use data
} catch (error) {
  console.error('Database error:', error.message);
  // Fallback to JSON
  const data = DataReader.readJSON('test-users.json');
}
```

### 4. Data Cleanup

```javascript
// Clean up after test
After(async function () {
  // Clear Redis cache
  // Reset database state
  // Clean up test data
});
```

## Data Source Comparison

| Source | Best For | Pros | Cons |
|--------|---------|------|------|
| **JSON** | Static test data | Simple, fast, version controlled | Not good for large datasets |
| **CSV** | Tabular data | Simple, Excel-compatible | Limited data types |
| **Excel** | Complex data | Multiple sheets, formatting | Requires xlsx package |
| **Database** | Dynamic data | Real-time data, complex queries | Requires DB setup |
| **Redis** | Cached data | Fast, temporary data | Requires Redis setup |

## Troubleshooting

### JSON File Not Found

- Check file path: `data/test-users.json`
- Verify file exists
- Check JSON syntax

### CSV Parsing Errors

- Ensure CSV has headers
- Check for special characters
- Verify encoding (UTF-8)

### Excel Read Errors

- Verify file is `.xlsx` format
- Check sheet name exists
- Ensure `xlsx` package installed

### Database Connection Errors

- Verify database is running
- Check credentials in `.env`
- Test connection manually
- Ensure `mysql2` or `pg` installed

### Redis Connection Errors

- Verify Redis is running: `redis-cli ping`
- Check host/port in `.env`
- Ensure `redis` package installed

## Examples

See example implementations in:
- `step-definitions/login.steps.js` - JSON usage
- `step-definitions/form.steps.js` - Data table usage
- `features/*.feature` - Scenario outlines with Examples

