@catchRecordPdf
Feature: Download catch record PDF
        As a mobile app service user
        I want to download a PDF of my previously submitted fishing catch record
        So that I can retain a copy of my fishing trip and catch information for future reference

    Background:
        Given I am signed in

    Scenario: Download PDF from the submission confirmation screen
        Given I have reached the catch record summary screen
        When I accept and submit the catch record
        Then I should be on the submission success page
        And a record reference is shown
        And the Download PDF option is displayed on the submission confirmation screen
        When I select Download PDF on the submission confirmation screen
        Then the catch record PDF is downloaded and saved
        And the downloaded PDF contains the expected catch record details

    # Submitted catch record detail screen from trip history is not yet available/verified in the app.
    @skip
    Scenario: Download PDF option is displayed when opening a submitted trip from trip history
        Given I have a catch record with status "Submitted"
        When I open my records list
        And I open a submitted catch record
        Then I should be on the submitted catch record page
        And the Download PDF option is displayed on the submitted catch record screen

    # Submitted catch record detail screen from trip history is not yet available/verified in the app.
    @skip
    Scenario: Download PDF of a previously submitted catch record from trip history
        Given I have a catch record with status "Submitted"
        When I open my records list
        And I open a submitted catch record
        And I select Download PDF on the submitted catch record screen
        Then the catch record PDF is downloaded and saved

    Scenario: Download PDF for a submitted trip with omitted optional weights
        Given I have reached the catch area screen
        And I select a catch area from the map
        And I search "At" and add species "Atlantic salmon"
        And I select the species "Atlantic salmon"
        And I enter "5" in the "above minimum size retained" weight field
        And I save and continue
        And I select no delayed landing
        Then I should be on the catch record summary page
        When I accept and submit the catch record
        Then I should be on the submission success page
        And the Download PDF option is displayed on the submission confirmation screen
        When I select Download PDF on the submission confirmation screen
        Then the catch record PDF is downloaded and saved
        And the downloaded PDF contains the expected catch record details

    @offline
    Scenario: Download PDF option is not displayed for an offline Complete/Pending submission
        Given I am offline
        And I have reached the catch record summary screen
        When I accept and submit the catch record
        Then I should be on the submission success page
        And the offline submission confirmation details are displayed
        And the Download PDF option is not displayed on the submission confirmation screen

    # AC8: Active internet connection is required to download a PDF for a submitted trip.
    # Submitted catch record detail screen from trip history is not yet available/verified in the app.
    @offline @skip
    Scenario: Download PDF requires an active internet connection
        Given I have a catch record with status "Submitted"
        And I am offline
        When I open my records list
        And I open a submitted catch record
        Then the Download PDF option is unavailable or an offline connectivity message is displayed

    # PDF title, sections, table headers, and submitted fields are validated in the automated scenarios above;
    # visual design styling and parity with the web-generated PDF require manual comparison.
    @manual @skip
    Scenario: Generated PDF matches the Under 10m Record of your catch design and Confluence mapping
        Given a fishing trip catch record has been submitted successfully
        When the catch record PDF is generated and downloaded
        Then the PDF follows the agreed "Under 10m: Record of your catch" design and structure
        And all trip, vessel, catch, and submission fields match the Confluence field mapping table
        And the PDF output is consistent with the web version

    # Multi-row catch validation is supported in PdfContentValidator, but multi-species/multi-gear Android UI
    # entry locators (SelectedSpeciesPage with multiple expanded species) are not yet verified against app XML.
    @manual @skip
    Scenario: Generated PDF accurately displays trip data and multiple catch entries
        Given a fishing trip with multiple catch entries has been submitted
        When the catch record PDF is downloaded and opened
        Then the PDF reflects the information recorded against the selected fishing trip
        And all catch entries are displayed accurately and consistently

    # AC5: Records can only be edited through the web service ("To edit trips ... use the web
    # service"), so the amendment cannot be made from the Android app. Verify manually.
    @manual @skip
    Scenario: Amended catch record PDF identifies the record as amended
        Given a submitted catch record has been edited and re-submitted on the web service
        When I open the amended catch record from my records list
        And I download the catch record PDF
        Then the PDF clearly identifies the record as amended
        And amendment information is displayed in accordance with the Confluence mapping table

    # AC6: Omitted optional catch weights are covered by "Download PDF for a submitted trip with omitted optional weights";
    # backend-unavailable fields (e.g. missing RSS number or submission/receipt timestamps) require backend verification.
    @manual @skip
    Scenario: Missing or unavailable information does not cause PDF generation to fail
        Given a submitted catch record has missing or unavailable optional fields
        When the catch record PDF is generated and downloaded
        Then PDF generation succeeds without error
        And missing or unavailable fields are handled consistently in the PDF

    # AC7: Role-based access permissions across different user roles require multiple role accounts or API tests.
    @manual @skip
    Scenario: PDF download complies with role-based access permissions
        Given a catch record has been submitted for a vessel
        When an authorised user accesses the submitted trip
        Then the Download PDF option is available and downloads the PDF
        When an unauthorised user attempts to access or download the catch record PDF
        Then access to download the PDF is denied
