import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

// Live-verified against emulator-5554 via Appium UI hierarchy.
export class ResetPasswordPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[normalize-space(@text)="Reset your password" and @heading="true"]',
        );
    }

    get guidance() {
        return $('//android.widget.TextView[@text="Enter the email address you use to sign in."]');
    }

    get emailField() {
        return $('//android.widget.EditText');
    }

    get sendResetCodeButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Send reset code"]]',
        );
    }

    get inlineValidationError() {
        return $(
            '//android.widget.Button[contains(@text, "email address")] | //android.widget.EditText[@content-invalid="true"]',
        );
    }

    async enterEmail(email: string) {
        logStep(`Entering reset password email ${email.substring(0, 3)}***`);
        await this.emailField.waitForDisplayed();
        await this.emailField.setValue(email);
    }

    async submitResetCodeRequest() {
        logStep('Submitting reset code request');
        await this.sendResetCodeButton.waitForDisplayed();
        await this.sendResetCodeButton.click();
    }
}

export default new ResetPasswordPage();
