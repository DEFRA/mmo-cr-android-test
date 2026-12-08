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

    async selectYesAndContinue() {
        logStep('Selecting Yes and continuing');
        await this.selectYes();
        await this.saveAndContinue();
    }

    async selectNoAndContinue() {
        logStep('Selecting No and continuing');
        await this.selectNo();
        await this.saveAndContinue();
    }
}
