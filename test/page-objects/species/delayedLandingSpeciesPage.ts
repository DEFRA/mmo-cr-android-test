import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import { checkableWithText, headingWithText } from '../../helpers/locators';

export class DelayedLandingSpeciesPage extends BasePage {
    get heading() {
        return headingWithText('Which species from this trip are you not landing straight away?');
    }

    get firstSpeciesRow() {
        return $('//android.view.View[@checkable="true"]');
    }

    speciesItemRow(speciesName: string) {
        return checkableWithText(speciesName);
    }

    get weightField() {
        return $('//android.widget.EditText');
    }

    async selectSpecies(speciesName?: string) {
        logStep(
            speciesName
                ? `Selecting species not landed straight away: ${speciesName}`
                : 'Selecting first species not landed straight away',
        );
        const row = speciesName ? this.speciesItemRow(speciesName) : this.firstSpeciesRow;
        await this.tap(row, true);
    }

    async enterWeightKeptOnboard(weight: string | number) {
        logStep(`Entering weight kept onboard ${weight}`);
        await this.scrollUntilDisplayed(this.weightField);
        await this.setFieldValue(() => this.weightField, weight.toString());
    }

    async selectSpeciesAndContinue(speciesName?: string, weight: string | number = 1) {
        await this.heading.waitForDisplayed();
        await this.selectSpecies(speciesName);
        await this.enterWeightKeptOnboard(weight);
        await this.saveAndContinue();
    }
}

export default new DelayedLandingSpeciesPage();
