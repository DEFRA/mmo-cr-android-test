import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    anyOf,
    buttonWithContentDescContaining,
    buttonXPath,
    checkableWithText,
    clickableWithText,
    containsAny,
    textViewWithText,
    textViewWithTextXPath,
} from '../../helpers/locators';

export class HomePage extends BasePage {
    get heading() {
        return textViewWithText('Your catch records');
    }

    get createRecordButton() {
        return clickableWithText('Create a new catch record');
    }

    // Editable rows (e.g. Draft) are a button announced as "<date>, <vessel>, <status>, Trip ID <id>";
    // read-only rows (e.g. Submitted) render the status as a separate text view inside the row.
    recordWithStatus(status: string) {
        return anyOf(
            buttonXPath(containsAny([`, ${status}, `], '@content-desc')),
            `//android.widget.HorizontalScrollView${textViewWithTextXPath(status)}`,
        );
    }

    async waitForRecordWithStatus(status: string, timeout = 15000) {
        logStep(`Waiting for a record with status: ${status}`);
        const record = this.recordWithStatus(status);
        let attempt = 0;
        // Check the top of the list first while syncing; only sweep downward periodically.
        await browser.waitUntil(
            async () => {
                if (await record.isDisplayed()) {
                    return true;
                }
                attempt += 1;
                if (attempt % 3 === 0) {
                    if (await this.scrollUntilDisplayed(record, { maxSwipes: 3 })) {
                        return true;
                    }
                    await this.scrollToTop();
                }
                return false;
            },
            { timeout, timeoutMsg: `No record with status "${status}" was displayed` },
        );
    }

    get homeTab() {
        return clickableWithText('Home');
    }

    get completeDraftOption() {
        return checkableWithText('Complete catch record');
    }

    get deleteDraftOption() {
        return checkableWithText('Delete catch record');
    }

    get confirmDeleteDraftButton() {
        return clickableWithText('Delete draft');
    }

    async openDraftRecord(waitForDraft = true) {
        logStep('Opening draft catch record');
        const draft = this.recordWithStatus('Draft');
        if (waitForDraft) {
            await this.waitForRecordWithStatus('Draft');
        }
        await draft.click();
        await this.completeDraftOption.waitForDisplayed();
    }

    async continueDraftRecord() {
        logStep('Continuing draft catch record');
        await this.openDraftRecord();
        await this.completeDraftOption.click();
        await this.saveAndContinue();
    }

    async openSubmittedRecord() {
        logStep('Opening submitted catch record');
        await this.waitForRecordWithStatus('Submitted');
        await this.tap(this.recordWithStatus('Submitted'));
    }

    recordWithTripId(tripId: string) {
        return buttonWithContentDescContaining(`, Trip ID ${tripId}`);
    }

    // The records list keeps its scroll position, which can leave the heading above the viewport.
    async waitForHeading() {
        if (!(await this.heading.isDisplayed())) {
            await this.scrollToTop();
        }
        await this.heading.waitForDisplayed();
    }

    async goToHome() {
        if (await this.heading.isDisplayed()) {
            return;
        }
        logStep('Navigating to home page');
        await this.tap(this.homeTab);
        await this.waitForHeading();
    }

    // Returns the Trip ID of the deleted draft so callers can confirm it has gone.
    async deleteDraftRecord(): Promise<string> {
        logStep('Deleting draft catch record');
        await this.waitForRecordWithStatus('Draft');
        const description = await this.recordWithStatus('Draft').getAttribute('content-desc');
        const tripId = /Trip ID (\S+)/.exec(description ?? '')?.[1];
        if (!tripId) {
            throw new Error(`Could not read the Trip ID from draft record "${description}"`);
        }
        await this.openDraftRecord(false);
        await this.deleteDraftOption.click();
        await this.saveAndContinue();
        await this.tap(this.confirmDeleteDraftButton);
        await this.waitForHeading();
        return tripId;
    }

    async clickCreateRecordButton() {
        logStep('Clicking create record button');
        await this.tap(this.createRecordButton);
    }
}

export default new HomePage();
