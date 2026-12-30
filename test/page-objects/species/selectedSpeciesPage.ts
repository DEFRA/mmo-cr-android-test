import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    buttonWithText,
    buttonXPath,
    checkableWithText,
    editTextWithLabel,
    textViewXPath,
    xpathLiteral,
} from '../../helpers/locators';

const SPECIES_HEADING = `contains(@text, ${xpathLiteral('Which species did you catch')}) and @heading="true"`;

// The species search screen shares this heading, so the "Add a species" link (displayed on load,
// see waitForLoaded) tells the two screens apart.
export const ADD_SPECIES_LINK_XPATH = buttonXPath(`@text=${xpathLiteral('Add a species')}`);

export function speciesHeadingXPath(onSelectedSpeciesScreen: boolean) {
    const linkCondition = onSelectedSpeciesScreen
        ? ADD_SPECIES_LINK_XPATH
        : `not(${ADD_SPECIES_LINK_XPATH})`;
    return textViewXPath(`${SPECIES_HEADING} and ${linkCondition}`);
}

export class SelectedSpeciesPage extends BasePage {
    get heading() {
        return $(speciesHeadingXPath(true));
    }

    speciesItemRow(speciesName: string) {
        return checkableWithText(speciesName);
    }

    get retainedWeightField() {
        return editTextWithLabel('Weight above minimum size retained (kg)');
    }

    get belowMinWeightField() {
        return editTextWithLabel('Weight below minimum size retained (kg)');
    }

    get discardedWeightField() {
        return editTextWithLabel('Weight legally discarded (kg)');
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
        return $(ADD_SPECIES_LINK_XPATH);
    }

    async waitForLoaded() {
        await this.addSpeciesLink.waitForDisplayed();
    }

    async setSpeciesChecked(speciesName: string, checked: boolean) {
        logStep(`${checked ? 'Selecting' : 'Unticking'} species checkbox ${speciesName}`);
        const row = this.speciesItemRow(speciesName);
        await this.scrollUntilDisplayed(row);
        await row.waitForDisplayed();
        const expected = String(checked);
        if ((await row.getAttribute('checked')) !== expected) {
            await this.tap(row);
        }
        await expect(this.speciesItemRow(speciesName)).toHaveAttribute('checked', expected);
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
