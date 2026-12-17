import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    anyOf,
    buttonXPath,
    clickableWithText,
    containsAny,
    headingWithText,
    invalidFieldXPath,
    textViewXPath,
    xpathLiteral,
} from '../../helpers/locators';

// Live-verified against emulator-5554 via Appium UI hierarchy (except inlineValidationError).
export class CreateNewPasswordPage extends BasePage {
    get heading() {
        return headingWithText('Create a new password');
    }

    get passwordGuidance() {
        return $(
            '//*[contains(@text, "at least 8 characters") or contains(@content-desc, "at least 8 characters")]',
        );
    }

    private passwordField(label: string) {
        return $(
            `//android.widget.EditText[.//android.view.View[starts-with(@content-desc, ${xpathLiteral(label)})]]`,
        );
    }

    private toggleButton(
        target: 'new password' | 'confirmation of new password',
        action: 'Show' | 'Hide',
    ) {
        return $(
            `//android.view.View[@clickable="true"][.//android.view.View[@content-desc=${xpathLiteral(`${action} ${target}`)}] and .//android.widget.TextView[@text=${xpathLiteral(action)}]]`,
        );
    }

    get newPasswordField() {
        return this.passwordField('New password');
    }

    get confirmNewPasswordField() {
        return this.passwordField('Confirm new password');
    }

    newPasswordToggle(action: 'Show' | 'Hide') {
        return this.toggleButton('new password', action);
    }

    confirmNewPasswordToggle(action: 'Show' | 'Hide') {
        return this.toggleButton('confirmation of new password', action);
    }

    get saveNewPasswordButton() {
        return clickableWithText('Save new password');
    }

    // unverified: exact inline error text/element not yet captured from live XML.
    get inlineValidationError() {
        return anyOf(
            invalidFieldXPath,
            buttonXPath(containsAny(['password', 'match'])),
            textViewXPath(
                `not(@heading="true") and not(contains(@text, "at least 8 characters")) and (${containsAny(['password', 'match', '8 characters'])})`,
            ),
        );
    }

    async enterNewPassword(password: string) {
        logStep('Entering new password');
        await this.setFieldValue(() => this.newPasswordField, password, { masked: true });
    }

    async enterConfirmNewPassword(password: string) {
        logStep('Entering confirm new password');
        await this.setFieldValue(() => this.confirmNewPasswordField, password, { masked: true });
    }

    async toggleNewPasswordVisibility(action: 'Show' | 'Hide') {
        logStep(`Selecting ${action} for new password`);
        await this.tap(this.newPasswordToggle(action));
    }

    async toggleConfirmNewPasswordVisibility(action: 'Show' | 'Hide') {
        logStep(`Selecting ${action} for confirm new password`);
        await this.tap(this.confirmNewPasswordToggle(action));
    }

    async saveNewPassword() {
        logStep('Saving new password');
        await this.tap(this.saveNewPasswordButton);
    }
}

export default new CreateNewPasswordPage();
