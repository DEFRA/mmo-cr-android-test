import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import tripTodayPage from './tripTodayPage';
import { checkableWithText, headingWithText } from '../../helpers/locators';

export class SelectVesselPage extends BasePage {
    get heading() {
        return headingWithText('Which vessel did you use?');
    }

    vesselOption(vesselName: string) {
        return checkableWithText(vesselName, 'prefix');
    }

    async selectVessel(vesselName: string) {
        logStep(`Selecting vessel ${vesselName}`);
        await this.tap(this.vesselOption(vesselName));
        await tripTodayPage.heading.waitForDisplayed();
    }
}

export default new SelectVesselPage();
