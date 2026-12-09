@catchRecord
Feature: Validate catch record ports, gear, species search, and delayed landing inputs

    As a fisher
    I want invalid or missing entries across ports, gear, species, and delayed landing screens to be rejected
    So that I cannot submit an incomplete or invalid catch record

    Background:
        Given I am signed in

    Scenario: Departure port must be selected before continuing
        Given I have reached the departure port screen
        When I open departure port search
        And I save and continue
        Then I should be on the departure port page

    Scenario: Non-matching departure port search shows no suggestions
        Given I have reached the departure port screen
        When I open departure port search
        And I search for "ZZZZZ" on the departure port screen
        Then no search suggestions are displayed on the departure port screen

    Scenario: Return port must be selected before continuing
        Given I have reached the departure port screen
        When I select departure port "Hastings"
        And I open return port search
        And I save and continue
        Then I should be on the return port page

    Scenario: Non-matching return port search shows no suggestions
        Given I have reached the departure port screen
        When I select departure port "Hastings"
        And I open return port search
        And I search for "ZZZZZ" on the return port screen
        Then no search suggestions are displayed on the return port screen

    Scenario: Gear must be selected before continuing
        Given I have reached the gear screen
        When I save and continue
        Then I should be on the gear page

    Scenario: Non-matching gear search shows no suggestions
        Given I have reached the gear screen
        When I search for "ZZZZZ" on the gear screen
        Then no search suggestions are displayed on the gear screen

    Scenario Outline: Reject invalid gear measurements
        Given I have reached the gear screen
        When I select gear "Seine nets" to enter measurements
        And I enter gear mesh size "<meshSize>" and shots "<shots>" and continue
        Then I should be on the gear measurement page

        Examples:
            | meshSize | shots |
            |          | 10    |
            | 0        | 10    |
            | -5       | 10    |
            | abc      | 10    |
            | 10       |       |
            | 10       | 0     |
            | 10       | -1    |
            | 10       | abc   |

    Scenario: At least one gear must be ticked on selected gears
        Given I have reached the gear screen
        When I proceed past gear measurements for "Seine nets" without selecting it
        Then I should be on the selected gears page

    Scenario: Species must be selected before continuing
        Given I have reached the species screen
        When I save and continue
        Then I should be on the species page

    Scenario: Non-matching species search shows no suggestions
        Given I have reached the species screen
        When I search for "ZZZZZ" on the species screen
        Then no search suggestions are displayed on the species screen

    Scenario: Delayed landing species must be selected when delayed landing is yes
        Given I have reached the delayed landing screen
        When I choose yes for delayed landing
        And I save and continue
        Then I should be on the delayed landing species page

    Scenario Outline: Reject invalid weight kept onboard for delayed landing species
        Given I have reached the delayed landing screen
        When I choose yes for delayed landing
        And I select a delayed landing species with weight "<weight>" and continue
        Then I should be on the delayed landing species page

        Examples:
            | weight |
            |        |
            | 0      |
            | -1     |
            | abc    |

    Scenario: Draft action must be selected before continuing
        Given I have reached the "Draft action" question
        When I continue without answering the "Draft action" question
        Then a message containing "Select what you want to do with this draft record" is displayed
