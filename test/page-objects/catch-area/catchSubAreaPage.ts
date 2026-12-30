import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    checkableWithText,
    editText,
    headingContaining,
    TEXT_VIEW,
    viewWithTextXPath,
} from '../../helpers/locators';

export class CatchSubAreaPage extends BasePage {
    get heading() {
        return headingContaining('Select the statistical sub area');
    }

    subAreaOption(areaCode: string) {
        return checkableWithText(areaCode);
    }

    get subAreaOptions() {
        return $$('//android.view.View[@checkable="true"][.//android.widget.RadioButton]');
    }

    get otherOption() {
        return this.subAreaOption('Other');
    }

    get otherRadioButton() {
        return this.otherOption.$('android.widget.RadioButton');
    }

    get subAreaSearchField() {
        return editText();
    }

    // Type-ahead results are clickable (not checkable) rows whose first text is a sub area code
    // such as "27E01"; innermost rows only, so a clickable container is never counted.
    get suggestions() {
        const firstText = `(.//${TEXT_VIEW})[1]`;
        const startsWithCode =
            `translate(substring(@text, 1, 2), "0123456789", "") = "" and ` +
            `string-length(substring(@text, 1, 2)) = 2 and ` +
            `translate(substring(@text, 3, 1), "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "") = "" and ` +
            `string-length(@text) > 2`;
        return $$(
            `//android.view.View[@clickable="true" and not(@checkable="true")]` +
                `[not(.//android.view.View[@clickable="true"])]` +
                `[${firstText}[${startsWithCode}]]`,
        );
    }

    suggestion(areaCode: string) {
        return $(viewWithTextXPath('@clickable="true" and not(@checkable="true")', areaCode));
    }

    async selectOther() {
        logStep('Selecting Other sub area');
        await this.scrollUntilDisplayed(this.otherOption);
        await this.otherRadioButton.waitForDisplayed();
        await this.otherRadioButton.click();
        try {
            await this.subAreaSearchField.waitForDisplayed({ timeout: 3000 });
        } catch {
            await this.saveAndContinue();
            await this.subAreaSearchField.waitForDisplayed();
        }
    }

    async enterSubAreaCode(text: string) {
        logStep(`Entering sub area code: ${text}`);
        await this.setFieldValue(() => this.subAreaSearchField, text);
    }

    override async saveAndContinue() {
        await this.hideKeyboard();
        await super.saveAndContinue();
    }

    private async textsOf(element: WebdriverIO.Element): Promise<string[]> {
        return element.$$(TEXT_VIEW).map((textView) => textView.getText());
    }

    private async revealSuggestion(areaCode: string) {
        const suggestion = this.suggestion(areaCode);
        await this.hideKeyboard();
        await this.scrollUntilDisplayed(suggestion);
        await suggestion.waitForDisplayed();
        return suggestion;
    }

    async getSuggestionTexts(): Promise<string[][]> {
        logStep('Getting sub area suggestions');
        await this.hideKeyboard();
        await driver.waitUntil(async () => (await this.suggestions.length) > 0, {
            timeoutMsg: 'No sub area suggestions were displayed.',
        });
        return this.suggestions.map((suggestion) => this.textsOf(suggestion));
    }

    async getSuggestionText(areaCode: string): Promise<string[]> {
        return this.textsOf(await this.revealSuggestion(areaCode));
    }

    async selectSuggestion(areaCode: string) {
        logStep(`Selecting sub area suggestion ${areaCode}`);
        await (await this.revealSuggestion(areaCode)).click();
    }

    async getSuggestionCoordinates(areaCode: string): Promise<string> {
        logStep(`Getting coordinates for sub area ${areaCode}`);
        const texts = await this.getSuggestionText(areaCode);
        const match = texts.join(' ').match(/centre\s+(.+°[NS],\s*.+°[EW])/);
        if (!match?.[1]) {
            throw new Error(`No coordinates shown for sub area ${areaCode}: ${texts.join(' | ')}`);
        }
        return match[1];
    }

    async getAvailableSubAreas(): Promise<string[]> {
        logStep('Getting available sub area codes');
        for (let attempt = 0; attempt < 2 && (await this.subAreaOptions.length) === 0; attempt++) {
            await this.swipeScreen('down');
        }
        const codes = await this.subAreaOptions.map((option) => option.$(TEXT_VIEW).getText());
        return codes.filter((text) => text !== 'Other');
    }

    async selectSubArea(areaCode: string) {
        logStep(`Selecting sub area ${areaCode}`);
        await this.tap(this.subAreaOption(areaCode));
    }

    async selectFirstSubArea() {
        logStep('Selecting first available sub area');
        const codes = await this.getAvailableSubAreas();
        const [firstCode] = codes;
        if (!firstCode) {
            throw new Error('No sub area options available');
        }
        await this.selectSubArea(firstCode);
    }

    // Picks the code from the suggested list when offered, otherwise searches for it via "Other".
    async selectSubAreaByCodeAndContinue(areaCode: string) {
        logStep(`Selecting sub area ${areaCode} and continuing`);
        await this.scrollToTop();
        await this.heading.waitForDisplayed();
        if ((await this.getAvailableSubAreas()).includes(areaCode)) {
            await this.selectSubArea(areaCode);
        } else {
            await this.selectOther();
            await this.enterSubAreaCode(areaCode);
            await this.selectSuggestion(areaCode);
        }
        await this.saveAndContinue();
    }

    async selectFirstSubAreaAndContinue() {
        logStep('Selecting first sub area and continuing');
        await this.selectFirstSubArea();
        await this.saveAndContinue();
    }
}

export default new CatchSubAreaPage();
