import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

// Live-verified against emulator-5554 via Appium UI hierarchy (except inlineValidationError).
export class CreateNewPasswordPage extends BasePage {
    get heading() {
        return $('//android.widget.TextView[@text="Create a new password" and @heading="true"]');
    }

    get passwordGuidance() {
        return $(
            '//*[contains(@text, "at least 8 characters") or contains(@content-desc, "at least 8 characters")]',
        );
    }

    private passwordField(label: string) {
        return $(
            `//android.widget.EditText[.//android.view.View[starts-with(@content-desc, "${label}")]]`,
        );
    }

    private toggleButton(
        target: 'new password' | 'confirmation of new password',
        action: 'Show' | 'Hide',
    ) {
        return $(
            `//android.view.View[@clickable="true"][.//android.view.View[@content-desc="${action} ${target}"] and .//android.widget.TextView[@text="${action}"]]`,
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
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Save new password"]]',
        );
    }

    // unverified: exact inline error text/element not yet captured from live XML.
    get inlineValidationError() {
        return $(
            '//android.widget.EditText[@content-invalid="true"] | //android.widget.Button[contains(@text, "password") or contains(@text, "match")] | //android.widget.TextView[not(@heading="true") and not(contains(@text, "at least 8 characters")) and (contains(@text, "password") or contains(@text, "match") or contains(@text, "8 characters"))]',
        );
    }

    async enterNewPassword(password: string) {
        logStep('Entering new password');
        await this.newPasswordField.waitForDisplayed();
        await this.newPasswordField.setValue(password);
    }

    async enterConfirmNewPassword(password: string) {
        logStep('Entering confirm new password');
        await this.confirmNewPasswordField.waitForDisplayed();
        await this.confirmNewPasswordField.setValue(password);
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
