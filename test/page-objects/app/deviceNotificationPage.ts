import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export type NotificationKind = 'single' | 'multiple';

const SINGLE_TITLES = [
    'Catch Records - Record Submitted',
    'Catch Records - Record Received',
    'Record Submitted',
    'Record Received',
];

const MULTIPLE_TITLES = [
    'Catch Records - Records Submitted',
    'Catch Records - Records Received',
    'Records Submitted',
    'Records Received',
];

const SINGLE_BODIES = [
    'Your catch record has been submitted',
    'Your catch record has been received',
];

const MULTIPLE_BODIES = [
    'Your catch records have been submitted',
    'Your catch records have been received',
];

// unverified: notification selectors and final Submitted vs Received copy pending app implementation
export class DeviceNotificationPage extends BasePage {
    private get clearAllButton() {
        return $(
            '//android.widget.Button[@text="Clear all" or @content-desc="Clear all notifications"]' +
                ' | //android.widget.TextView[@text="Clear all"]',
        );
    }

    private get allSubmissionNotificationTitles() {
        const titles = [...SINGLE_TITLES, ...MULTIPLE_TITLES];
        const conditions = titles
            .map((text) => `contains(@text, ${this.xpathLiteral(text)})`)
            .join(' or ');
        return $$(`//android.widget.TextView[${conditions}]`);
    }

    titleFor(kind: NotificationKind) {
        return this.textContainingAnyOf(kind === 'single' ? SINGLE_TITLES : MULTIPLE_TITLES);
    }

    bodyFor(kind: NotificationKind) {
        return this.textContainingAnyOf(kind === 'single' ? SINGLE_BODIES : MULTIPLE_BODIES);
    }

    async openShade() {
        logStep('Opening Android notification shade');
        await driver.openNotifications();
    }

    async closeShade() {
        logStep('Closing Android notification shade');
        if ((await driver.getCurrentPackage()) !== this.appId) {
            await driver.back();
        }
        if ((await driver.getCurrentPackage()) !== this.appId) {
            await this.openApp();
        }
    }

    async countVisibleSubmissionNotifications(): Promise<number> {
        const elements = await this.allSubmissionNotificationTitles;
        let visibleCount = 0;
        for (const element of elements) {
            if (await element.isDisplayed()) {
                visibleCount += 1;
            }
        }
        return visibleCount;
    }

    async waitForSubmissionNotification(kind: NotificationKind, timeout = 30000) {
        logStep(`Waiting for ${kind} catch record submission notification`);
        await this.openShade();
        try {
            await browser.waitUntil(
                async () =>
                    (await this.titleFor(kind).isDisplayed()) &&
                    (await this.bodyFor(kind).isDisplayed()),
                {
                    timeout,
                    interval: 1000,
                    timeoutMsg: `Expected ${kind} catch record submission notification was not displayed within ${timeout}ms`,
                },
            );
        } finally {
            await this.closeShade();
        }
    }

    async expectNoSubmissionNotification() {
        logStep('Verifying no catch record submission notification is displayed');
        await this.openShade();
        try {
            const count = await this.countVisibleSubmissionNotifications();
            expect(count).toBe(0);
        } finally {
            await this.closeShade();
        }
    }

    async expectSubmissionNotificationCount(expectedCount: number) {
        logStep(`Verifying catch record submission notification count is ${expectedCount}`);
        await this.openShade();
        try {
            const count = await this.countVisibleSubmissionNotifications();
            expect(count).toBe(expectedCount);
        } finally {
            await this.closeShade();
        }
    }

    private async dismissBySwipe(element: WebdriverIO.Element) {
        const location = await element.getLocation();
        const size = await element.getSize();
        const { width } = await driver.getWindowSize();
        const startX = Math.floor(location.x + size.width / 2);
        const y = Math.floor(location.y + size.height / 2);
        const endX = Math.max(width - 10, startX + 100);

        await browser.performActions([
            {
                type: 'pointer',
                id: 'dismiss-notification',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x: startX, y },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pointerMove', duration: 300, x: endX, y },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
        await browser.pause(300);
    }

    async clearSubmissionNotifications() {
        logStep('Clearing any existing catch record submission notifications');
        await this.openShade();
        try {
            if ((await this.countVisibleSubmissionNotifications()) === 0) {
                return;
            }
            if (await this.clearAllButton.isDisplayed()) {
                await this.clearAllButton.click();
                return;
            }
            for (let attempt = 0; attempt < 5; attempt++) {
                const elements = await this.allSubmissionNotificationTitles;
                let dismissed = false;
                for (const element of elements) {
                    if (await element.isDisplayed()) {
                        await this.dismissBySwipe(element);
                        dismissed = true;
                        break;
                    }
                }
                if (!dismissed) {
                    break;
                }
            }
        } finally {
            await this.closeShade();
        }
    }
}

export default new DeviceNotificationPage();
