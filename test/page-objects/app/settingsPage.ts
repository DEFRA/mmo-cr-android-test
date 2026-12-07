import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

// Live-verified against emulator-5554 via uiautomator dump.
export class SettingsPage extends BasePage {
    get heading() {
        return $('//android.widget.TextView[@text="Your settings"]');
    }

    get settingsTab() {
        return this.clickableWithText('Settings');
    }

    get signOutButton() {
        return this.buttonWithText('Sign out');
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
