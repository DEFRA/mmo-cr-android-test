import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    anyOf,
    buttonXPath,
    clickableWithText,
    containsAny,
    editTextWithLabel,
    headingWithText,
    invalidFieldXPath,
    textOrDescContaining,
    textViewXPath,
    viewWithTextXPath,
    xpathLiteral,
} from '../../helpers/locators';

// Live-verified against emulator-5554 via Appium UI hierarchy (except inlineValidationError).
export class CreateNewPasswordPage extends BasePage {
    get heading() {
        return headingWithText('Create a new password');
    }

    get passwordGuidance() {
        return textOrDescContaining('at least 8 characters');
    }

    private toggleButton(
        target: 'new password' | 'confirmation of new password',
        action: 'Show' | 'Hide',
    ) {
        return $(
            `${viewWithTextXPath('@clickable="true"', action)}[.//android.view.View[@content-desc=${xpathLiteral(`${action} ${target}`)}]]`,
        );
    }

    get newPasswordField() {
        return editTextWithLabel('New password', 'prefix');
    }

    get confirmNewPasswordField() {
        return editTextWithLabel('Confirm new password', 'prefix');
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
