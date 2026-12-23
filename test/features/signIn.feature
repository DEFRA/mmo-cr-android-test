@signIn
Feature: Android sign-in screen
    As a registered vessel owner, skipper, or agent
    I want to sign in to the application using my email address and password
    So that I can securely access my account and use the application's features

  Background:
    Given I am on the sign in screen

  Scenario: Displays the sign-in controls
    Then I should be on the sign in page
    And the sign-in controls are displayed

  Scenario: Expands and collapses the create account instructions
    Then the create account instructions are hidden
    When I open the create an account link
    Then the create account instructions are displayed
    When I open the create an account link
    Then the create account instructions are hidden

  Scenario: Keeps the expanded create account instructions visible after scrolling
    When I open the create an account link
    And I scroll the create account instructions into view
    Then the create account instructions are displayed

  Scenario: Opens the Reset your password screen from Sign in
    When I open the forgotten password link
    Then I should be on the reset your password page
    And the reset password controls are displayed

  Scenario: Accepts email and password input
    When I enter email "test@example.com"
    And I enter password "Password123!"
    Then the email field shows the entered email
    And the password field contains the entered password length
    And the password field is masked

  Scenario: Validates both empty fields without losing the sign-in controls
    When I enter email ""
    And I enter password ""
    Then the email field shows the entered email
    And the password field is empty
    And the sign-in button is displayed
    When I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "Enter your email address." is displayed
    And a sign-in error containing "Enter your password." is displayed

  Scenario: Shows an email-required message when email is empty
    When I enter email ""
    And I enter the test account password
    And I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "Enter your email address." is displayed

  Scenario: Shows a password-required message when password is empty
    When I enter the test account email
    And I enter password ""
    And I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "Enter your password." is displayed

  Scenario: Shows an error for an invalid email address
    When I enter email "not-an-email"
    And I enter the test account password
    And I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "The email address or password you entered is incorrect." is displayed

  Scenario: Shows an error when the test account password is incorrect
    When I enter an incorrect password for the test account
    And I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "The email address or password you entered is incorrect." is displayed

  Scenario: Shows an error for an unregistered email address
    When I enter email "unregistered-user@example.com"
    And I enter the test account password
    And I submit the sign-in form
    Then I should be on the sign in page
    And a sign-in error containing "The email address or password you entered is incorrect." is displayed

  Scenario: Signs in with valid test account credentials
    When I sign in with the test account credentials
    Then I should be on the home page
    When I sign out
    Then I should be on the sign in page

  @offline
  Scenario: Displays the offline notice when launched in offline mode
    When I launch the app in offline mode
    Then the offline notice is displayed

  @offline
  Scenario: Handles losing connectivity while on the sign-in screen
    When the device goes offline
    Then the offline notice is displayed
    When I tap sign in on the offline notice
    Then the offline notice is displayed
    When I go back online
    Then the offline notice is hidden
    And the sign-in controls are displayed
