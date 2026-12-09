import { BasePage } from '../base/basePage';

export class SubmissionFailedPage extends BasePage {
    get heading() {
        return this.headingWithText('Could not send your catch record');
    }
}

export default new SubmissionFailedPage();
