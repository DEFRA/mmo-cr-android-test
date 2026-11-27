import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

// Live-verified against emulator-5554 via Appium UI hierarchy (except inlineValidationError).
export class EnterResetCodePage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[normalize-space(@text)="Enter your reset code" and @heading="true"]',
        );
    }

    get checkEmailConfirmation() {
        return $(
            '//android.widget.TextView[@text="Enter the code we sent to your email address."]',
        );
    }

    get guidance() {
        return $(
            '//android.widget.TextView[@text="Enter the code we sent to your email address."]',
        );
    }

    get expiryGuidance() {
        return $('//android.widget.TextView[@text="This code will expire after 5 minutes."]');
    }

    get resetCodeField() {
        return $('//android.widget.EditText[.//android.view.View[@content-desc="Reset code"]]');
    }

    get continueButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Continue"]]',
        );
    }

    get sendNewCodeOption() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Send a new code"]]',
        );
    }

    // Unverified: error banner / inline error text not yet captured on invalid/expired code.
    get inlineValidationError() {
        return $(
            '//android.widget.Button[contains(@text, "code")] | //android.widget.EditText[@content-invalid="true"]',
        );
    }

    async enterResetCode(code: string) {
        logStep('Entering password reset code');
        await this.setFieldValue(() => this.resetCodeField, code);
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
