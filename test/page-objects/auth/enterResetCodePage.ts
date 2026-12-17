import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    anyOf,
    buttonXPath,
    clickableWithText,
    containsAny,
    invalidFieldXPath,
    textViewWithText,
} from '../../helpers/locators';

// Live-verified against emulator-5554 via Appium UI hierarchy (except inlineValidationError).
export class EnterResetCodePage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[normalize-space(@text)="Enter your reset code" and @heading="true"]',
        );
    }

    get checkEmailConfirmation() {
        return this.guidance;
    }

    get guidance() {
        return textViewWithText('Enter the code we sent to your email address.');
    }

    get resetCodeField() {
        return $('//android.widget.EditText[.//android.view.View[@content-desc="Reset code"]]');
    }

    get continueButton() {
        return clickableWithText('Continue');
    }

    get sendNewCodeOption() {
        return clickableWithText('Send a new code');
    }

    // Unverified: error banner / inline error text not yet captured on invalid/expired code.
    get inlineValidationError() {
        return anyOf(buttonXPath(containsAny(['code'])), invalidFieldXPath);
    }

    async enterResetCode(code: string) {
        logStep('Entering password reset code');
        await this.setFieldValue(() => this.resetCodeField, code);
    }

    async submitResetCode() {
        logStep('Submitting password reset code');
        await this.tap(this.continueButton);
    }

    async selectSendNewCode() {
        logStep('Selecting send a new code');
        await this.tap(this.sendNewCodeOption);
    }
}

export default new EnterResetCodePage();
