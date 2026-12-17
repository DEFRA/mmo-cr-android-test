import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import { buttonWithText, clickableWithText, textViewWithText } from '../../helpers/locators';

// Live-verified against emulator-5554 via uiautomator dump.
export class SettingsPage extends BasePage {
    get heading() {
        return textViewWithText('Your settings');
    }

    get settingsTab() {
        return clickableWithText('Settings');
    }

    get signOutButton() {
        return buttonWithText('Sign out');
    }

    async openSettings() {
        logStep('Opening settings tab');
        await this.tap(this.settingsTab);
        await this.heading.waitForDisplayed();
    }

    async signOut() {
        await this.openSettings();
        logStep('Signing out');
        await this.tap(this.signOutButton, true);
    }
}

export default new SettingsPage();
