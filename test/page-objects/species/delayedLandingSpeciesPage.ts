import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class DelayedLandingSpeciesPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[@text="Which species from this trip are you not landing straight away?" and @heading="true"]',
        );
    }

    get firstSpeciesRow() {
        return $('//android.view.View[@checkable="true"]');
    }

    speciesItemRow(speciesName: string) {
        return $(
            `//android.view.View[@checkable="true" and .//android.widget.TextView[@text="${speciesName}"]]`,
        );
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
