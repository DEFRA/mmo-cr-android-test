import { logError, logInfo, logStep, logWarn } from '../../common/logger';
import {
    buttonXPath,
    clickableWithText,
    textContainingAnyOf,
    textViewWithText,
} from '../../helpers/locators';

const defaultAppId = 'mmo.catchrecording.android';
let resolvedAppId: string | undefined;

// Each environment build has its own package (e.g. mmo.catchrecording.dev.android), so resolve
// it from the session instead of assuming the production package. Cached per worker.
async function resolveAppId(): Promise<string> {
    if (resolvedAppId) {
        return resolvedAppId;
    }
    const capabilities = driver.capabilities as Record<string, unknown>;
    const sessionPackage = capabilities['appium:appPackage'] ?? capabilities.appPackage;
    if (process.env.ANDROID_APP_ID) {
        resolvedAppId = process.env.ANDROID_APP_ID;
    } else if (typeof sessionPackage === 'string' && sessionPackage) {
        resolvedAppId = sessionPackage;
    } else {
        // The app under test is in the foreground when the session starts.
        const currentPackage = await driver.getCurrentPackage().catch(() => undefined);
        resolvedAppId = currentPackage?.startsWith('mmo.catchrecording')
            ? currentPackage
            : defaultAppId;
    }
    logInfo(`BasePage: Using app package ${resolvedAppId}`);
    return resolvedAppId;
}

export class BasePage {
    protected readonly appName = process.env.ANDROID_APP_NAME ?? 'Catch Records';

    get offlineBannerLabel() {
        return textViewWithText('Offline');
    }

    get offlineBanner() {
        return textContainingAnyOf(["saved and sent when you're back online"]);
    }

    get saveAndContinueButton() {
        return clickableWithText('Save and continue');
    }

    async scrollToTextContainingAnyOf(texts: string[]) {
        if (texts.length === 0 || (await textContainingAnyOf(texts).isDisplayed())) {
            return;
        }
        // Inline errors sit just below the field, so an open keyboard can cover them.
        await this.hideKeyboard();
        if (await textContainingAnyOf(texts).isDisplayed()) {
            return;
        }
        for (const text of texts) {
            try {
                const element = $(
                    `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().textContains("${text.replace(/"/g, '\\"')}"))`,
                );
                if (await element.isExisting()) {
                    return;
                }
            } catch {
                // Continue trying remaining candidates if UiScrollable cannot find this text.
            }
        }
    }

    // Compose screens can recompose just after they appear, which drops typed text or makes the
    // field stale, so retry until the field holds the value.
    async setFieldValue(
        getField: () => ChainablePromiseElement,
        value: string,
        { attempts = 3, masked = false }: { attempts?: number; masked?: boolean } = {},
    ) {
        const matchesValue = (text: string) =>
            masked ? text.length === value.length : text === value;
        const shownValue = masked ? '<masked>' : value;

        for (let attempt = 1; attempt <= attempts; attempt++) {
            try {
                const field = getField();
                await field.waitForDisplayed();
                await field.setValue(value);
                const settled = await browser
                    .waitUntil(async () => matchesValue(await getField().getText()), {
                        timeout: 500,
                        interval: 100,
                    })
                    .catch(() => false);
                if (settled) {
                    return;
                }
                logWarn(`Field text is not "${shownValue}" (attempt ${attempt}), retrying`);
            } catch (error) {
                if (attempt === attempts) {
                    throw error;
                }
                logWarn(
                    `Setting field value "${shownValue}" failed (attempt ${attempt}), retrying`,
                );
            }
        }
        throw new Error(`Field text is not "${shownValue}" after ${attempts} attempts`);
    }

    // For negative checks, give an element a short window to appear before treating it as absent.
    async isDisplayedWithin(element: ChainablePromiseElement, timeout = 3000): Promise<boolean> {
        return element.waitForDisplayed({ timeout }).then(
            () => true,
            () => false,
        );
    }

    // Compose lists only keep on-screen rows in the hierarchy, so scroll the whole screen before
    // concluding an element is absent. Stops early once scrolling no longer changes the screen.
    async expectAbsentWhileScrolling(
        element: ChainablePromiseElement,
        description: string,
        maxSwipes = 10,
    ) {
        logStep(`Verifying ${description} is not displayed anywhere on the screen`);
        await this.scrollToTop();
        let previousSource = await driver.getPageSource();
        for (let swipe = 0; ; swipe++) {
            if (await element.isExisting()) {
                throw new Error(`Expected ${description} not to be displayed, but it was found`);
            }
            if (swipe >= maxSwipes) {
                return;
            }
            await this.swipeScreen('down');
            const source = await driver.getPageSource();
            if (source === previousSource) {
                return;
            }
            previousSource = source;
        }
    }

    protected async tap(element: ChainablePromiseElement, scroll = false) {
        if (!scroll || !(await this.scrollUntilDisplayed(element))) {
            await element.waitForDisplayed();
        }
        try {
            await element.click();
        } catch (error) {
            // Compose can recompose the element between the wait and the click (stale element).
            logWarn(`BasePage: click failed (${String(error)}), retrying once`);
            await element.waitForDisplayed();
            await element.click();
        }
    }

