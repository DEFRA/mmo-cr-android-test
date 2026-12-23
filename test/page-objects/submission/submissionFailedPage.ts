import { BasePage } from '../base/basePage';
import { headingWithText } from '../../helpers/locators';

export class SubmissionFailedPage extends BasePage {
    get heading() {
        return headingWithText('Could not send your catch record');
    }
}

export default new SubmissionFailedPage();
