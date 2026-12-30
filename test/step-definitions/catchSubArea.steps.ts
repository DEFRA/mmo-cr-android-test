import { Then, When } from '@wdio/cucumber-framework';
import catchRecordSummaryPage from '../page-objects/submission/catchRecordSummaryPage';
import catchSubAreaPage from '../page-objects/catch-area/catchSubAreaPage';
import type { CatchRecordWorld } from '../support/world';

Then('the sub area {string} is not in the suggested list', async (areaCode: string) => {
    expect(await catchSubAreaPage.getAvailableSubAreas()).not.toContain(areaCode);
});

Then('the sub area {string} is in the suggested list', async (areaCode: string) => {
    expect(await catchSubAreaPage.getAvailableSubAreas()).toContain(areaCode);
});

When('I select the suggested sub area {string}', async (areaCode: string) => {
    await catchSubAreaPage.selectSubArea(areaCode);
});

When('I select the "Other" sub area', async () => {
    await catchSubAreaPage.selectOther();
});

When('I enter sub area code {string}', async (text: string) => {
    await catchSubAreaPage.enterSubAreaCode(text);
});

When('I select the sub area result {string}', async (areaCode: string) => {
    await catchSubAreaPage.selectSuggestion(areaCode);
});

Then('the sub area type-ahead field is displayed', async () => {
    await expect(catchSubAreaPage.subAreaSearchField).toBeDisplayed();
});

Then('the sub area field shows {string}', async (text: string) => {
    await expect(catchSubAreaPage.subAreaSearchField).toHaveText(text);
});

Then('each sub area result shows a code starting with {string}', async (search: string) => {
    const results = await catchSubAreaPage.getSuggestionTexts();
    expect(results.length).toBeGreaterThan(0);
    for (const texts of results) {
        expect(texts.some((text) => text.startsWith(search))).toBe(true);
    }
});

Then('the sub area result {string} is displayed', async (areaCode: string) => {
    await expect(catchSubAreaPage.suggestion(areaCode)).toBeDisplayed();
});

Then(
    'the coordinates for sub area {string} are displayed',
    async function (this: CatchRecordWorld, areaCode: string) {
        this.previousSubAreaCoordinates = this.subAreaCoordinates;
        this.subAreaCoordinates = await catchSubAreaPage.getSuggestionCoordinates(areaCode);
    },
);

Then('the sub area coordinates have changed', function (this: CatchRecordWorld) {
    expect(this.subAreaCoordinates).not.toEqual(this.previousSubAreaCoordinates);
});

Then('no sub area suggestions are displayed', async () => {
    // Give type-ahead results a moment to render before concluding there are none.
    const appeared = await browser
        .waitUntil(async () => (await catchSubAreaPage.suggestions.length) > 0, { timeout: 3000 })
        .catch(() => false);
    expect(appeared).toBe(false);
});

Then('the summary shows sub area {string}', async (areaCode: string) => {
    await catchRecordSummaryPage.scrollToText(areaCode);
    await expect(catchRecordSummaryPage.textContaining(areaCode)).toBeDisplayed();
});
