import { Given, Then, When } from '@wdio/cucumber-framework';
import androidFlowNavigator from '../helpers/androidFlowNavigator';
import NetworkHelper from '../helpers/networkHelper';
import homePage from '../page-objects/app/homePage';
import submissionSuccessPage from '../page-objects/submission/submissionSuccessPage';
import { completedCatchRecordData, offlineCatchRecordData } from '../data/catchRecordSync.data';
import type { CatchRecordWorld } from '../support/world';

async function createCatchRecordWithStatus(status: string, offline: boolean) {
    if (offline) {
        await NetworkHelper.goOffline();
    }
    await androidFlowNavigator.submitCatchRecord(
        offline ? offlineCatchRecordData : completedCatchRecordData,
    );
    await expect(submissionSuccessPage.heading).toBeDisplayed();
    await submissionSuccessPage.clickViewRecords();
    await homePage.waitForRecordWithStatus(status);
}

When('I continue the draft catch record', async () => {
    await homePage.continueDraftRecord();
});

When('I delete the draft catch record', async function (this: CatchRecordWorld) {
    await homePage.goToHome();
    this.deletedDraftTripId = await homePage.deleteDraftRecord();
});

Then('the deleted draft catch record is not displayed', async function (this: CatchRecordWorld) {
    if (!this.deletedDraftTripId) {
        throw new Error('No draft catch record has been deleted in this scenario');
    }
    await homePage.expectAbsentWhileScrolling(
        homePage.recordWithTripId(this.deletedDraftTripId),
        `the deleted draft with Trip ID ${this.deletedDraftTripId}`,
    );
});

When('I leave and reopen the application', async () => {
    await homePage.close();
    await homePage.openApp();
});

When('I minimise the app for {int} seconds', async (seconds: number) => {
    await homePage.moveToBackground(seconds);
});

// Each record is a full journey through the app, which can exceed the default step timeout remotely.
const recordSetupTimeout = 5 * 60 * 1000;

Given('I have a catch record awaiting sync', { timeout: recordSetupTimeout }, async () => {
    await createCatchRecordWithStatus('Complete/Pending', true);
});

Given(
    'I have {int} catch records awaiting sync',
    { timeout: 3 * recordSetupTimeout },
    async (count: number) => {
        if (count < 1) {
            throw new Error(`Expected at least 1 catch record awaiting sync, got ${count}`);
        }
        for (let i = 0; i < count; i += 1) {
            await createCatchRecordWithStatus('Complete/Pending', true);
        }
    },
);

Given(
    'I have a catch record with status {string}',
    { timeout: recordSetupTimeout },
    async (status: string) => {
        switch (status) {
            case 'Draft':
                await androidFlowNavigator.createDraftCatchRecord(completedCatchRecordData.vessel);
                break;
            case 'Unsent':
            case 'Complete/Pending':
                await createCatchRecordWithStatus('Complete/Pending', true);
                break;
            case 'Submitted':
                await createCatchRecordWithStatus('Submitted', false);
                break;
            default:
                throw new Error(`Unsupported catch record status: ${status}`);
        }
    },
);

When('I open my records list', async () => {
    await homePage.waitForHeading();
});
