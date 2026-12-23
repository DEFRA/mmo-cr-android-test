import { BasePage } from '../base/basePage';
import { headingContainingAnyOf, textContainingAnyOf } from '../../helpers/locators';

export class SubmittedCatchRecordPage extends BasePage {
    // unverified — submitted catch record detail screen XML not yet provided
    get heading() {
        return headingContainingAnyOf(['Catch record', 'Submitted']);
    }

    // unverified — exact offline error/notice wording on submitted catch record screen not yet verified
    get offlineDownloadNotice() {
        return textContainingAnyOf(['internet connection', 'offline', 'online']);
    }
}

export default new SubmittedCatchRecordPage();
