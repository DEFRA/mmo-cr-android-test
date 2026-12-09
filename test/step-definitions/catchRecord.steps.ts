import { Given, Then, When } from '@wdio/cucumber-framework';
import type { DataTable } from '@wdio/cucumber-framework';
import androidFlowNavigator from '../helpers/androidFlowNavigator';
import { completedCatchRecordData } from '../data/catchRecordSync.data';
import catchAreaPage from '../page-objects/catch-area/catchAreaPage';
import catchRecordSummaryPage from '../page-objects/submission/catchRecordSummaryPage';
import catchSubAreaPage from '../page-objects/catch-area/catchSubAreaPage';
import gearMeasurementPage from '../page-objects/gear/gearMeasurementPage';
import homePage from '../page-objects/app/homePage';
import selectedSpeciesPage from '../page-objects/species/selectedSpeciesPage';
import submissionSuccessPage from '../page-objects/submission/submissionSuccessPage';
import tripEndDatePage from '../page-objects/trip/tripEndDatePage';
import tripStartDatePage from '../page-objects/trip/tripStartDatePage';
import tripTodayPage from '../page-objects/trip/tripTodayPage';
import { logInfo } from '../common/logger';
import { formatDate } from '../common/dateHelper';
import type { CatchRecordWorld } from '../support/world';

function dateFromPhrase(phrase: string) {
    const date = new Date();
    if (phrase !== 'today') {
        const days = Number.parseInt(phrase, 10);
        const offset = phrase.includes('from today') ? days : -days;
        date.setDate(date.getDate() + offset);
    }
    return formatDate(date);
}

Given(
    /^I have reached the catch record summary screen( with species not landed straight away)?$/,
    async (delayedLanding: string | undefined) => {
        await androidFlowNavigator.reachCatchRecordSummary({
            ...completedCatchRecordData,
            catchArea: '38E95',
            delayedLanding: Boolean(delayedLanding),
        });
    },
);

When('I start a catch record', async () => {
    await androidFlowNavigator.startCatchRecord();
});

Given('I have reached the catch area screen', async () => {
    await androidFlowNavigator.reachCatchArea(completedCatchRecordData);
});

When('I select vessel {string}', async (vessel: string) => {
    await androidFlowNavigator.selectVessel(vessel);
});

When(
    /^I (try to )?enter a trip (start|end) date of (today|\d+ days? (?:ago|from today))$/,
    async function (
        this: CatchRecordWorld,
        tryOnly: string | undefined,
        bound: 'start' | 'end',
        when: string,
    ) {
        const { day, month, year } = dateFromPhrase(when);
        if (bound === 'start') {
            await tripTodayPage.heading.waitForDisplayed();
            await tripTodayPage.selectNo();
        } else {
            await tripEndDatePage.heading.waitForDisplayed();
        }
        const page = bound === 'start' ? tripStartDatePage : tripEndDatePage;
        if (tryOnly && when.includes('from today')) {
            const accepted = await page.tryEnterDate(day, month, year);
            this.dateRejectedByPicker = !accepted;
            if (accepted) {
                await page.saveAndContinue();
            }
            return;
        }
        if (tryOnly) {
            await page.enterDate(day, month, year);
            await page.saveAndContinue();
        } else {
            await page.enterDateAndContinue(day, month, year);
        }
    },
);

Then(
    /^the future trip (start|end) date is rejected$/,
    async function (this: CatchRecordWorld, bound: 'start' | 'end') {
        if (this.dateRejectedByPicker) {
            return;
        }
        const page = bound === 'start' ? tripStartDatePage : tripEndDatePage;
        await expect(page.heading).toBeDisplayed();
    },
);

When('I select a trip for today', async () => {
    await androidFlowNavigator.selectTripDates(true);
});

When(
    'I select departure port {string} and return port {string}',
    async (departurePort: string, returnPort: string) => {
        await androidFlowNavigator.selectPorts(departurePort, returnPort);
    },
);

When(
    'I select gear {string} with mesh size {int} and {int} shots',
    async (gear: string, meshSize: number, shots: number) => {
        await androidFlowNavigator.selectGear(gear, meshSize, shots);
    },
);

When('I manually select catch area {string}', async (area: string) => {
    await androidFlowNavigator.selectAreas(area);
});

When('I select a catch area from the map', async () => {
    await androidFlowNavigator.selectAreas();
});

Then('the catch area map is displayed', async () => {
    await catchAreaPage.heading.waitForDisplayed();
    await expect(catchAreaPage.map).toBeDisplayed();
});

When('I choose the "Other" catch area', async () => {
    await catchAreaPage.clickOther();
});

Then('the catch sub area screen is displayed', async () => {
    await catchSubAreaPage.scrollToTop();
    await expect(catchSubAreaPage.heading).toBeDisplayed();
});

