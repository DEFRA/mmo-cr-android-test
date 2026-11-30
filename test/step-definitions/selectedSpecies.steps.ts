import { Then, When } from '@wdio/cucumber-framework';
import selectedSpeciesPage from '../page-objects/selectedSpeciesPage';
import speciesPage from '../page-objects/speciesPage';

When('I search {string} and add species {string}', async (searchText: string, species: string) => {
    await speciesPage.heading.waitForDisplayed();
    await speciesPage.searchSelectAndContinue(searchText, species);
    await selectedSpeciesPage.waitForLoaded();
});

When('I select the species {string}', async (species: string) => {
    await selectedSpeciesPage.selectSpeciesCheckbox(species);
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

When('I enter {string} in the {string} weight field', async (weight: string, field: string) => {
    switch (field) {
        case 'above minimum size retained':
            await selectedSpeciesPage.enterRetainedWeight(weight);
            break;
        case 'below minimum size retained':
            await selectedSpeciesPage.enterBelowMinWeight(weight);
            break;
        case 'legally discarded':
            await selectedSpeciesPage.enterDiscardedWeight(weight);
            break;
        default:
            throw new Error(`Unsupported species weight field: ${field}`);
    }
});

When('I choose to add another species', async () => {
    await selectedSpeciesPage.clickAddSpecies();
});

When('I choose to remove a species', async () => {
    await selectedSpeciesPage.clickRemoveSpecies();
});

Then('the retained weight field is displayed', async () => {
    await expect(selectedSpeciesPage.retainedWeightField).toBeDisplayed();
});

Then('the retained weight field is not displayed', async () => {
    await expect(selectedSpeciesPage.retainedWeightField).not.toBeDisplayed();
});

Then('the below minimum size weight field is displayed', async () => {
    await expect(selectedSpeciesPage.belowMinWeightField).toBeDisplayed();
});

Then('the legally discarded weight field is displayed', async () => {
    await expect(selectedSpeciesPage.discardedWeightField).toBeDisplayed();
});
