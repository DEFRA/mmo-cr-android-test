import { BaseDatePage } from '../base/baseDatePage';
import tripEndDatePage from './tripEndDatePage';

export class TripStartDatePage extends BaseDatePage {
    get heading() {
        return this.headingWithText('What date did your trip start?');
    }

    override async enterDateAndContinue(day: string, month: string, year: string) {
        await super.enterDateAndContinue(day, month, year);
        await tripEndDatePage.heading.waitForDisplayed();
    }
}

export default new TripStartDatePage();
