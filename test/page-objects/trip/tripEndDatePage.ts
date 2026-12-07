import { BaseDatePage } from '../base/baseDatePage';
import departurePortPage from './departurePortPage';

export class TripEndDatePage extends BaseDatePage {
    get heading() {
        return this.headingWithText('What date did your trip finish?');
    }

    override async enterDateAndContinue(day: string, month: string, year: string) {
        await super.enterDateAndContinue(day, month, year);
        await departurePortPage.heading.waitForDisplayed();
    }
}

export default new TripEndDatePage();
