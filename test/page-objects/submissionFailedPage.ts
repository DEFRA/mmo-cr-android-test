import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

export class SubmissionFailedPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[@text="Could not send your catch record" and @heading="true"]',
        );
    }

    get referenceText() {
        return $('//android.widget.TextView[contains(@text, "Your catch record reference")]');
    }

    get savedOnDeviceText() {
        return $(
            '//android.widget.TextView[@text="Your catch record is still saved on this device"]',
        );
    }

    get notAuthorisedMessage() {
        return $(
            '//android.widget.TextView[@text="You do not have permission to submit a catch record for this vessel. Contact your administrator for help."]',
        );
    }

    get tryAgainButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Try again"]]',
        );
    }

    errorContaining(text: string) {
        return $(`//android.widget.TextView[contains(@text, "${text}")]`);
    }

    async getRecordReference(): Promise<string> {
        logStep('Getting record reference');
        await this.referenceText.waitForDisplayed();
        const text = await this.referenceText.getText();

        const prefix = 'reference ';
        let reference = text;
        if (text.includes(prefix)) {
            reference = text.split(prefix)[1]?.trim() ?? text;
        }
        logStep(`Record reference is ${reference}`);
        return reference;
    }

    async clickTryAgain() {
        logStep('Clicking try again');
        await this.tap(this.tryAgainButton);
    }
}

export default new SubmissionFailedPage();
