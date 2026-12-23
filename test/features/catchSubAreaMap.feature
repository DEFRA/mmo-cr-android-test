@catchSubAreaMap
Feature: Select statistical sub area using the map
    As a fisher
    I want to select the statistical sub area where the majority of my catch was caught using either an interactive map or a list of statistical sub areas
    So that I can quickly and accurately record the location of my fishing activity in the way that best suits me.

  Background:
    Given I am signed in
    And I have reached the catch area screen

  Scenario: Select area using the map
    Given the catch area map is displayed
    When I select a statistical sub area on the map
    Then the selected area is highlighted
    And I proceed to the next step of the catch recording journey

  Scenario: Save selected area
    Given the catch area map is displayed
    When I select a statistical sub area on the map
    Then I proceed to the next step of the catch recording journey
    When I select species with the following weights:
      | species         | retained | below minimum | discarded |
      | Atlantic salmon |        5 |             1 |         1 |
    And I select no delayed landing
    Then the selected statistical sub area is attached to the catch record

  # The map screen no longer has a Save and continue button; selecting an area saves it and moves on.
  @skip
  Scenario: No area selected
    Given the catch area map is displayed
    When I select Save and Continue without selecting an area
    Then a message containing "Select the statistical sub area where the majority of your catch was caught." is displayed

  Scenario: Zoom in and out of the map
    Given the catch area map is displayed
    # The map opens fully zoomed in, so zoom out before zooming back in.
    When I zoom out on the map
    Then the map view changes
    When I zoom in on the map
    Then the map view changes

  Scenario: Drag the map in each direction
    Given the catch area map is displayed
    And I zoom in on the map
    When I drag the map up
    Then the map view changes
    When I drag the map down
    Then the map view changes
    When I drag the map left
    Then the map view changes
    When I drag the map right
    Then the map view changes

  @offline
  Scenario: Allows falling back to Other catch sub area when offline
    Given the catch area map is displayed
    And the device goes offline
    When I choose the "Other" catch area
    Then the catch sub area screen is displayed
