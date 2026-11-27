import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

// Selectors on this page are based on CRAR-360 acceptance criteria and are not live-verified.
export class EnterResetCodePage extends BasePage {
    get heading() {
        return $('//android.widget.TextView[@text="Enter your reset code" and @heading="true"]');
    }

    get checkEmailConfirmation() {
        return $('//android.widget.TextView[contains(@text, "Check your email")]');
    }

    get guidance() {
        return $('//android.widget.TextView[contains(@text, "code") and contains(@text, "email")]');
    }

    get resetCodeField() {
        return $('//android.widget.EditText');
    }

    get continueButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Continue"]]',
        );
    }

    get sendNewCodeOption() {
        return $(
            '//android.widget.Button[@text="Send a new code"] | //android.view.View[@clickable="true"][.//android.widget.TextView[@text="Send a new code"]]',
        );
    }

    get inlineValidationError() {
        return $(
            '//android.widget.TextView[contains(@text, "code") and (contains(@text, "enter") or contains(@text, "incorrect") or contains(@text, "invalid") or contains(@text, "expired"))]',
        );
    }

    async enterResetCode(code: string) {
        logStep('Entering password reset code');
        await this.resetCodeField.waitForDisplayed();
        await this.resetCodeField.setValue(code);
    }

    async submitResetCode() {
        logStep('Submitting password reset code');
        await this.continueButton.waitForDisplayed();
        await this.continueButton.click();
    }

    async selectSendNewCode() {
        logStep('Selecting send a new code');
        await this.sendNewCodeOption.waitForDisplayed();
        await this.sendNewCodeOption.click();
    }
}

export default new EnterResetCodePage();