    async saveAndContinue() {
        logStep('Clicking Save and Continue');
        if (!(await this.saveAndContinueButton.isDisplayed())) {
            logWarn('BasePage: Save and Continue button not visible, scrolling to find it');
            await this.hideKeyboard();
            if (!(await this.scrollUntilDisplayed(this.saveAndContinueButton))) {
                await this.saveAndContinueButton.waitForDisplayed({ timeout: 1000 });
            }
        }
        await this.saveAndContinueButton.click();
    }

    async hideKeyboard() {
        if (await driver.isKeyboardShown()) {
            await driver.hideKeyboard();
        }
    }

    protected async tapAt(x: number, y: number, id = 'touch-tap') {
        await browser.performActions([
            {
                type: 'pointer',
                id,
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x, y },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
    }

    protected async swipe(
        startX: number,
        startY: number,
        endX: number,
        endY: number,
        duration = 400,
        id = 'touch-swipe',
    ) {
        await browser.performActions([
            {
                type: 'pointer',
                id,
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x: startX, y: startY },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pointerMove', duration, x: endX, y: endY },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
        await browser.pause(300);
    }

    protected async swipeScreen(
        direction: 'up' | 'down' = 'down',
        swipeX?: number,
        windowSize?: { width: number; height: number },
    ) {
        const { width, height } = windowSize ?? (await driver.getWindowSize());
        const x = swipeX ?? Math.floor(width / 2);
        // Swiping the finger upwards reveals content further down the page, and vice versa.
        const [startY, endY] =
            direction === 'down'
                ? [Math.floor(height * 0.7), Math.floor(height * 0.4)]
                : [Math.floor(height * 0.4), Math.floor(height * 0.7)];
        await this.swipe(x, startY, x, endY, 400, 'page-scroll');
    }

    async scrollUntilDisplayed(
        element: ChainablePromiseElement,
        {
            maxSwipes = 5,
            swipeX,
            direction = 'down',
            windowSize,
        }: {
            maxSwipes?: number;
            swipeX?: number;
            direction?: 'up' | 'down';
            windowSize?: { width: number; height: number };
        } = {},
    ): Promise<boolean> {
        if (await element.isDisplayed()) {
            return true;
        }
        const resolvedSize = windowSize ?? (await driver.getWindowSize());
        for (let attempt = 0; attempt < maxSwipes; attempt++) {
            await this.swipeScreen(direction, swipeX, resolvedSize);
            if (await element.isDisplayed()) {
                return true;
            }
        }
        return false;
    }

    async scrollToTop() {
        try {
            await $(
                'android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(5)',
            );
        } catch {
            // Content that already fits within the viewport has no scrollable container.
        }
    }

    async goBack(times = 1) {
        logStep(`Going back ${times} time(s)`);
        for (let i = 0; i < times; i++) {
            await driver.back();
        }
    }

    async moveToBackground(seconds: number) {
        logStep(`Moving app to the background for ${seconds} seconds`);
        await driver.execute('mobile: backgroundApp', { seconds });
    }

    async sendToBackground() {
        logStep('Sending app to the background');
        await driver.pressKeyCode(3);
    }

    async openApp(maxAttempts = 3) {
        const appId = await resolveAppId();
        let lastError: unknown;

        logStep(`Opening app ${this.appName}`);
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                await driver.activateApp(appId);
                await driver.waitUntil(async () => (await driver.queryAppState(appId)) === 4, {
                    timeout: 20000,
                    timeoutMsg: 'App did not reach the foreground.',
                });
                logInfo(`BasePage: Successfully opened app on attempt ${attempt}`);
                return;
            } catch (error) {
                lastError = error;
                logWarn(
                    `BasePage: Failed to open app on attempt ${attempt}. Error: ${String(error)}`,
                );
                if (attempt < maxAttempts) {
                    await browser.pause(attempt * 2000);
                }
            }
        }

        logError(`BasePage: Failed to activate app ${appId} after ${maxAttempts} attempts`);
        throw lastError;
    }

    async close() {
        const appId = await resolveAppId();
        logStep(`Terminating app ${appId}`);
        await driver.execute('mobile: terminateApp', { appId, timeout: 5000 });
    }

    get downloadPdfButton() {
        return clickableWithText('Download PDF');
    }

    get referenceText() {
        return textContainingAnyOf(['Your catch record reference']);
    }

    get systemSaveButton() {
        return $(buttonXPath('@text="SAVE" or @text="Save" or @resource-id="android:id/button1"'));
    }

    async clickDownloadPdf() {
        logStep('Clicking Download PDF');
        await this.tap(this.downloadPdfButton, true);
    }

    async confirmSystemSaveIfDisplayed(timeout = 20000): Promise<boolean> {
        const displayed = await this.systemSaveButton
            .waitForDisplayed({ timeout })
            .then(() => true)
            .catch(() => false);
        if (!displayed) {
            return false;
        }
        logStep('Confirming Save in Android Downloads picker');
        await this.systemSaveButton.click();
        return true;
    }

    async getRecordReference(): Promise<string> {
        logStep('Getting record reference');
        await this.referenceText.waitForDisplayed();
        const text = await this.referenceText.getText();
        const prefix = 'reference ';
        const reference = text.includes(prefix) ? (text.split(prefix)[1]?.trim() ?? text) : text;
        logStep(`Record reference is ${reference}`);
        return reference;
    }
}

export const basePage = new BasePage();
