import { Given, Then, When } from '@wdio/cucumber-framework';
import createNewPasswordPage from '../page-objects/auth/createNewPasswordPage';
import enterResetCodePage from '../page-objects/auth/enterResetCodePage';
import passwordResetSuccessPage from '../page-objects/auth/passwordResetSuccessPage';
import resetPasswordPage from '../page-objects/auth/resetPasswordPage';
import signInPage from '../page-objects/auth/signInPage';
import { getLatestResetCode } from '../helpers/gmailOtpHelper';
import { getAndroidTestCredentials } from '../helpers/testCredentials';

let lastResetRequestAtMs: number | undefined;
let lastRetrievedResetCode: string | undefined;

function requireResetCodeEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}`);
    }
    return value;
}

async function navigateToEnterResetCodeScreen() {
    const { email } = getAndroidTestCredentials();
    await signInPage.openForgottenPassword();
    await resetPasswordPage.enterEmail(email);
    lastResetRequestAtMs = Date.now();
    lastRetrievedResetCode = undefined;
    await resetPasswordPage.submitResetCodeRequest();
    await expect(enterResetCodePage.heading).toBeDisplayed();
}

Given('I am on the reset your password screen', async () => {
    await signInPage.openForgottenPassword();
    await expect(resetPasswordPage.heading).toBeDisplayed();
});

Given('I am on the enter your reset code screen', async () => {
    await navigateToEnterResetCodeScreen();
});

Given('I am on the create a new password screen', { timeout: 6 * 60 * 1000 }, async () => {
    await navigateToEnterResetCodeScreen();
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
    lastRetrievedResetCode = undefined;
    await resetPasswordPage.submitResetCodeRequest();
});

When('I enter reset code {string}', async (code: string) => {
    await enterResetCodePage.enterResetCode(code);
});

When('I enter an expired reset code', async () => {
    const expiredCode = requireResetCodeEnv('ANDROID_EXPIRED_RESET_CODE');
    await enterResetCodePage.enterResetCode(expiredCode);
});

When('I retrieve the reset code from email', { timeout: 6 * 60 * 1000 }, async () => {
    lastRetrievedResetCode = await getLatestResetCode(lastResetRequestAtMs);
});

When('I return to the Android app', async () => {
    await enterResetCodePage.moveToBackground(1);
    await enterResetCodePage.openApp();
});

When('I enter the retrieved reset code', async () => {
    if (!lastRetrievedResetCode) {
        throw new Error('No reset code has been retrieved from email in this scenario');
    }
    await enterResetCodePage.enterResetCode(lastRetrievedResetCode);
});

When('I enter the valid reset code from email', { timeout: 6 * 60 * 1000 }, async () => {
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

When(
    /^I select "(Show|Hide)" for the (new|confirm new) password field$/,
    async (action: 'Show' | 'Hide', target: 'new' | 'confirm new') => {
        if (target === 'new') {
            await createNewPasswordPage.toggleNewPasswordVisibility(action);
        } else {
            await createNewPasswordPage.toggleConfirmNewPasswordVisibility(action);
        }
    },
);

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

Then('the password-reset email contains a reset code', () => {
    expect(lastRetrievedResetCode?.trim().length).toBeGreaterThan(0);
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

Then(
    /^the (new|confirm new) password field is (visible|masked)$/,
    async (target: 'new' | 'confirm new', state: 'visible' | 'masked') => {
        const field =
            target === 'new'
                ? createNewPasswordPage.newPasswordField
                : createNewPasswordPage.confirmNewPasswordField;
        const expectedPasswordAttr = state === 'masked' ? 'true' : 'false';
        expect(await field.getAttribute('password')).toBe(expectedPasswordAttr);
    },
);

Then('a create new password validation error is displayed', async () => {
    await expect(createNewPasswordPage.inlineValidationError).toBeDisplayed();
});

Then('the password reset confirmation controls are displayed', async () => {
    await expect(passwordResetSuccessPage.heading).toBeDisplayed();
    await expect(passwordResetSuccessPage.signInButton).toBeDisplayed();
});
