Feature: Form Submission
  As a user
  I want to submit forms with my information
  So that I can register, contact support, or update my profile

  Background:
    Given I navigate to the application homepage

  @form @smoke
  Scenario: Successful contact form submission
    When I navigate to the contact page
    And I fill in the contact form with:
      | field      | value                |
      | name       | John Doe             |
      | email      | john.doe@example.com |
      | subject    | Inquiry              |
      | message    | This is a test message |
    And I click the submit button
    Then I should see a success message "Thank you for your message"
    And the form should be cleared

  @form @negative
  Scenario: Form submission with missing required fields
    When I navigate to the contact page
    And I fill in the contact form with:
      | field      | value                |
      | name       |                      |
      | email      | john.doe@example.com |
      | subject    |                      |
      | message    | This is a test message |
    And I click the submit button
    Then I should see validation errors for required fields
    And I should remain on the contact page

  @form @negative
  Scenario: Form submission with invalid email format
    When I navigate to the contact page
    And I fill in the contact form with:
      | field      | value                |
      | name       | John Doe             |
      | email      | invalid-email        |
      | subject    | Inquiry              |
      | message    | This is a test message |
    And I click the submit button
    Then I should see a validation error "Please enter a valid email address"

  @form @datadriven
  Scenario Outline: Form submission with multiple data sets
    When I navigate to the contact page
    And I fill in name "<name>"
    And I fill in email "<email>"
    And I fill in subject "<subject>"
    And I fill in message "<message>"
    And I click the submit button
    Then I should see "<expected_result>"

    Examples:
      | name       | email                 | subject      | message              | expected_result                    |
      | John Doe   | john@example.com      | Inquiry      | Test message         | Thank you for your message         |
      | Jane Smith | jane@example.com      | Support      | Need help            | Thank you for your message         |
      |            | john@example.com      | Inquiry      | Test message         | Please fill in all required fields |
      | John Doe   | invalid-email         | Inquiry      | Test message         | Please enter a valid email address |
      | John Doe   | john@example.com      |              | Test message         | Please fill in all required fields |

  @form @registration
  Scenario: User registration form submission
    When I navigate to the registration page
    And I fill in registration form with:
      | field          | value                |
      | firstName      | John                 |
      | lastName       | Doe                  |
      | email          | john.doe@example.com |
      | password       | SecurePass123!       |
      | confirmPassword| SecurePass123!       |
      | phone          | 1234567890           |
    And I accept the terms and conditions
    And I click the register button
    Then I should see a success message "Registration successful"
    And I should be redirected to the login page

  @form @registration @negative
  Scenario: Registration with password mismatch
    When I navigate to the registration page
    And I fill in registration form with:
      | field          | value                |
      | firstName      | John                 |
      | lastName       | Doe                  |
      | email          | john.doe@example.com |
      | password       | SecurePass123!       |
      | confirmPassword| DifferentPass456!    |
    And I click the register button
    Then I should see an error message "Passwords do not match"

