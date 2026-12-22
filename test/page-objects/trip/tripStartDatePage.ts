import { BaseDatePage } from '../base/baseDatePage';
import tripEndDatePage from './tripEndDatePage';
import { headingWithText } from '../../helpers/locators';

export class TripStartDatePage extends BaseDatePage {
    get heading() {
        return headingWithText('What date did your trip start?');
    }

    override async enterDateAndContinue(day: string, month: string, year: string) {
        await super.enterDateAndContinue(day, month, year);
        await tripEndDatePage.heading.waitForDisplayed();
        // Both date screens share identical SeekBar content-descs during the transition animation.
        await this.heading.waitForDisplayed({ reverse: true });
    }
}

export default new TripStartDatePage();
