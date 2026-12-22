import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    buttonWithText,
    checkableWithText,
    headingContaining,
    xpathLiteral,
} from '../../helpers/locators';

export class SelectedSpeciesPage extends BasePage {
    get heading() {
        return headingContaining('Which species did you catch');
    }

    speciesItemRow(speciesName: string) {
        return checkableWithText(speciesName);
    }

    private weightField(label: string) {
        return $(
            `//android.widget.EditText[.//android.view.View[@content-desc=${xpathLiteral(label)}]]`,
        );
    }

    get retainedWeightField() {
        return this.weightField('Weight above minimum size retained (kg)');
    }

    get belowMinWeightField() {
        return this.weightField('Weight below minimum size retained (kg)');
    }

    get discardedWeightField() {
        return this.weightField('Weight legally discarded (kg)');
    }

    get addBelowMinWeightButton() {
        return buttonWithText('Add weight below minimum size retained (kg)');
    }

    get addDiscardedWeightButton() {
        return buttonWithText('Add weight legally discarded (kg)');
    }

    get removeSpeciesLink() {
        return buttonWithText('Remove a species');
    }

    get addSpeciesLink() {
        return buttonWithText('Add a species');
    }

    async waitForLoaded() {
        await this.addSpeciesLink.waitForDisplayed();
    }

    async selectSpeciesCheckbox(speciesName: string) {
        logStep(`Selecting species checkbox ${speciesName}`);
        const row = this.speciesItemRow(speciesName);
        await this.tap(row, true);
        const isChecked = await browser
            .waitUntil(
                async () =>
                    (await row.getAttribute('checked')) === 'true' ||
                    (await this.retainedWeightField.isDisplayed()),
                {
                    timeout: 1500,
                    interval: 200,
                },
            )
            .catch(() => false);
        if (!isChecked && (await row.getAttribute('checked')) === 'false') {
            await this.tap(row, true);
        }
    }

    private async fill(getField: () => ChainablePromiseElement, weight: string | number) {
        await this.scrollUntilDisplayed(getField());
        await this.setFieldValue(getField, weight.toString());
    }

    async enterRetainedWeight(weight: string | number) {
        logStep(`Entering retained weight ${weight}`);
        await this.fill(() => this.retainedWeightField, weight);
    }

    async enterBelowMinWeight(weight: string | number) {
        logStep(`Entering below minimum weight ${weight}`);
        await this.fill(() => this.belowMinWeightField, weight);
    }

    async enterDiscardedWeight(weight: string | number) {
        logStep(`Entering discarded weight ${weight}`);
        await this.fill(() => this.discardedWeightField, weight);
    }

    async clickAddBelowMinWeight() {
        logStep('Clicking add below minimum weight');
        await this.tap(this.addBelowMinWeightButton, true);
    }

    async clickAddDiscardedWeight() {
        logStep('Clicking add discarded weight');
        await this.tap(this.addDiscardedWeightButton, true);
    }

    async clickRemoveSpecies() {
        logStep('Clicking remove species');
        await this.tap(this.removeSpeciesLink);
    }

    async clickAddSpecies() {
        logStep('Clicking add species');
        await this.tap(this.addSpeciesLink);
    }
}

export default new SelectedSpeciesPage();
