import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    buttonWithText,
    clickableWithText,
    headingWithText,
    textContainingAnyOf,
    textViewWithText,
    xpathLiteral,
} from '../../helpers/locators';

// Live-verified against emulator-5554 via Appium UI hierarchy.
export class SignInPage extends BasePage {
    get govUkLogo() {
        return $('~GOV.UK Crown Logo');
    }

    get heading() {
        return headingWithText('Sign in');
    }

    get emailLabel() {
        return $('//android.view.View[@content-desc="Email address"]');
    }

    get passwordLabel() {
        return $('//android.view.View[@content-desc="Password"]');
    }

    get emailField() {
        return $('//android.widget.EditText[@password="false"]');
    }

    get passwordField() {
        return $('//android.widget.EditText[@password="true"]');
    }

    get signInButton() {
        return clickableWithText('Sign in');
    }

    get forgottenPasswordLink() {
        return buttonWithText('Forgotten your password?');
    }

    get helpHeading() {
        return textViewWithText('Having trouble signing in?');
    }

    get createAccountLink() {
        return clickableWithText('Create an account');
    }

    get vesselOwnerLabel() {
        return textViewWithText('Vessel owner:');
    }

    get vesselOwnerInstructions() {
        return textContainingAnyOf(['You will receive an email invitation to register']);
    }

    get skipperOrAgentLabel() {
        return textViewWithText('Skipper or agent:');
    }

    get skipperOrAgentInstructions() {
        return textContainingAnyOf(['Ask your vessel owner to add you']);
    }

    get offlineNoticeTitle() {
        return textViewWithText('You are offline');
    }

    get offlineNoticeMessage() {
        return textViewWithText('Connect to the internet and try again.');
    }

    errorContaining(text: string) {
        const literal = xpathLiteral(text);
        return $(`//*[contains(@text, ${literal}) or contains(@content-desc, ${literal})]`);
    }

    async enterEmail(email: string) {
        logStep('Entering email ' + email.substring(0, 3) + '***');
        await this.setFieldValue(() => this.emailField, email);
    }

    async enterPassword(password: string) {
        logStep('Entering password');
        await this.setFieldValue(() => this.passwordField, password, { masked: true });
    }

    async signIn(email: string, password: string) {
        logStep('Signing in');
        await this.enterEmail(email);
        await this.enterPassword(password);
        await this.submitSignInForm();
    }

    async submitSignInForm() {
        logStep('Submitting sign-in form');
        await this.tap(this.signInButton);
    }

    async tapOfflineNoticeSignIn() {
        logStep('Tapping Sign in on the offline notice');
        // The offline overlay removes the form's Sign in button from the hierarchy, so this matches the notice's button.
        await this.tap(this.signInButton);
    }

    async openCreateAccount() {
        logStep('Opening create account link');
        await this.tap(this.createAccountLink);
    }

    async openForgottenPassword() {
        logStep('Opening forgotten password link');
        await this.tap(this.forgottenPasswordLink);
    }
}

export default new SignInPage();
