import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class CatchRecordSummaryPage extends BasePage {
    get heading() {
        return $('//android.widget.TextView[@text="Check your catch record" and @heading="true"]');
    }

    sectionHeading(title: string) {
        return $(`//android.widget.TextView[@text="${title}" and @heading="true"]`);
    }

    fieldValue(label: string) {
        return $(
            `//android.widget.TextView[@text="${label}"]/following-sibling::android.widget.TextView[1]`,
        );
    }

    changeLink(rowLabel: string) {
        return $(`//android.widget.Button[@content-desc="Change ${rowLabel}"]`);
    }

    get declarationIntro() {
        return $(
            '//android.widget.TextView[@text="By submitting this record, you agree that the information you\'ve given is complete and correct."]',
        );
    }

    get declarationConfirming() {
        return $(
            '//android.widget.TextView[@text="By submitting your catch record, you\'re confirming"]',
        );
    }

    get acceptAndSubmitButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Accept and submit trip details"]]',
        );
    }

    textContaining(text: string) {
        return this.textContainingAnyOf([text]);
    }

    private async reveal(element: ChainablePromiseElement, maxSwipes = 10) {
        if (!(await element.isDisplayed())) {
            await this.scrollToTop();
            await this.scrollUntilDisplayed(element, { maxSwipes });
        }
    }

    async scrollToText(text: string) {
        logStep(`Scrolling summary to "${text}"`);
        await this.reveal(this.textContaining(text));
    }

    async scrollToElement(element: ChainablePromiseElement) {
        await this.reveal(element);
    }

    async getFieldValue(label: string): Promise<string> {
        logStep(`Getting field value for ${label}`);
        const field = this.fieldValue(label);
        await this.reveal(field);
        await field.waitForDisplayed();
        return field.getText();
    }

    async clickChange(rowLabel: string) {
        logStep(`Clicking Change for ${rowLabel}`);
        const link = this.changeLink(rowLabel);
        await this.reveal(link);
        await link.waitForDisplayed();
        await link.click();
    }

    async acceptAndSubmit() {
        logStep('Clicking accept and submit');
        await this.scrollUntilDisplayed(this.acceptAndSubmitButton, { maxSwipes: 10 });
        await this.acceptAndSubmitButton.waitForDisplayed({ timeout: 1000 });
        await this.acceptAndSubmitButton.click();
    }
}

export default new CatchRecordSummaryPage();
