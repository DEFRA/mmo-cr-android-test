import { BaseYesNoPage } from '../base/baseYesNoPage';

export class DelayedLandingPage extends BaseYesNoPage {
    get heading() {
        return this.headingWithText(
            'Is there any catch from this trip that you will not be landing straight away?',
        );
    }
}

export default new DelayedLandingPage();
