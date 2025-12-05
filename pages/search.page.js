/**
 * Search Page Object Model
 * 
 * This class contains all locators and methods for the Search page.
 * It handles search functionality, filters, and result validation.
 */

const BasePage = require('./base.page');
const { expect } = require('@playwright/test');

class SearchPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Page URL
    this.url = '/search';
    
    // Locators
    this.locators = {
      searchInput: 'input[name="search"], input[type="search"], input[id="search"], input[placeholder*="search" i]',
      searchButton: 'button[type="submit"]:has-text("Search"), button:has-text("Search"), input[type="submit"][value*="Search" i]',
      searchResults: '.search-result, .result-item, [data-testid="search-result"], .product-item',
      noResultsMessage: '.no-results, [data-testid="no-results"], :has-text("No results found"), :has-text("No results")',
      searchSuggestions: '.search-suggestion, .suggestion',
      validationError: '.validation-error, .field-error, .invalid-feedback',
      resultCount: '.result-count, [data-testid="result-count"], :has-text("results")',
      priceFilterMin: 'input[name="minPrice"], input[id="min-price"], input[placeholder*="min" i]',
      priceFilterMax: 'input[name="maxPrice"], input[id="max-price"], input[placeholder*="max" i]',
      categoryFilter: 'select[name="category"], select[id="category"], [data-testid="category-filter"]',
      applyFilterButton: 'button:has-text("Apply"), button:has-text("Filter"), [data-testid="apply-filter"]',
      clearFilterButton: 'button:has-text("Clear"), [data-testid="clear-filter"]',
      resultTitle: '.result-title, .product-title, h3, [data-testid="result-title"]',
      resultPrice: '.result-price, .price, [data-testid="price"]'
    };
  }

  /**
   * Navigate to search page
   */
  async navigate() {
    await this.navigateTo(this.url);
    await this.waitForElement(this.locators.searchInput);
  }

  /**
   * Enter search keyword
   * @param {string} keyword - Search keyword
   */
  async enterSearchKeyword(keyword) {
    await this.waitForElement(this.locators.searchInput);
    await this.type(this.locators.searchInput, keyword);
  }

  /**
   * Click search button
   */
  async clickSearchButton() {
    await this.waitForElement(this.locators.searchButton, 20000);
    await this.page.click(this.locators.searchButton);
    // Wait for results to load - wait for network idle
    await this.page.waitForLoadState('networkidle');
    // Give time for results to render (JavaScript execution)
    await this.page.waitForTimeout(2000);
  }

  /**
   * Perform search
   * @param {string} keyword - Search keyword
   */
  async search(keyword) {
    await this.enterSearchKeyword(keyword);
    await this.clickSearchButton();
  }

  /**
   * Verify search results are displayed
   */
  async verifySearchResultsDisplayed() {
    // Wait for at least one result to be visible with increased timeout
    // Use .first() to avoid strict mode violation when multiple results exist
    const firstResult = this.page.locator(this.locators.searchResults).first();
    
    // Wait for results to appear (with retry logic)
    try {
      await firstResult.waitFor({ state: 'visible', timeout: 20000 });
    } catch (error) {
      // If timeout, check if no-results message is shown instead
      const noResults = this.page.locator(this.locators.noResultsMessage);
      const hasNoResults = await noResults.isVisible({ timeout: 1000 }).catch(() => false);
      
      if (hasNoResults) {
        throw new Error('No search results found - filters may be too restrictive');
      }
      throw error;
    }
    
    // Verify using first() to avoid strict mode error
    await expect(firstResult).toBeVisible();
  }

  /**
   * Verify search results contain keyword
   * @param {string} keyword - Expected keyword in results
   */
  async verifyResultsContainKeyword(keyword) {
    const results = await this.page.locator(this.locators.searchResults).all();
    expect(results.length).toBeGreaterThan(0);
    
    // Check if at least one result contains the keyword
    for (const result of results.slice(0, 5)) { // Check first 5 results
      const text = await result.textContent();
      if (text.toLowerCase().includes(keyword.toLowerCase())) {
        return true;
      }
    }
    throw new Error(`No results found containing keyword: ${keyword}`);
  }

  /**
   * Verify minimum number of results
   * @param {number} minCount - Minimum expected result count
   */
  async verifyMinimumResultCount(minCount) {
    const count = await this.getElementCount(this.locators.searchResults);
    expect(count).toBeGreaterThanOrEqual(minCount);
  }

  /**
   * Verify no results message
   * @param {string} expectedMessage - Expected "no results" message
   */
  async verifyNoResultsMessage(expectedMessage = 'No results found') {
    await this.waitForElement(this.locators.noResultsMessage);
    await this.assertText(this.locators.noResultsMessage, expectedMessage);
  }

  /**
   * Verify validation error
   * @param {string} expectedError - Expected validation error text
   */
  async verifyValidationError(expectedError) {
    await this.waitForElement(this.locators.validationError);
    await this.assertText(this.locators.validationError, expectedError);
  }

  /**
   * Get search result count
   * @returns {Promise<number>} Number of search results
   */
  async getResultCount() {
    return await this.getElementCount(this.locators.searchResults);
  }

  /**
   * Verify result count matches expected
   * @param {string} expectedCount - Expected count (e.g., "at least 1", "0")
   */
  async verifyResultCount(expectedCount) {
    const actualCount = await this.getResultCount();
    
    if (expectedCount === '0') {
      expect(actualCount).toBe(0);
    } else if (expectedCount === 'at least 1') {
      expect(actualCount).toBeGreaterThanOrEqual(1);
    } else {
      const count = parseInt(expectedCount);
      expect(actualCount).toBe(count);
    }
  }

  /**
   * Apply price filter
   * @param {string} minPrice - Minimum price
   * @param {string} maxPrice - Maximum price
   */
  async applyPriceFilter(minPrice, maxPrice) {
    if (minPrice) {
      await this.type(this.locators.priceFilterMin, minPrice);
    }
    if (maxPrice) {
      await this.type(this.locators.priceFilterMax, maxPrice);
    }
    if (await this.isVisible(this.locators.applyFilterButton)) {
      await this.click(this.locators.applyFilterButton);
      // Wait for filter to apply and results to update
      await this.page.waitForTimeout(2000);
    }
  }

  /**
   * Select category filter
   * @param {string} category - Category to select
   */
  async selectCategory(category) {
    await this.selectOption(this.locators.categoryFilter, category);
    if (await this.isVisible(this.locators.applyFilterButton)) {
      await this.click(this.locators.applyFilterButton);
      // Wait for filter to apply and results to update
      await this.page.waitForTimeout(2000);
    }
  }

  /**
   * Verify filtered results are within price range
   * @param {string} minPrice - Minimum price
   * @param {string} maxPrice - Maximum price
   */
  async verifyResultsInPriceRange(minPrice, maxPrice) {
    const results = await this.page.locator(this.locators.searchResults).all();
    
    for (const result of results) {
      const priceText = await result.locator(this.locators.resultPrice).textContent();
      const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
      
      expect(price).toBeGreaterThanOrEqual(parseFloat(minPrice));
      expect(price).toBeLessThanOrEqual(parseFloat(maxPrice));
    }
  }

  /**
   * Verify results are in specific category
   * @param {string} category - Expected category
   */
  async verifyResultsInCategory(category) {
    const results = await this.page.locator(this.locators.searchResults).all();
    
    for (const result of results) {
      const text = await result.textContent();
      expect(text.toLowerCase()).toContain(category.toLowerCase());
    }
  }

  /**
   * Clear search input
   */
  async clearSearch() {
    await this.page.fill(this.locators.searchInput, '');
  }
}

module.exports = SearchPage;

