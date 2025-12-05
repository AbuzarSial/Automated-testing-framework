Feature: Search Functionality
  As a user
  I want to search for products or content
  So that I can quickly find what I'm looking for

  Background:
    Given I navigate to the application homepage
    And I am logged in as a valid user

  @search @smoke
  Scenario: Successful search with valid keyword
    When I navigate to the search page
    And I enter search keyword "laptop"
    And I click the search button
    Then I should see search results displayed
    And the search results should contain "laptop"
    And I should see at least 1 search result

  @search @negative
  Scenario: Search with no results
    When I navigate to the search page
    And I enter search keyword "nonexistentproductxyz123"
    And I click the search button
    Then I should see a message "No results found"
    And I should see a suggestion to refine my search

  @search @negative
  Scenario: Search with empty keyword
    When I navigate to the search page
    And I enter search keyword ""
    And I click the search button
    Then I should see a validation error "Please enter a search term"

  @search @datadriven
  Scenario Outline: Search with multiple keywords
    When I navigate to the search page
    And I enter search keyword "<keyword>"
    And I click the search button
    Then I should see "<expected_message>"
    And the search results count should be "<result_count>"

    Examples:
      | keyword              | expected_message        | result_count |
      | laptop               | Search results          | at least 1   |
      | smartphone           | Search results          | at least 1   |
      | headphones           | Search results          | at least 1   |
      | nonexistentxyz123    | No results found        | 0            |
      | <empty>              | Please enter a search   | 0            |

  @search @advanced
  Scenario: Advanced search with filters
    When I navigate to the search page
    And I enter search keyword "electronics"
    And I apply price filter from "100" to "500"
    And I select category "Computers"
    And I click the search button
    Then I should see filtered search results
    And all results should be within price range "100" to "500"
    And all results should be in category "Computers"

