import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

// Live-verified against emulator-5554 via Appium UI hierarchy.
export class SignInPage extends BasePage {
    get govUkLogo() {
        return $('~GOV.UK Crown Logo');
    }

    get heading() {
        return this.headingWithText('Sign in');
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
        return this.clickableWithText('Sign in');
    }

    get forgottenPasswordLink() {
        return this.buttonWithText('Forgotten your password?');
    }

    get helpHeading() {
        return $('//android.widget.TextView[@text="Having trouble signing in?"]');
    }

    get createAccountLink() {
        return this.clickableWithText('Create an account');
    }

    get vesselOwnerLabel() {
        return $('//android.widget.TextView[@text="Vessel owner:"]');
    }

    get vesselOwnerInstructions() {
        return $(
            '//android.widget.TextView[contains(@text, "You will receive an email invitation to register")]',
        );
    }

    get skipperOrAgentLabel() {
        return $('//android.widget.TextView[@text="Skipper or agent:"]');
    }

    get skipperOrAgentInstructions() {
        return $('//android.widget.TextView[contains(@text, "Ask your vessel owner to add you")]');
    }

    get offlineNoticeTitle() {
        return $('//android.widget.TextView[@text="You are offline"]');
    }

    get offlineNoticeMessage() {
        return $('//android.widget.TextView[@text="Connect to the internet and try again."]');
    }

    errorContaining(text: string) {
        const literal = this.xpathLiteral(text);
        return $(`//*[contains(@text, ${literal}) or contains(@content-desc, ${literal})]`);
    }

    async enterEmail(email: string) {
        logStep('Entering email ' + email.substring(0, 3) + '***');
        await this.setFieldValue(() => this.emailField, email);
    }

    async enterPassword(password: string) {
        logStep('Entering password');
        await this.passwordField.waitForDisplayed();
        await this.passwordField.setValue(password);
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
