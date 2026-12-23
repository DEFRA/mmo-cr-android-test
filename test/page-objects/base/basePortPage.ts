import { BaseSearchPage } from './baseSearchPage';
import { logStep } from '../../common/logger';
import { clickableWithText } from '../../helpers/locators';

export abstract class BasePortPage extends BaseSearchPage {
    protected override readonly scrollToResult = true;

    abstract get heading(): ChainablePromiseElement;

    get addPortButton() {
        return clickableWithText('Add port');
    }

    searchResult(portName: string) {
        return clickableWithText(portName);
    }

    async clickAddPort() {
        // The previous port screen's search field can linger during the transition, so look for
        // Add port first rather than treating any visible search field as this screen's.
        try {
            await this.addPortButton.waitForDisplayed({ timeout: 3000 });
        } catch {
            logStep('No saved ports, port search already displayed');
            await this.searchField.waitForDisplayed();
            return;
        }
        logStep('Clicking Add port');
        await this.addPortButton.click();
    }
}
