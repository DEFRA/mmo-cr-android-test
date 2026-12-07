import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import tripTodayPage from './tripTodayPage';

export class SelectVesselPage extends BasePage {
    get heading() {
        return this.headingWithText('Which vessel did you use?');
    }

    vesselOption(vesselName: string) {
        return $(
            `//android.view.View[@checkable="true"][.//android.widget.TextView[starts-with(@text, ${this.xpathLiteral(vesselName)})]]`,
        );
    }

    async selectVessel(vesselName: string) {
        logStep(`Selecting vessel ${vesselName}`);
        await this.tap(this.vesselOption(vesselName));
        await tripTodayPage.heading.waitForDisplayed();
    }
}

export default new SelectVesselPage();
