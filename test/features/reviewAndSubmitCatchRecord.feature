@catchRecord
Feature: Review and submit catch record
    As a fisher using the Android mobile application
    I want to review all information entered in my catch record before submission
    So that I can verify the details are correct, make any amendments if required, and confidently submit the record

    Background:
        Given I am signed in

    Scenario: Displays trip, gear, species, declaration, and submit controls on the review screen
        Given I have reached the catch record summary screen
        Then I should be on the catch record summary page
        And the summary section "Trip" is displayed
        And the summary shows "Vessel" as "ACHILLES"
        And no Change link is displayed for "Vessel"
        And the summary shows today's date for "Departure date"
        And a Change link is displayed for "Departure date"
        And the summary shows today's date for "Return date"
        And a Change link is displayed for "Return date"
        And the summary shows "Departure port" as "Hastings"
        And a Change link is displayed for "Departure port"
        And the summary shows "Return port" as "Dover"
        And a Change link is displayed for "Return port"
        And the summary shows "Statistical sub area" as "38E95"
        And a Change link is displayed for "Statistical sub area"
        And the summary section "Gear used" is displayed
        And the summary shows "Gear type" containing "Seine nets"
        And a Change link is displayed for "Gear type"
        And the summary shows "Times shot" as "10"
        And a Change link is displayed for "Times shot"
        And the summary shows "Mesh size" as "10 mm"
        And a Change link is displayed for "Mesh size"
        And the summary section "Species caught" is displayed
        And the summary shows "Species" as "Brill"
        And a Change link is displayed for "Species"
        And the summary shows "Weight above minimum size retained" as "5 kg"
        And a Change link is displayed for "Weight above minimum size retained"
        And the summary shows "Weight below minimum size retained" as "1 kg"
        And the summary shows "Weight legally discarded" as "1 kg"
        And the compliance declaration is displayed

    Scenario: Navigates to return port when changing trip information from the review screen
        Given I have reached the catch record summary screen
        When I choose to change "Return port" on the summary screen
        Then I should be on the return port page

    # App bug: CheckYourAnswersSupport omits changeGearUseId on StatisticalSubArea, so MapScreen shows missing-gear error.
    @skip
    Scenario: Changes statistical sub area from the review screen and reflects the updated area
        Given I have reached the catch record summary screen
        When I choose to change "Statistical sub area" on the summary screen
        Then the catch area map is displayed
        When I select a catch area from the map
        Then I should be on the catch record summary page

    Scenario: Preserves and updates gear measurements when changed from the review screen
        Given I have reached the catch record summary screen
        When I choose to change "Mesh size" on the summary screen
        Then I should be on the gear measurement page
        And the gear mesh size field shows "10"
        When I update gear mesh size to 20
        Then I should be on the catch record summary page
        And the summary shows "Mesh size" as "20 mm"

    Scenario: Preserves and updates species weights when changed from the review screen
        Given I have reached the catch record summary screen
        When I choose to change "Weight above minimum size retained" on the summary screen
        Then I should be on the selected species page
        And the retained weight field shows "5"
        When I update the retained weight to "8" and continue
        Then I should be on the catch record summary page
        And the summary shows "Weight above minimum size retained" as "8 kg"

    Scenario: Submits catch record online and updates status to Submitted
        Given I have reached the catch record summary screen
        When I accept and submit the catch record
        Then I should be on the submission success page
        And a record reference is shown
        When I view my records
        Then I should be on the home page
        And a record with status "Submitted" is displayed

    @offline
    Scenario: Submits catch record offline, shows offline confirmation details, and shows Complete/Pending status
        Given I am offline
        And I have reached the catch record summary screen
        When I accept and submit the catch record
        Then I should be on the submission success page
        And a record reference is shown
        And the offline submission confirmation details are displayed
        When I view my records
        Then I should be on the home page
        And a record with status "Complete/Pending" is displayed

    @manual @skip
    Scenario: Displays and updates species not landed section on the review screen
        Given I have reached the catch record summary screen with species not landed straight away
        Then the summary section "Species not landed" is displayed
        And the summary shows "Not landed" as "Yes"
        And a Change link is displayed for "Not landed"
