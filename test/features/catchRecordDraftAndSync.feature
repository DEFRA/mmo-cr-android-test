@catchRecord
@draftAndSync
Feature: Continue a catch record after closing

    As a fisher
    I want my catch record progress to be saved and sent when I have a connection
    So that I do not lose my record when I leave the application or lose signal

    Background:
        Given I am signed in

    Scenario: Catch area map resumes after the app is minimised
        Given I have reached the catch area screen
        Then the catch area map is displayed
        When I minimise the app for 10 seconds
        Then the catch area map is displayed
        When I select a statistical sub area on the map
        Then the selected area is highlighted
