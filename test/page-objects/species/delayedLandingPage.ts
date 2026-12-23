import { BaseYesNoPage } from '../base/baseYesNoPage';
import { headingWithText } from '../../helpers/locators';

export class DelayedLandingPage extends BaseYesNoPage {
    get heading() {
        return headingWithText(
            'Is there any catch from this trip that you will not be landing straight away?',
        );
    }
}

export default new DelayedLandingPage();