When('I select species with the following weights:', async (table: DataTable) => {
    const rows = table.hashes();
    if (rows.length !== 1) {
        throw new Error(`Expected one species weights row, received ${rows.length}`);
    }

    const row = rows[0];
    if (!row) {
        throw new Error('Species weights table must include one data row');
    }

    const { species, retained, 'below minimum': belowMin, discarded } = row;
    if (!species || !retained || !belowMin || !discarded) {
        throw new Error(
            'Species weights table must include species, retained, below minimum, and discarded',
        );
    }

    await androidFlowNavigator.selectSpecies(species, retained, belowMin, discarded);
});

When(/^I select (a|no) delayed landing$/, async (choice: string) => {
    await androidFlowNavigator.selectDelayedLanding(choice === 'a');
});

When('I accept and submit the catch record', async () => {
    await catchRecordSummaryPage.acceptAndSubmit();
});

When('I view my records', async () => {
    await submissionSuccessPage.clickViewRecords();
});

When('I choose to change {string} on the summary screen', async (rowLabel: string) => {
    await catchRecordSummaryPage.clickChange(rowLabel);
});

When('I update gear mesh size to {int}', async (meshSize: number) => {
    await gearMeasurementPage.enterMeshSize(meshSize);
    await gearMeasurementPage.saveAndContinue();
});

When('I update the retained weight to {string} and continue', async (weight: string) => {
    await selectedSpeciesPage.enterRetainedWeight(weight);
    await selectedSpeciesPage.saveAndContinue();
});

Then('the summary shows {string} as {string}', async (field: string, value: string) => {
    expect(await catchRecordSummaryPage.getFieldValue(field)).toEqual(value);
});

Then('the summary shows {string} containing {string}', async (field: string, expected: string) => {
    expect(await catchRecordSummaryPage.getFieldValue(field)).toContain(expected);
});

Then("the summary shows today's date for {string}", async (field: string) => {
    const { day, month, year } = formatDate(new Date());
    expect(await catchRecordSummaryPage.getFieldValue(field)).toEqual(`${day}/${month}/${year}`);
});

Then('the summary section {string} is displayed', async (title: string) => {
    const section = catchRecordSummaryPage.sectionHeading(title);
    await catchRecordSummaryPage.scrollToElement(section);
    await expect(section).toBeDisplayed();
});

Then('a Change link is displayed for {string}', async (rowLabel: string) => {
    const link = catchRecordSummaryPage.changeLink(rowLabel);
    await catchRecordSummaryPage.scrollToElement(link);
    await expect(link).toBeDisplayed();
});

Then('no Change link is displayed for {string}', async (rowLabel: string) => {
    await expect(catchRecordSummaryPage.changeLink(rowLabel)).not.toBeExisting();
});

Then('the compliance declaration is displayed', async () => {
    await catchRecordSummaryPage.scrollUntilDisplayed(catchRecordSummaryPage.declarationIntro, {
        maxSwipes: 10,
    });
    await expect(catchRecordSummaryPage.declarationIntro).toBeDisplayed();
    await catchRecordSummaryPage.scrollUntilDisplayed(
        catchRecordSummaryPage.declarationConfirming,
        {
            maxSwipes: 2,
        },
    );
    await expect(catchRecordSummaryPage.declarationConfirming).toBeDisplayed();
    await catchRecordSummaryPage.scrollUntilDisplayed(
        catchRecordSummaryPage.acceptAndSubmitButton,
        { maxSwipes: 5 },
    );
    await expect(catchRecordSummaryPage.acceptAndSubmitButton).toBeDisplayed();
});

Then('the gear mesh size field shows {string}', async (value: string) => {
    await expect(gearMeasurementPage.meshSizeField).toHaveText(value);
});

Then('the retained weight field shows {string}', async (value: string) => {
    await selectedSpeciesPage.scrollUntilDisplayed(selectedSpeciesPage.retainedWeightField);
    await expect(selectedSpeciesPage.retainedWeightField).toHaveText(value);
});

Then('the offline submission confirmation details are displayed', async () => {
    await expect(submissionSuccessPage.offlineSavedMessage).toBeDisplayed();
    await expect(submissionSuccessPage.checkRecordsDescription).toBeDisplayed();
    await expect(submissionSuccessPage.within24HoursNotice).toBeDisplayed();
    await expect(submissionSuccessPage.viewRecordsButton).toBeDisplayed();
});

Then('a record reference is shown', async function (this: CatchRecordWorld) {
    const referenceId = await submissionSuccessPage.getRecordReference();
    expect(referenceId).toBeTruthy();
    this.expectedPdfReference = referenceId;
    logInfo(`Catch record reference: ${referenceId}`);
});

Then('a record with status {string} is displayed', async (status: string) => {
    await homePage.waitForRecordWithStatus(status);
});
