import { BaseSearchPage } from '../base/baseSearchPage';
import { speciesHeadingXPath } from './selectedSpeciesPage';
import { logStep, logWarn } from '../../common/logger';
import { selectableWithText, textViewWithText } from '../../helpers/locators';

export class SpeciesPage extends BaseSearchPage {
    protected override readonly waitForSuggestions = false;
    protected override readonly scrollToResult = true;

    get heading() {
        return $(speciesHeadingXPath(false));
    }

    get noMatchingSpeciesMessage() {
        return textViewWithText('No matching species found');
    }

    searchResult(speciesName: string) {
        return selectableWithText(speciesName);
    }

    async searchSelectAndContinueWithFallback(
        speciesName: string,
        fallbackNames: string[] = [],
    ): Promise<string> {
        if (fallbackNames.length === 0) {
            await this.searchSelectAndContinue(speciesName, speciesName);
            return speciesName;
        }

        const candidates = [speciesName, ...fallbackNames];
        for (const candidate of candidates) {
            logStep(`Searching, selecting and continuing: ${candidate}`);
            await this.enterSearchText(candidate);
            const result = this.searchResult(candidate);
            const status = await browser
                .waitUntil(
                    async () => {
                        if (await result.isDisplayed()) {
                            return 'found' as const;
                        }
                        if (await this.noMatchingSpeciesMessage.isDisplayed()) {
                            return 'not_found' as const;
                        }
                        return false;
                    },
                    { timeout: 10000, interval: 200 },
                )
                .catch(() => false);

            if (status === 'found') {
                await this.tap(result);
                await this.saveAndContinue();
                return candidate;
            }
            logWarn(`Species "${candidate}" not found, trying fallback`);
        }

        throw new Error(`None of the candidate species were found: ${candidates.join(', ')}`);
    }
}

export default new SpeciesPage();
