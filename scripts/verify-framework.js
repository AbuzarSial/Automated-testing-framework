#!/usr/bin/env node

/**
 * Framework Verification Script
 * 
 * This script verifies that all required components of the test automation
 * framework are present and properly configured.
 */

const fs = require('fs');
const path = require('path');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    log(`✓ ${description}`, 'green');
    return true;
  } else {
    log(`✗ ${description} - MISSING: ${filePath}`, 'red');
    return false;
  }
}

function checkDirectory(dirPath, description) {
  const fullPath = path.join(process.cwd(), dirPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
    log(`✓ ${description}`, 'green');
    return true;
  } else {
    log(`✗ ${description} - MISSING: ${dirPath}`, 'red');
    return false;
  }
}

function countScenarios() {
  const featuresDir = path.join(process.cwd(), 'features');
  let totalScenarios = 0;
  let totalSteps = 0;
  
  if (fs.existsSync(featuresDir)) {
    const files = fs.readdirSync(featuresDir).filter(f => f.endsWith('.feature'));
    files.forEach(file => {
      const content = fs.readFileSync(path.join(featuresDir, file), 'utf8');
      
      // Count scenarios and outlines
      const scenarios = (content.match(/^  Scenario[^O]/gm) || []).length;
      const outlines = (content.match(/^  Scenario Outline/gm) || []).length;
      totalScenarios += scenarios + outlines;
      
      // Count all steps (Given, When, Then, And, But) including Background
      // Match steps with proper indentation (4 spaces)
      const stepMatches = content.match(/^    (Given|When|Then|And|But)/gm) || [];
      totalSteps += stepMatches.length;
      
      // Count steps in Examples tables (data-driven scenarios)
      // Each row in Examples table represents additional test execution
      const examplesMatches = content.match(/Examples:/g) || [];
      examplesMatches.forEach(() => {
        // Count data rows in Examples (excluding header)
        const examplesSection = content.split('Examples:')[content.split('Examples:').length - 1];
        const dataRows = (examplesSection.match(/^\s+\|/gm) || []).length;
        if (dataRows > 1) { // More than header row
          // Each data row multiplies the scenario steps
          const scenarioSteps = stepMatches.length;
          totalSteps += scenarioSteps * (dataRows - 1); // Subtract header
        }
      });
    });
  }
  
  return { scenarios: totalScenarios, steps: totalSteps };
}

// Main verification
log('\n🔍 Verifying Test Automation Framework...\n', 'blue');

let passed = 0;
let failed = 0;

// Core Framework Files
log('📁 Core Framework Files:', 'blue');
if (checkFile('package.json', 'package.json')) passed++; else failed++;
if (checkFile('cucumber.config.js', 'Cucumber configuration')) passed++; else failed++;
if (checkFile('playwright.config.js', 'Playwright configuration')) passed++; else failed++;
if (checkFile('.allurerc.json', 'Allure configuration')) passed++; else failed++;
if (checkFile('.env.example', 'Environment variables example')) passed++; else failed++;
if (checkFile('.gitignore', '.gitignore file')) passed++; else failed++;

// Feature Files
log('\n📝 Feature Files:', 'blue');
if (checkFile('features/login.feature', 'Login feature file')) passed++; else failed++;
if (checkFile('features/search.feature', 'Search feature file')) passed++; else failed++;
if (checkFile('features/form.feature', 'Form feature file')) passed++; else failed++;

// Step Definitions
log('\n🔧 Step Definitions:', 'blue');
if (checkFile('step-definitions/hooks.js', 'Hooks file')) passed++; else failed++;
if (checkFile('step-definitions/common.steps.js', 'Common steps')) passed++; else failed++;
if (checkFile('step-definitions/login.steps.js', 'Login steps')) passed++; else failed++;
if (checkFile('step-definitions/search.steps.js', 'Search steps')) passed++; else failed++;
if (checkFile('step-definitions/form.steps.js', 'Form steps')) passed++; else failed++;

// Page Objects
log('\n📄 Page Objects:', 'blue');
if (checkFile('pages/base.page.js', 'Base page object')) passed++; else failed++;
if (checkFile('pages/login.page.js', 'Login page object')) passed++; else failed++;
if (checkFile('pages/search.page.js', 'Search page object')) passed++; else failed++;
if (checkFile('pages/form.page.js', 'Form page object')) passed++; else failed++;

