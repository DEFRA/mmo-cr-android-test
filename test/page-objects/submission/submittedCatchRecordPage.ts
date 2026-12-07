import { BasePage } from '../base/basePage';

export class SubmittedCatchRecordPage extends BasePage {
    // unverified — submitted catch record detail screen XML not yet provided
    get heading() {
        return $(
            '//android.widget.TextView[(contains(@text, "Catch record") or contains(@text, "Submitted")) and @heading="true"]',
        );
    }

    // unverified — exact offline error/notice wording on submitted catch record screen not yet verified
    get offlineDownloadNotice() {
        return $(
            '//android.widget.TextView[contains(@text, "internet connection") or contains(@text, "offline") or contains(@text, "online")]',
        );
    }
}

export default new SubmittedCatchRecordPage();
