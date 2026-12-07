import { BasePage } from './basePage';
import { logStep } from '../../common/logger';

export abstract class BaseYesNoPage extends BasePage {
    get yesOption() {
        return this.checkableWithText('Yes');
    }

    get noOption() {
        return this.checkableWithText('No');
    }

    async selectYes() {
        logStep('Selecting Yes');
        await this.tap(this.yesOption);
    }

    async selectNo() {
        logStep('Selecting No');
        await this.tap(this.noOption);
    }
}
