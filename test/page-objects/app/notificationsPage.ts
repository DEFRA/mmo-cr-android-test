import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';
import {
    clickableWithText,
    headingWithText,
    textContainingAnyOf,
    TEXT_VIEW,
    textViewWithText,
    textViewWithTextXPath,
} from '../../helpers/locators';

// Notification cards are non-clickable, screen-reader-focusable Views; Back, CYM and the
// bottom bar tabs are clickable, so they are excluded.
const NOTIFICATION_CARD_XPATH =
    '//android.view.View[@screen-reader-focusable="true" and @clickable="false"]';

// In-app Notifications tab (not the Android system shade; see deviceNotificationPage).
export class NotificationsPage extends BasePage {
    get heading() {
        return headingWithText('Notifications');
    }

    get description() {
        return textViewWithText(
            'View updates about your catch records, submissions and sync status',
        );
    }

    // The heading TextView is not inside a clickable View, so this only matches the bottom bar tab.
    get notificationsTab() {
        return clickableWithText('Notifications');
    }

    get notificationCards() {
        return $$(`${NOTIFICATION_CARD_XPATH}[.//${TEXT_VIEW}]`);
    }

    // Card containing a TextView with the given text, e.g. "Connection restored".
    notificationWithText(text: string) {
        return $(`${NOTIFICATION_CARD_XPATH}[.${textViewWithTextXPath(text)}]`);
    }

    get recordSubmittedNotification() {
        return this.notificationWithText('Catch Records - Record Submitted');
    }

    get recordSubmittedMessage() {
        return textViewWithText('Your catch record has been submitted.');
    }

    get connectionRestoredNotification() {
        return this.notificationWithText('Connection restored');
    }

    get connectionRestoredMessage() {
        return textContainingAnyOf(['One or more records may be submitted late']);
    }

    async openNotifications() {
        logStep('Opening notifications tab');
        await this.tap(this.notificationsTab);
        await this.heading.waitForDisplayed();
    }

    async waitForNotification(text: string, timeout = 15000) {
        logStep(`Waiting for in-app notification: ${text}`);
        const notification = this.notificationWithText(text);
        if (!(await this.scrollUntilDisplayed(notification, { maxSwipes: 3 }))) {
            await notification.waitForDisplayed({
                timeout,
                timeoutMsg: `In-app notification "${text}" was not displayed`,
            });
        }
    }

    async getNotificationCount(): Promise<number> {
        logStep('Counting in-app notifications');
        await this.heading.waitForDisplayed();
        return this.notificationCards.length;
    }
}

export default new NotificationsPage();
