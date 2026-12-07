import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class SubmissionFailedPage extends BasePage {
    get heading() {
        return this.headingWithText('Could not send your catch record');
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
        return this.clickableWithText('Try again');
    }

    errorContaining(text: string) {
        return $(`//android.widget.TextView[contains(@text, ${this.xpathLiteral(text)})]`);
    }

    async clickTryAgain() {
        logStep('Clicking try again');
        await this.tap(this.tryAgainButton);
    }
}

export default new SubmissionFailedPage();
