import { Given, Then, When } from '@wdio/cucumber-framework';
import androidFlowNavigator from '../helpers/androidFlowNavigator';
import { completedCatchRecordData } from '../data/catchRecordSync.data';
import type { BaseSearchPage } from '../page-objects/base/baseSearchPage';
import gearMeasurementPage from '../page-objects/gear/gearMeasurementPage';
import gearPage from '../page-objects/gear/gearPage';
import selectedGearsPage from '../page-objects/gear/selectedGearsPage';
import delayedLandingPage from '../page-objects/species/delayedLandingPage';
import delayedLandingSpeciesPage from '../page-objects/species/delayedLandingSpeciesPage';
import speciesPage from '../page-objects/species/speciesPage';
import departurePortPage from '../page-objects/trip/departurePortPage';
import returnPortPage from '../page-objects/trip/returnPortPage';

type SearchScreen = 'departure port' | 'return port' | 'gear' | 'species';

const searchPages: Record<SearchScreen, BaseSearchPage> = {
    'departure port': departurePortPage,
    'return port': returnPortPage,
    gear: gearPage,
    species: speciesPage,
};

Given('I have reached the departure port screen', async () => {
    await androidFlowNavigator.reachDeparturePort(completedCatchRecordData);
});

Given('I have reached the gear screen', async () => {
    await androidFlowNavigator.reachGear(completedCatchRecordData);
});

Given('I have reached the species screen', async () => {
    await androidFlowNavigator.reachSpecies(completedCatchRecordData);
});

Given('I have reached the delayed landing screen', async () => {
    await androidFlowNavigator.reachDelayedLanding(completedCatchRecordData);
});

When('I open departure port search', async () => {
    await departurePortPage.clickAddPort();
});

When('I select departure port {string}', async (port: string) => {
    await departurePortPage.heading.waitForDisplayed();
    await departurePortPage.clickAddPort();
    await departurePortPage.searchSelectAndContinue(port, port);
    await returnPortPage.heading.waitForDisplayed();
});

When('I open return port search', async () => {
    await returnPortPage.clickAddPort();
});

When(
    /^I search for "([^"]*)" on the (departure port|return port|gear|species) screen$/,
    async (query: string, screen: SearchScreen) => {
        await searchPages[screen].enterSearchText(query, false);
    },
);

Then(
    /^no search suggestions are displayed on the (departure port|return port|gear|species) screen$/,
    async (screen: SearchScreen) => {
        const page = searchPages[screen];
        expect(await page.isDisplayedWithin(page.firstSuggestion)).toBe(false);
    },
);

When('I select gear {string} to enter measurements', async (gear: string) => {
    await gearPage.heading.waitForDisplayed();
    await gearPage.searchSelectAndContinue(gear, gear);
    await gearMeasurementPage.heading.waitForDisplayed();
});

When(
    'I enter gear mesh size {string} and shots {string} and continue',
    async (meshSize: string, shots: string) => {
        await gearMeasurementPage.enterMeshSize(meshSize);
        if (await gearMeasurementPage.shotsField.isExisting()) {
            await gearMeasurementPage.enterShots(shots);
        }
        await gearMeasurementPage.saveAndContinue();
    },
);

When('I proceed past gear measurements for {string} without selecting it', async (gear: string) => {
    await gearPage.heading.waitForDisplayed();
    await gearPage.searchSelectAndContinue(gear, gear);
    await gearMeasurementPage.heading.waitForDisplayed();
    await gearMeasurementPage.enterMeasurementsAndContinue(
        completedCatchRecordData.gear.meshSize,
        completedCatchRecordData.gear.shots,
    );
    await selectedGearsPage.heading.waitForDisplayed();
    await selectedGearsPage.saveAndContinue();
});

When('I choose yes for delayed landing', async () => {
    await delayedLandingPage.selectYesAndContinue();
    await delayedLandingSpeciesPage.heading.waitForDisplayed();
});

When(
    'I select a delayed landing species with weight {string} and continue',
    async (weight: string) => {
        await delayedLandingSpeciesPage.selectSpecies();
        await delayedLandingSpeciesPage.enterWeightKeptOnboard(weight);
        await delayedLandingSpeciesPage.saveAndContinue();
    },
);
