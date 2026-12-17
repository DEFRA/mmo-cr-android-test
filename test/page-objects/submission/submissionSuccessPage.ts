import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import { clickableWithText, headingWithAnyText, textViewWithText } from '../../helpers/locators';

export class SubmissionSuccessPage extends BasePage {
    get heading() {
        return headingWithAnyText([
            'Your catch record has been submitted',
            'Your catch record has been recorded',
        ]);
    }

    get offlineSavedMessage() {
        return textViewWithText(
            'Your catch record has been saved and will be sent automatically when you next have a mobile signal or Wi-Fi connection.',
        );
    }

    get checkRecordsDescription() {
        return textViewWithText(
            'to make sure the status changes to Submitted. You are responsible for making sure we receive it.',
        );
    }

    get within24HoursNotice() {
        return textViewWithText('You must record your catch within 24 hours of landing.');
    }

    get viewRecordsButton() {
        return clickableWithText('View your catch records');
    }

    async clickViewRecords() {
        logStep('Clicking view records');
        await this.tap(this.viewRecordsButton);
    }
}

export default new SubmissionSuccessPage();
