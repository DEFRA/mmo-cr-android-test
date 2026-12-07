import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class SubmittedCatchRecordPage extends BasePage {
    // unverified — submitted catch record detail screen XML not yet provided
    get heading() {
        return $(
            '//android.widget.TextView[(contains(@text, "Catch record") or contains(@text, "Submitted")) and @heading="true"]',
        );
    }

    // unverified — submitted catch record detail screen XML not yet provided
    get downloadPdfButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Download PDF"]]',
        );
    }

    // unverified — exact offline error/notice wording on submitted catch record screen not yet verified
    get offlineDownloadNotice() {
        return $(
            '//android.widget.TextView[contains(@text, "internet connection") or contains(@text, "offline") or contains(@text, "online")]',
        );
    }

    async clickDownloadPdf() {
        logStep('Clicking Download PDF on submitted catch record screen');
        await this.tap(this.downloadPdfButton, true);
    }
}

export default new SubmittedCatchRecordPage();
