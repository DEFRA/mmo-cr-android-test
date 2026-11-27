import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

// Selectors on this page are based on CRAR-360 acceptance criteria and are not live-verified.
export class PasswordResetSuccessPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[@text="Your password has been reset" and @heading="true"]',
        );
    }

    get signInButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Sign in"]]',
        );
    }

    async clickSignIn() {
        logStep('Clicking Sign in from password reset confirmation');
        await this.signInButton.waitForDisplayed();
        await this.signInButton.click();
    }
}

export default new PasswordResetSuccessPage();
