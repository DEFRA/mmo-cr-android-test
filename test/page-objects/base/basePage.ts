import { logError, logInfo, logStep, logWarn } from '../../common/logger';

export class BasePage {
    protected readonly appId = process.env.ANDROID_APP_ID ?? 'mmo.catchrecording.android';
    protected readonly appName = process.env.ANDROID_APP_NAME ?? 'Catch Records';

    get offlineBannerLabel() {
        return $('//android.widget.TextView[@text="Offline"]');
    }

    get offlineBanner() {
        return $(
            '//android.widget.TextView[contains(@text, "saved and sent when you\'re back online")]',
        );
    }

    get saveAndContinueButton() {
        return $(
            '//android.view.View[@clickable="true"][.//android.widget.TextView[@text="Save and continue"]]',
        );
    }

    textContainingAnyOf(texts: string[]) {
        const conditions = texts.map((text) => `contains(@text, "${text}")`).join(' or ');
        return $(`//android.widget.TextView[${conditions}]`);
    }

    async scrollToTextContainingAnyOf(texts: string[]) {
        for (const text of texts) {
            const element = await $(
                `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().textContains("${text.replace(/"/g, '\\"')}"))`,
            );
            if (await element.isExisting()) {
                return;
            }
        }
    }

    // Compose screens can recompose just after they appear, which drops typed text or makes the
    // field stale, so retry until the field holds the value.
    async setFieldValue(getField: () => ChainablePromiseElement, value: string, attempts = 3) {
        for (let attempt = 1; attempt <= attempts; attempt++) {
            try {
                const field = getField();
                await field.waitForDisplayed();
                await field.setValue(value);
                await driver.pause(300);
                if ((await getField().getText()) === value) {
                    return;
                }
                logWarn(`Field text is not "${value}" (attempt ${attempt}), retrying`);
            } catch (error) {
                if (attempt === attempts) {
                    throw error;
                }
                logWarn(`Setting field value "${value}" failed (attempt ${attempt}), retrying`);
            }
        }
        throw new Error(`Field text is not "${value}" after ${attempts} attempts`);
    }

    protected async tap(element: ChainablePromiseElement, scroll = false) {
        if (scroll) {
            await this.scrollUntilDisplayed(element);
        }
        await element.waitForDisplayed();
        await element.click();
    }

    async saveAndContinue() {
        logStep('Clicking Save and Continue');
        try {
            await this.saveAndContinueButton.waitForDisplayed({ timeout: 1000 });
        } catch {
            logWarn('BasePage: Save and Continue button not visible, scrolling to find it');
            await this.hideKeyboard();
            await this.scrollUntilDisplayed(this.saveAndContinueButton);
            await this.saveAndContinueButton.waitForDisplayed({ timeout: 1000 });
            await driver.pause(200);
        }
        await this.saveAndContinueButton.click();
    }

    async hideKeyboard() {
        if (await driver.isKeyboardShown()) {
            await driver.hideKeyboard();
        }
    }

    protected async swipeScreen(direction: 'up' | 'down' = 'down', swipeX?: number) {
        const { width, height } = await driver.getWindowSize();
        const x = swipeX ?? Math.floor(width / 2);
        // Swiping the finger upwards reveals content further down the page, and vice versa.
        const [startY, endY] =
            direction === 'down'
                ? [Math.floor(height * 0.7), Math.floor(height * 0.4)]
                : [Math.floor(height * 0.4), Math.floor(height * 0.7)];
        await browser.performActions([
            {
                type: 'pointer',
                id: 'page-scroll',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x, y: startY },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pointerMove', duration: 400, x, y: endY },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
        await browser.pause(300);
    }

    async scrollUntilDisplayed(
        element: ChainablePromiseElement,
        {
            maxSwipes = 5,
            swipeX,
            direction = 'down',
        }: { maxSwipes?: number; swipeX?: number; direction?: 'up' | 'down' } = {},
    ) {
        for (let attempt = 0; attempt < maxSwipes && !(await element.isDisplayed()); attempt++) {
            await this.swipeScreen(direction, swipeX);
        }
    }

    async scrollToTop() {
        await $('android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(5)');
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

    async openApp(maxAttempts = 3) {
        let lastError: unknown;

        logStep(`Opening app ${this.appName}`);
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                await driver.activateApp(this.appId);
                await driver.waitUntil(async () => (await driver.queryAppState(this.appId)) === 4, {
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

        logError(`BasePage: Failed to activate app ${this.appId} after ${maxAttempts} attempts`);
        throw lastError;
    }

    async close() {
        logStep(`Terminating app ${this.appId}`);
        await driver.terminateApp(this.appId);
    }

    // unverified — exact Android PDF viewer / download confirmation UI not yet verified via XML
    get pdfViewerOrChooser() {
        return $(
            '//android.widget.TextView[contains(@text, "PDF") or contains(@text, "Open with") or contains(@text, "Download")]',
        );
    }

    async waitForPdfOpened(timeout = 15000) {
        logStep('Waiting for catch record PDF to open in a viewer or chooser');
        await driver.waitUntil(
            async () => {
                const currentPackage = await driver.getCurrentPackage();
                if (currentPackage !== this.appId) {
                    return true;
                }
                return this.pdfViewerOrChooser.isDisplayed();
            },
            {
                timeout,
                timeoutMsg: 'Catch record PDF did not open in a PDF viewer or download chooser',
            },
        );
    }

    protected async readRecordReference(
        referenceElement: ChainablePromiseElement,
    ): Promise<string> {
        logStep('Getting record reference');
        await referenceElement.waitForDisplayed();
        const text = await referenceElement.getText();
        const prefix = 'reference ';
        const reference = text.includes(prefix) ? (text.split(prefix)[1]?.trim() ?? text) : text;
        logStep(`Record reference is ${reference}`);
        return reference;
    }
}
