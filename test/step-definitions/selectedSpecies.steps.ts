import { Then, When } from '@wdio/cucumber-framework';
import { updateCurrentCatchEntry } from '../helpers/pdfContentValidator';
import selectedSpeciesPage from '../page-objects/species/selectedSpeciesPage';
import speciesPage from '../page-objects/species/speciesPage';
import type { CatchRecordWorld } from '../support/world';

When('I search {string} and add species {string}', async (searchText: string, species: string) => {
    await speciesPage.heading.waitForDisplayed();
    await speciesPage.searchSelectAndContinue(searchText, species);
    await selectedSpeciesPage.waitForLoaded();
});

When('I select the species {string}', async function (this: CatchRecordWorld, species: string) {
    await selectedSpeciesPage.selectSpeciesCheckbox(species);
    updateCurrentCatchEntry(this.expectedPdfData, { speciesName: species });
});

When('I add a below minimum size weight', async () => {
    await selectedSpeciesPage.clickAddBelowMinWeight();
});

When('I add a legally discarded weight', async () => {
    await selectedSpeciesPage.clickAddDiscardedWeight();
});

When('I clear the retained weight', async () => {
    await selectedSpeciesPage.retainedWeightField.clearValue();
});

const weightSetters: Record<string, (weight: string) => Promise<void>> = {
    'above minimum size retained': (w) => selectedSpeciesPage.enterRetainedWeight(w),
    'below minimum size retained': (w) => selectedSpeciesPage.enterBelowMinWeight(w),
    'legally discarded': (w) => selectedSpeciesPage.enterDiscardedWeight(w),
};

const weightFieldGetters = {
    retained: () => selectedSpeciesPage.retainedWeightField,
    'below minimum size': () => selectedSpeciesPage.belowMinWeightField,
    'legally discarded': () => selectedSpeciesPage.discardedWeightField,
} as const;

When(
    'I enter {string} in the {string} weight field',
    async function (this: CatchRecordWorld, weight: string, field: string) {
        const setWeight = weightSetters[field];
        if (!setWeight) {
            throw new Error(`Unsupported species weight field: ${field}`);
        }
        await setWeight(weight);
        if (field === 'above minimum size retained') {
            updateCurrentCatchEntry(this.expectedPdfData, { weightAboveMin: weight });
        } else if (field === 'below minimum size retained') {
            updateCurrentCatchEntry(this.expectedPdfData, { weightBelowMin: weight });
        }
    },
);

When('I choose to add another species', async () => {
    await selectedSpeciesPage.clickAddSpecies();
});

When('I choose to remove a species', async () => {
    await selectedSpeciesPage.clickRemoveSpecies();
});

Then(
    /^the (retained|below minimum size|legally discarded) weight field is (not )?displayed$/,
    async (
        field: 'retained' | 'below minimum size' | 'legally discarded',
        negated: string | undefined,
    ) => {
        const element = weightFieldGetters[field]();
        if (negated) {
            await expect(element).not.toBeDisplayed();
        } else {
            await expect(element).toBeDisplayed();
        }
    },
);
