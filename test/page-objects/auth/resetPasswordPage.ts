import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    anyOf,
    buttonXPath,
    clickableWithText,
    containsAny,
    invalidFieldXPath,
    textContainingAnyOf,
    textViewWithText,
} from '../../helpers/locators';

// Live-verified against emulator-5554 via Appium UI hierarchy.
export class ResetPasswordPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[normalize-space(@text)="Reset your password" and @heading="true"]',
        );
    }

    get guidance() {
        return textViewWithText('Enter the email address you use to sign in.');
    }

    get emailField() {
        return $('//android.widget.EditText');
    }

    get sendResetCodeButton() {
        return clickableWithText('Send reset code');
    }

    get inlineValidationError() {
        return anyOf(buttonXPath(containsAny(['email address'])), invalidFieldXPath);
    }

    // unverified: network/service error text not yet captured from live XML.
    get networkErrorMessage() {
        return textContainingAnyOf(['network', 'connection', 'offline', 'try again', 'error']);
    }

    async enterEmail(email: string) {
        logStep(`Entering reset password email ${email.substring(0, 3)}***`);
        await this.setFieldValue(() => this.emailField, email);
    }

    async submitResetCodeRequest() {
        logStep('Submitting reset code request');
        await this.tap(this.sendResetCodeButton);
    }
}

export default new ResetPasswordPage();
