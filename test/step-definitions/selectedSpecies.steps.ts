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
    await selectedSpeciesPage.setSpeciesChecked(species, true);
    updateCurrentCatchEntry(this.expectedPdfData, { speciesName: species });
});

When('I untick the species {string}', async (species: string) => {
    await selectedSpeciesPage.setSpeciesChecked(species, false);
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

// pdfField: the expected-PDF catch entry field this weight populates, if any.
const weightInputs: Record<
    string,
    { enter: (weight: string) => Promise<void>; pdfField?: 'weightAboveMin' | 'weightBelowMin' }
> = {
    'above minimum size retained': {
        enter: (w) => selectedSpeciesPage.enterRetainedWeight(w),
        pdfField: 'weightAboveMin',
    },
    'below minimum size retained': {
        enter: (w) => selectedSpeciesPage.enterBelowMinWeight(w),
        pdfField: 'weightBelowMin',
    },
    'legally discarded': { enter: (w) => selectedSpeciesPage.enterDiscardedWeight(w) },
};

const weightFieldGetters = {
    retained: () => selectedSpeciesPage.retainedWeightField,
    'below minimum size': () => selectedSpeciesPage.belowMinWeightField,
    'legally discarded': () => selectedSpeciesPage.discardedWeightField,
} as const;

When(
    'I enter {string} in the {string} weight field',
    async function (this: CatchRecordWorld, weight: string, field: string) {
        const input = weightInputs[field];
        if (!input) {
            throw new Error(`Unsupported species weight field: ${field}`);
        }
        await input.enter(weight);
        if (input.pdfField) {
            updateCurrentCatchEntry(this.expectedPdfData, { [input.pdfField]: weight });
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
