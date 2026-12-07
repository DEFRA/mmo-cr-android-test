import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

// Selectors on this page are based on CRAR-360 acceptance criteria and are not live-verified.
export class PasswordResetSuccessPage extends BasePage {
    get heading() {
        return this.headingWithText('Your password has been reset');
    }

    get signInButton() {
        return this.clickableWithText('Sign in');
    }

    async clickSignIn() {
        logStep('Clicking Sign in from password reset confirmation');
        await this.tap(this.signInButton);
    }
}

export default new PasswordResetSuccessPage();
