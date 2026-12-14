@catchRecord @notification
Feature: Offline catch record submission notification
    As a Catch Recording App user
    I want to receive a mobile notification when a catch record created offline is successfully submitted after connectivity is restored
    So that I know my catch record has been received successfully without needing to manually check the app

    Background:
        Given I am signed in

    @offline
    Scenario: No submission notification is displayed while an offline catch record remains Complete/Pending
        Given I am offline
        And I have a catch record awaiting sync
        Then a record with status "Complete/Pending" is displayed
        And no catch record submission notification is displayed

    @offline
    Scenario: Mobile notification is displayed when a single offline catch record is submitted after connectivity is restored
        Given I am offline
        And I have a catch record awaiting sync
        And no catch record submission notification is displayed
        When I go back online
        Then a single catch record submission notification is displayed
        And a record with status "Submitted" is displayed

    @offline
    Scenario: Mobile notification is displayed without reopening the app when connectivity is restored in the background
        Given I am offline
        And I have a catch record awaiting sync
        And no catch record submission notification is displayed
        When I send the application to the background
        And connectivity is restored in the background
        Then a single catch record submission notification is displayed
        When I reopen the application
        Then a record with status "Submitted" is displayed

    @offline
    Scenario: Only one submission notification is generated for the same offline catch record
        Given I am offline
        And I have a catch record awaiting sync
        When I go back online
        Then a single catch record submission notification is displayed
        And a record with status "Submitted" is displayed
        When I leave and reopen the application
        And I am signed in
        Then exactly 1 catch record submission notification is displayed

    @offline
    Scenario: Consolidated mobile notification is displayed when multiple offline catch records are submitted together
        Given I am offline
        And I have 2 catch records awaiting sync
        And no catch record submission notification is displayed
        When I go back online
        Then a multiple catch records submission notification is displayed
        And a record with status "Submitted" is displayed

    # Triggering a backend failure during automatic background sync requires backend fault injection.
    @manual @skip @offline
    Scenario: No submission notification is displayed when syncing a pending offline catch record fails
        Given I am offline
        And I have a catch record awaiting sync
        And the submission endpoint returns a server error
        When I go back online
        Then a record with status "Complete/Pending" is displayed
        And no catch record submission notification is displayed
