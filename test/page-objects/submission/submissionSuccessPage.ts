import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class SubmissionSuccessPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[(@text="Your catch record has been submitted" or @text="Your catch record has been recorded") and @heading="true"]',
        );
    }

    get referenceText() {
        return $('//android.widget.TextView[contains(@text, "Your catch record reference")]');
    }

    get sendToCompleteHeading() {
        return $(
            '//android.widget.TextView[@text="Send your catch record to complete this submission"]',
        );
    }

    get offlineSavedMessage() {
        return $(
            '//android.widget.TextView[@text="Your catch record has been saved and will be sent automatically when you next have a mobile signal or Wi-Fi connection."]',
        );
    }

    get checkRecordsLink() {
        return $('//android.widget.Button[@text="Check your catch records"]');
    }

    get checkRecordsDescription() {
        return $(
            '//android.widget.TextView[@text="to make sure the status changes to Submitted. You are responsible for making sure we receive it."]',
        );
    }

    get within24HoursNotice() {
        return $(
            '//android.widget.TextView[@text="You must record your catch within 24 hours of landing."]',
        );
    }

    get viewRecordsButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="View your catch records"]]',
        );
    }

    // unverified — button label "Download PDF" confirmed from screenshot; exact XML hierarchy not yet verified
    get downloadPdfButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Download PDF"]]',
        );
    }

    async getRecordReference(): Promise<string> {
        return this.readRecordReference(this.referenceText);
    }

    async clickCheckRecords() {
        logStep('Clicking check your catch records');
        await this.tap(this.checkRecordsLink);
    }

    async clickViewRecords() {
        logStep('Clicking view records');
        await this.tap(this.viewRecordsButton);
    }

    async clickDownloadPdf() {
        logStep('Clicking Download PDF on submission confirmation screen');
        await this.tap(this.downloadPdfButton, true);
    }
}

export default new SubmissionSuccessPage();
