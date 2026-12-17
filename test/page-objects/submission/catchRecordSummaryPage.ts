import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    buttonWithContentDesc,
    clickableWithText,
    headingWithText,
    textContainingAnyOf,
    textViewWithText,
    xpathLiteral,
} from '../../helpers/locators';

export class CatchRecordSummaryPage extends BasePage {
    get heading() {
        return headingWithText('Check your catch record');
    }

    sectionHeading(title: string) {
        return headingWithText(title);
    }

    fieldValue(label: string) {
        return $(
            `//android.widget.TextView[@text=${xpathLiteral(label)}]/following-sibling::android.widget.TextView[1]`,
        );
    }

    changeLink(rowLabel: string) {
        return buttonWithContentDesc(`Change ${rowLabel}`);
    }

    get declarationIntro() {
        return textViewWithText(
            "By submitting this record, you agree that the information you've given is complete and correct.",
        );
    }

    get declarationConfirming() {
        return textViewWithText("By submitting your catch record, you're confirming");
    }

    get acceptAndSubmitButton() {
        return clickableWithText('Accept and submit trip details');
    }

    textContaining(text: string) {
        return textContainingAnyOf([text]);
    }

    private async reveal(element: ChainablePromiseElement, maxSwipes = 10) {
        if (await this.scrollUntilDisplayed(element, { maxSwipes })) {
            return;
        }
        await this.scrollToTop();
        await this.scrollUntilDisplayed(element, { maxSwipes });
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
        return field.getText();
    }

    async clickChange(rowLabel: string) {
        logStep(`Clicking Change for ${rowLabel}`);
        const link = this.changeLink(rowLabel);
        await this.reveal(link);
        await this.tap(link);
    }

    async acceptAndSubmit() {
        logStep('Clicking accept and submit');
        await this.scrollUntilDisplayed(this.acceptAndSubmitButton, { maxSwipes: 10 });
        await this.acceptAndSubmitButton.waitForDisplayed({ timeout: 1000 });
        await this.acceptAndSubmitButton.click();
    }
}

export default new CatchRecordSummaryPage();
