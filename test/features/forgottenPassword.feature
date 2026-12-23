@forgottenPassword
Feature: Forgotten password reset flow
        As a registered user of the Record Your Catch service
        I want to request a password reset code and create a new password
        So that access to the account can be regained securely

    Background:
        Given I am on the sign in screen

    Scenario: Displays the Reset your password screen from Sign in
        When I open the forgotten password link
        Then I should be on the reset your password page
        And the reset password controls are displayed

    Scenario Outline: Validates email address on Reset your password
        Given I am on the reset your password screen
        When I enter reset password email "<email>"
        And I submit the reset code request
        Then I should be on the reset your password page
        And a reset password validation error is displayed
        And the send reset code button is displayed

        Examples:
            | email        |
            |              |
            | not-an-email |

    Scenario: Sends a reset code and displays the Enter your reset code screen
        Given I am on the reset your password screen
        When I enter the test account email for password reset
        And I submit the reset code request
        Then a generic check your email confirmation is displayed
        And I should be on the enter your reset code page
        And the enter reset code controls are displayed

    Scenario: Does not disclose whether an account exists for an unregistered email
        Given I am on the reset your password screen
        When I enter reset password email "nonexistent-user@example.com"
        And I submit the reset code request
        Then a generic check your email confirmation is displayed
        And I should be on the enter your reset code page

    Scenario: Validates a blank reset code
        Given I am on the enter your reset code screen
        When I enter reset code ""
        And I submit the reset code
        Then I should be on the enter your reset code page
        And a reset code validation error is displayed

    Scenario: Shows an inline validation error for an incorrect reset code
        Given I am on the enter your reset code screen
        When I enter reset code "000000"
        And I submit the reset code
        Then I should be on the enter your reset code page
        And a reset code validation error is displayed
        And the enter reset code controls are displayed
        When I enter the valid reset code from email
        And I submit the reset code
        Then I should be on the create a new password page

    Scenario: Shows an expired error and allows requesting a new code
        Given I am on the enter your reset code screen
        When I enter an expired reset code
        And I submit the reset code
        Then I should be on the enter your reset code page
        And a message containing "expired" is displayed
        And the send a new code option is displayed
        When I select send a new code
        Then I should be on the reset your password page

    Scenario: Clears the email field when requesting a new reset code
        Given I am on the enter your reset code screen
        When I select send a new code
        Then I should be on the reset your password page
        And the reset password email field is empty
        When I enter the test account email for password reset
        And I submit the reset code request
        Then a generic check your email confirmation is displayed
        And I should be on the enter your reset code page
        When I enter the valid reset code from email
        And I submit the reset code
        Then I should be on the create a new password page

    Scenario: Retrieves the reset code from email, returns to the Android app, and proceeds to Create a new password
        Given I am on the enter your reset code screen
        When I retrieve the reset code from email
        And I return to the Android app
        Then the password-reset email contains a reset code
        And I should be on the enter your reset code page
        When I enter the retrieved reset code
        And I submit the reset code
        Then I should be on the create a new password page
        And the create new password controls are displayed

    Scenario: Toggles password visibility independently for both password fields
        Given I am on the create a new password screen
        When I enter new password "NewPassword123!"
        And I enter confirm new password "NewPassword123!"
        Then the new password field is masked
        And the confirm new password field is masked
        When I select "Show" for the new password field
        Then the new password field is visible
        And the confirm new password field is masked
        When I select "Hide" for the new password field
        Then the new password field is masked
        When I select "Show" for the confirm new password field
        Then the confirm new password field is visible
        And the new password field is masked
        When I select "Hide" for the confirm new password field
        Then the confirm new password field is masked

    Scenario: Validates new password minimum length requirement
        Given I am on the create a new password screen
        When I enter new password "Short1!"
        And I enter confirm new password "Short1!"
        And I save the new password
        Then I should be on the create a new password page
        And a create new password validation error is displayed
        And a message containing "at least 8 characters" is displayed

    Scenario: Validates that new password and confirm new password match
        Given I am on the create a new password screen
        When I enter new password "NewPassword123!"
        And I enter confirm new password "DifferentPassword123!"
        And I save the new password
        Then I should be on the create a new password page
        And a create new password validation error is displayed

    Scenario Outline: Validates mandatory new password fields
        Given I am on the create a new password screen
        When I enter new password "<newPassword>"
        And I enter confirm new password "<confirmPassword>"
        And I save the new password
        Then I should be on the create a new password page
        And a create new password validation error is displayed

        Examples:
            | newPassword     | confirmPassword |
            |                 | NewPassword123! |
            | NewPassword123! |                 |

    Scenario: Saves the new password, shows confirmation, and returns to Sign in
        Given I am on the create a new password screen
        When I enter new password "NewPassword123!"
        And I enter confirm new password "NewPassword123!"
        And I save the new password
        Then I should be on the password reset confirmation page
        And the password reset confirmation controls are displayed
        When I select sign in from the password reset confirmation
        Then I should be on the sign in page
        And the sign-in controls are displayed

    @e2ePasswordReset
    Scenario: Completes end-to-end password reset flow
        When I open the forgotten password link
        Then I should be on the reset your password page
        When I enter the test account email for password reset
        And I submit the reset code request
        Then a generic check your email confirmation is displayed
        And I should be on the enter your reset code page
        When I enter the valid reset code from email
        And I submit the reset code
        Then I should be on the create a new password page
        When I enter new password "NewPassword123!"
        And I enter confirm new password "NewPassword123!"
        And I save the new password
        Then I should be on the password reset confirmation page
        And the password reset confirmation controls are displayed
        When I select sign in from the password reset confirmation
        Then I should be on the sign in page
        When I sign in with the test account email and password "NewPassword123!"
        Then I should be on the home page

    @offline
    Scenario: Displays the offline sign-in screen when offline on Sign in
        Given I am offline
        Then I should be on the sign in page
        And the sign-in controls are displayed

    @offline
    Scenario: Handles network failure when requesting a reset code
        Given I am on the reset your password screen
        And I am offline
        When I enter the test account email for password reset
        And I submit the reset code request
        Then I should be on the reset your password page
        And a network or service error message is displayed
        And the send reset code button is displayed

    @offline
    Scenario: Handles network failure when submitting a reset code
        Given I am on the enter your reset code screen
        And the device goes offline
        When I enter reset code "123456"
        And I submit the reset code
        Then I should be on the enter your reset code page

    @offline
    Scenario: Handles network failure when saving a new password
        Given I am on the create a new password screen
        And the device goes offline
        When I enter new password "NewPassword123!"
        And I enter confirm new password "NewPassword123!"
        And I save the new password
        Then I should be on the create a new password page
