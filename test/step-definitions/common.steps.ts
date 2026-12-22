import { Given, Then, When } from '@wdio/cucumber-framework';
import homePage from '../page-objects/app/homePage';
import settingsPage from '../page-objects/app/settingsPage';
import signInPage from '../page-objects/auth/signInPage';
import { basePage } from '../page-objects/base/basePage';
import { getAndroidTestCredentials } from '../helpers/testCredentials';
import NetworkHelper from '../helpers/networkHelper';
import { textContainingAnyOf } from '../helpers/locators';
import { pageHeading, type PageName } from '../support/pages';
import { logStep } from '../common/logger';

Given('I am signed in', async () => {
    let polls = 0;
    const screen = await browser.waitUntil(
        async () => {
            if (await homePage.heading.isDisplayed()) {
                return 'home' as const;
            }
            if (await signInPage.heading.isDisplayed()) {
                return 'signIn' as const;
            }
            polls += 1;
            if (polls === 2) {
                await basePage.scrollToTop();
            }
            return false;
        },
        {
            timeout: 15000,
            timeoutMsg: 'Neither the home screen nor the sign-in screen was displayed.',
        },
    );

    if (screen === 'signIn') {
        const { email, password } = getAndroidTestCredentials();
        await signInPage.signIn(email, password);
        await homePage.heading.waitForDisplayed({ timeout: 30000 });
    }
});

Given('I am on the sign in screen', async () => {
    let polls = 0;
    const screen = await browser.waitUntil(
        async () => {
            if (await signInPage.heading.isDisplayed()) {
                return 'signIn' as const;
            }
            if (await homePage.heading.isDisplayed()) {
                return 'home' as const;
            }
            polls += 1;
            if (polls === 2) {
                await basePage.scrollToTop();
            }
            return false;
        },
        {
            timeout: 15000,
            timeoutMsg: 'Neither the home screen nor the sign-in screen was displayed.',
        },
    );

    if (screen === 'home') {
        await settingsPage.signOut();
        await signInPage.heading.waitForDisplayed({ timeout: 30000 });
    }
});

When('I sign out', async () => {
    await settingsPage.signOut();
});

Given('I am offline', async () => {
    await NetworkHelper.goOffline();
    await expect(basePage.offlineBannerLabel).toBeDisplayed({ wait: 10000 });
    await expect(basePage.offlineBanner).toBeDisplayed();
});

When('the device goes offline', async () => {
    await NetworkHelper.goOffline();
});

When('I go back online', async () => {
    await NetworkHelper.goOnline();
    await basePage.offlineBannerLabel.waitForDisplayed({
        timeout: 30000,
        reverse: true,
        timeoutMsg: 'Offline banner was still displayed 30s after going back online',
    });
    await expect(basePage.offlineBanner).not.toBeDisplayed();
});

When('I save and continue', async () => {
    await basePage.saveAndContinue();
});

When('I wait {int} seconds', { timeout: 5 * 60 * 1000 }, async (seconds: number) => {
    logStep(`Waiting ${seconds} seconds`);
    await browser.pause(seconds * 1000);
});

Then('I should be on the {page} page', async (name: PageName) => {
    await expect(pageHeading(name)).toBeDisplayed();
});

Then(
    /^a message containing "([^"]*)"(?: or "([^"]*)")? is displayed$/,
    async (first: string, second?: string) => {
        const texts = second ? [first, second] : [first];
        await basePage.scrollToTextContainingAnyOf(texts);
        await expect(textContainingAnyOf(texts)).toBeDisplayed();
    },
);
