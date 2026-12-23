import { BaseYesNoPage } from '../base/baseYesNoPage';
import departurePortPage from './departurePortPage';
import tripStartDatePage from './tripStartDatePage';
import { headingWithText } from '../../helpers/locators';

export class TripTodayPage extends BaseYesNoPage {
    get heading() {
        return headingWithText('Did your trip start and finish today?');
    }

    override async selectYes() {
        await super.selectYes();
        await departurePortPage.heading.waitForDisplayed();
    }

    override async selectNo() {
        await super.selectNo();
        await tripStartDatePage.heading.waitForDisplayed();
    }
}

export default new TripTodayPage();
