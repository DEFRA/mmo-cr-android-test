import { Given, Then, When } from '@wdio/cucumber-framework';
import createNewPasswordPage from '../page-objects/createNewPasswordPage';
import enterResetCodePage from '../page-objects/enterResetCodePage';
import passwordResetSuccessPage from '../page-objects/passwordResetSuccessPage';
import resetPasswordPage from '../page-objects/resetPasswordPage';
import signInPage from '../page-objects/signInPage';
import { getLatestResetCode } from '../helpers/gmailOtpHelper';
import { getAndroidTestCredentials } from '../helpers/testCredentials';

let lastResetRequestAtMs: number | undefined;

function requireResetCodeEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}`);
    }
    return value;
}

Given('I am on the reset your password screen', async () => {
    await signInPage.openForgottenPassword();
    await expect(resetPasswordPage.heading).toBeDisplayed();
});

Given('I am on the enter your reset code screen', async () => {
    const { email } = getAndroidTestCredentials();
    await signInPage.openForgottenPassword();
    await resetPasswordPage.enterEmail(email);
    lastResetRequestAtMs = Date.now();
    await resetPasswordPage.submitResetCodeRequest();
    await expect(enterResetCodePage.heading).toBeDisplayed();
});

Given('I am on the create a new password screen', { timeout: 3 * 60 * 1000 }, async () => {
    const { email } = getAndroidTestCredentials();
    await signInPage.openForgottenPassword();
    await resetPasswordPage.enterEmail(email);
    lastResetRequestAtMs = Date.now();
    await resetPasswordPage.submitResetCodeRequest();
    const resetCode = await getLatestResetCode(lastResetRequestAtMs);
    await enterResetCodePage.enterResetCode(resetCode);
    await enterResetCodePage.submitResetCode();
    await expect(createNewPasswordPage.heading).toBeDisplayed();
});

When('I open the forgotten password link', async () => {
    await signInPage.openForgottenPassword();
});

When('I enter reset password email {string}', async (email: string) => {
    await resetPasswordPage.enterEmail(email);
});

When('I enter the test account email for password reset', async () => {
    const { email } = getAndroidTestCredentials();
    await resetPasswordPage.enterEmail(email);
});

When('I submit the reset code request', async () => {
    lastResetRequestAtMs = Date.now();
    await resetPasswordPage.submitResetCodeRequest();
});

When('I enter reset code {string}', async (code: string) => {
    await enterResetCodePage.enterResetCode(code);
});

When('I enter an expired reset code', async () => {
    const expiredCode = requireResetCodeEnv('ANDROID_EXPIRED_RESET_CODE');
    await enterResetCodePage.enterResetCode(expiredCode);
});

When('I enter the valid reset code from email', { timeout: 3 * 60 * 1000 }, async () => {
    const resetCode = await getLatestResetCode(lastResetRequestAtMs);
    await enterResetCodePage.enterResetCode(resetCode);
});

When('I submit the reset code', async () => {
    await enterResetCodePage.submitResetCode();
});

When('I select send a new code', async () => {
    await enterResetCodePage.selectSendNewCode();
});

When('I enter new password {string}', async (password: string) => {
    await createNewPasswordPage.enterNewPassword(password);
});

When('I enter confirm new password {string}', async (password: string) => {
    await createNewPasswordPage.enterConfirmNewPassword(password);
});

When('I select {string} for the new password field', async (action: string) => {
    await createNewPasswordPage.toggleNewPasswordVisibility(action as 'Show' | 'Hide');
});

When('I select {string} for the confirm new password field', async (action: string) => {
    await createNewPasswordPage.toggleConfirmNewPasswordVisibility(action as 'Show' | 'Hide');
});

When('I save the new password', async () => {
    await createNewPasswordPage.saveNewPassword();
});

When('I select sign in from the password reset confirmation', async () => {
    await passwordResetSuccessPage.clickSignIn();
});

When('I sign in with the test account email and password {string}', async (password: string) => {
    const { email } = getAndroidTestCredentials();
    await signInPage.signIn(email, password);
});

Then('the reset password controls are displayed', async () => {
    await expect(resetPasswordPage.heading).toBeDisplayed();
    await expect(resetPasswordPage.guidance).toBeDisplayed();
    await expect(resetPasswordPage.emailField).toBeDisplayed();
    await expect(resetPasswordPage.sendResetCodeButton).toBeDisplayed();
});

Then('a reset password validation error is displayed', async () => {
    await expect(resetPasswordPage.inlineValidationError).toBeDisplayed();
});

Then('a network or service error message is displayed', async () => {
    await expect(resetPasswordPage.networkErrorMessage).toBeDisplayed();
});

Then('the send reset code button is displayed', async () => {
    await expect(resetPasswordPage.sendResetCodeButton).toBeDisplayed();
});

Then('a generic check your email confirmation is displayed', async () => {
    await expect(enterResetCodePage.checkEmailConfirmation).toBeDisplayed();
});

Then('the enter reset code controls are displayed', async () => {
    await expect(enterResetCodePage.heading).toBeDisplayed();
    await expect(enterResetCodePage.guidance).toBeDisplayed();
    await expect(enterResetCodePage.resetCodeField).toBeDisplayed();
    await expect(enterResetCodePage.continueButton).toBeDisplayed();
    await expect(enterResetCodePage.sendNewCodeOption).toBeDisplayed();
});

Then('a reset code validation error is displayed', async () => {
    await expect(enterResetCodePage.inlineValidationError).toBeDisplayed();
});

Then('the send a new code option is displayed', async () => {
    await expect(enterResetCodePage.sendNewCodeOption).toBeDisplayed();
});

Then('the reset password email field is empty', async () => {
    expect(await resetPasswordPage.emailField.getText()).toBe('');
});

Then('the create new password controls are displayed', async () => {
    await expect(createNewPasswordPage.heading).toBeDisplayed();
    await expect(createNewPasswordPage.newPasswordField).toBeDisplayed();
    await expect(createNewPasswordPage.confirmNewPasswordField).toBeDisplayed();
    await expect(createNewPasswordPage.passwordGuidance).toBeDisplayed();
    await expect(createNewPasswordPage.newPasswordToggle('Show')).toBeDisplayed();
    await expect(createNewPasswordPage.confirmNewPasswordToggle('Show')).toBeDisplayed();
    await expect(createNewPasswordPage.saveNewPasswordButton).toBeDisplayed();
});

Then('the new password field is visible', async () => {
    expect(await createNewPasswordPage.newPasswordField.getAttribute('password')).toBe('false');
});

Then('the new password field is masked', async () => {
    expect(await createNewPasswordPage.newPasswordField.getAttribute('password')).toBe('true');
});

Then('the confirm new password field is visible', async () => {
    expect(await createNewPasswordPage.confirmNewPasswordField.getAttribute('password')).toBe(
        'false',
    );
});

Then('the confirm new password field is masked', async () => {
    expect(await createNewPasswordPage.confirmNewPasswordField.getAttribute('password')).toBe(
        'true',
    );
});

Then('a create new password validation error is displayed', async () => {
    await expect(createNewPasswordPage.inlineValidationError).toBeDisplayed();
});

Then('the password reset confirmation controls are displayed', async () => {
    await expect(passwordResetSuccessPage.heading).toBeDisplayed();
    await expect(passwordResetSuccessPage.signInButton).toBeDisplayed();
});
