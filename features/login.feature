Feature: User Login
  As a user
  I want to log in to the application
  So that I can access my account and use the application features

  Background:
    Given I navigate to the application homepage

  @login @smoke
  Scenario: Successful login with valid credentials
    When I navigate to the login page
    And I enter username "testuser@example.com"
    And I enter password "TestPassword123!"
    And I click the login button
    Then I should be redirected to the dashboard
    And I should see the welcome message "Welcome back"

  @login @negative
  Scenario: Failed login with invalid credentials
    When I navigate to the login page
    And I enter username "invalid@example.com"
    And I enter password "WrongPassword"
    And I click the login button
    Then I should see an error message "Invalid username or password"
    And I should remain on the login page

  @login @negative
  Scenario: Failed login with empty username
    When I navigate to the login page
    And I enter username ""
    And I enter password "TestPassword123!"
    And I click the login button
    Then I should see a validation error "Username is required"

  @login @negative
  Scenario: Failed login with empty password
    When I navigate to the login page
    And I enter username "testuser@example.com"
    And I enter password ""
    And I click the login button
    Then I should see a validation error "Password is required"

  @login @datadriven
  Scenario Outline: Login with multiple user credentials
    When I navigate to the login page
    And I enter username "<username>"
    And I enter password "<password>"
    And I click the login button
    Then I should see "<expected_result>"

    Examples:
      | username              | password           | expected_result                    |
      | testuser@example.com  | TestPassword123!   | Welcome back                      |
      | admin@example.com     | AdminPass456!      | Welcome back                      |
      | invalid@example.com   | WrongPassword      | Invalid username or password      |
      | locked@example.com    | TestPassword123!   | Account is locked                 |

