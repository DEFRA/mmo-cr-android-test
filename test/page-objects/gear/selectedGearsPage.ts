import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import { checkableWithText, headingWithText } from '../../helpers/locators';

export class SelectedGearsPage extends BasePage {
    get heading() {
        return headingWithText('What gear did you use?');
    }

    gearItemRow(gearName: string) {
        return checkableWithText(gearName);
    }

    get shotsField() {
        return $('//android.widget.EditText');
    }

    async selectGearCheckbox(gearName: string) {
        logStep(`Selecting gear checkbox ${gearName}`);
        await this.tap(this.gearItemRow(gearName));
    }

    async enterShots(shots: string | number) {
        logStep(`Entering shots ${shots}`);
        await this.setFieldValue(() => this.shotsField, shots.toString());
    }
}

export default new SelectedGearsPage();