// Utilities
log('\n🛠️  Utilities:', 'blue');
if (checkFile('utils/dataReader.js', 'DataReader utility')) passed++; else failed++;
if (checkFile('utils/browser.js', 'Browser utility')) passed++; else failed++;

// Support Files
log('\n💼 Support Files:', 'blue');
if (checkFile('support/world.js', 'Custom world')) passed++; else failed++;

// Data Files
log('\n📊 Data Files:', 'blue');
if (checkFile('data/test-users.json', 'Test users JSON')) passed++; else failed++;
if (checkFile('data/search-keywords.json', 'Search keywords JSON')) passed++; else failed++;
if (checkFile('data/form-data.json', 'Form data JSON')) passed++; else failed++;
if (checkFile('data/test-data.csv', 'Test data CSV')) passed++; else failed++;
if (checkFile('data/test-data.xlsx', 'Test data Excel')) passed++; else failed++;

// Documentation
log('\n📚 Documentation:', 'blue');
if (checkFile('README.md', 'README.md')) passed++; else failed++;
if (checkFile('docs/ARCHITECTURE.md', 'Architecture documentation')) passed++; else failed++;
if (checkFile('docs/DESIGN_PATTERNS.md', 'Design patterns documentation')) passed++; else failed++;
if (checkFile('docs/SETUP_GUIDE.md', 'Setup guide')) passed++; else failed++;
if (checkFile('docs/DATA_SOURCES.md', 'Data sources guide')) passed++; else failed++;
if (checkFile('docs/CONTRIBUTING.md', 'Contributing guide')) passed++; else failed++;
if (checkFile('TASK2_COMPLETION.md', 'Task 2 completion summary')) passed++; else failed++;

// GitHub Files
log('\n🐙 GitHub Integration:', 'blue');
if (checkFile('.github/workflows/ci.yml', 'CI workflow')) passed++; else failed++;
if (checkFile('.github/workflows/pr-check.yml', 'PR check workflow')) passed++; else failed++;
if (checkFile('.github/ISSUE_TEMPLATE/bug_report.md', 'Bug report template')) passed++; else failed++;
if (checkFile('.github/ISSUE_TEMPLATE/feature_request.md', 'Feature request template')) passed++; else failed++;
if (checkFile('.github/ISSUE_TEMPLATE/test_enhancement.md', 'Test enhancement template')) passed++; else failed++;
if (checkFile('.github/pull_request_template.md', 'Pull request template')) passed++; else failed++;

// Test Server
log('\n🖥️  Test Server:', 'blue');
if (checkFile('server.js', 'Test server')) passed++; else failed++;
if (checkDirectory('public', 'Public directory')) passed++; else failed++;
if (checkFile('public/index.html', 'Homepage HTML')) passed++; else failed++;
if (checkFile('public/contact.html', 'Contact page HTML')) passed++; else failed++;
if (checkFile('public/register.html', 'Registration page HTML')) passed++; else failed++;

// Count Scenarios and Steps
log('\n📈 Test Statistics:', 'blue');
const stats = countScenarios();
if (stats.scenarios >= 15) {
  log(`✓ Scenarios: ${stats.scenarios} (requirement: 15+)`, 'green');
  passed++;
} else {
  log(`✗ Scenarios: ${stats.scenarios} (requirement: 15+)`, 'red');
  failed++;
}

if (stats.steps >= 100) {
  log(`✓ Steps: ${stats.steps} (requirement: 100+)`, 'green');
  passed++;
} else {
  log(`✗ Steps: ${stats.steps} (requirement: 100+)`, 'red');
  failed++;
}

// Summary
log('\n' + '='.repeat(50), 'blue');
log(`\n📊 Verification Summary:`, 'blue');
log(`✓ Passed: ${passed}`, 'green');
log(`✗ Failed: ${failed}`, failed > 0 ? 'red' : 'green');
log(`\n${passed + failed} checks performed\n`, 'blue');

if (failed === 0) {
  log('✅ Framework verification PASSED! All requirements met.', 'green');
  process.exit(0);
} else {
  log('❌ Framework verification FAILED! Please fix the issues above.', 'red');
  process.exit(1);
}

