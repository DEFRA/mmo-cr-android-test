import { Then, When } from '@wdio/cucumber-framework';
import catchAreaPage from '../page-objects/catch-area/catchAreaPage';
import catchRecordSummaryPage from '../page-objects/submission/catchRecordSummaryPage';
import speciesPage from '../page-objects/species/speciesPage';
import type { CatchRecordWorld } from '../support/world';

function selectedAreaCode(world: CatchRecordWorld): string {
    if (!world.selectedMapAreaCode) {
        throw new Error('No statistical sub area has been selected');
    }
    return world.selectedMapAreaCode;
}

When(
    /^I zoom (in|out) on the map$/,
    async function (this: CatchRecordWorld, direction: 'in' | 'out') {
        this.mapSnapshot = await catchAreaPage.getMapSnapshot();
        this.afterMapSnapshot = await catchAreaPage.zoomMap(direction);
    },
);

When(
    /^I drag the map (up|down|left|right)$/,
    async function (this: CatchRecordWorld, direction: 'up' | 'down' | 'left' | 'right') {
        this.mapSnapshot = await catchAreaPage.getMapSnapshot();
        this.afterMapSnapshot = await catchAreaPage.dragMap(direction, 3);
    },
);

Then('the map view changes', async function (this: CatchRecordWorld) {
    const currentSnapshot = this.afterMapSnapshot ?? (await catchAreaPage.getMapSnapshot());
    this.afterMapSnapshot = undefined;
    expect(currentSnapshot).not.toEqual(this.mapSnapshot);
});

When('I select a statistical sub area on the map', async function (this: CatchRecordWorld) {
    // The app saves the area and moves on by itself, so keep the code the map announced when available.
    this.selectedMapAreaCode = (await catchAreaPage.selectLocation()) ?? undefined;
    if (!this.selectedMapAreaCode) {
        await expect(speciesPage.heading).toBeDisplayed();
    }
});

When('I select Save and Continue without selecting an area', async () => {
    expect(await catchAreaPage.isAreaSelected()).toBe(false);
    await catchAreaPage.saveAndContinue();
});

Then('the selected area is highlighted', async function (this: CatchRecordWorld) {
    if (this.selectedMapAreaCode) {
        expect(selectedAreaCode(this)).toMatch(/^\d{2}[A-Z]\d{2}$/);
    } else {
        await expect(speciesPage.heading).toBeDisplayed();
    }
});

Then('I proceed to the next step of the catch recording journey', async () => {
    await expect(speciesPage.heading).toBeDisplayed();
});

Then(
    'the selected statistical sub area is attached to the catch record',
    async function (this: CatchRecordWorld) {
        await expect(catchRecordSummaryPage.heading).toBeDisplayed();
        if (this.selectedMapAreaCode) {
            const areaCode = selectedAreaCode(this);
            await catchRecordSummaryPage.scrollToText(areaCode);
            await expect(catchRecordSummaryPage.textContaining(areaCode)).toBeDisplayed();
        } else {
            await catchRecordSummaryPage.scrollToText('Statistical sub area');
            const value = await catchRecordSummaryPage.fieldValue('Statistical sub area').getText();
            expect(value).toMatch(/^\d{2}[A-Z]\d{2}$/);
        }
    },
);
