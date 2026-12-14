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
        return this.clickableWithText('Save and continue');
    }

    // Escapes values for XPath 1.0 string literals containing single or double quotes.
    protected xpathLiteral(value: string): string {
        if (!value.includes('"')) {
            return `"${value}"`;
        }
        if (!value.includes("'")) {
            return `'${value}'`;
        }
        const parts = value.split('"').map((part) => `"${part}"`);
        return `concat(${parts.join(", '\"', ")})`;
    }

    protected headingWithText(text: string) {
        return $(`//android.widget.TextView[@text=${this.xpathLiteral(text)} and @heading="true"]`);
    }

    protected clickableWithText(text: string) {
        return $(
            `//android.view.View[@clickable="true"][.//android.widget.TextView[@text=${this.xpathLiteral(text)}]]`,
        );
    }

    protected checkableWithText(text: string) {
        return $(
            `//android.view.View[@checkable="true"][.//android.widget.TextView[@text=${this.xpathLiteral(text)}]]`,
        );
    }

    protected buttonWithText(text: string) {
        return $(`//android.widget.Button[@text=${this.xpathLiteral(text)}]`);
    }

    textContainingAnyOf(texts: string[]) {
        if (texts.length === 0) {
            throw new Error('textContainingAnyOf requires at least one text');
        }
        const conditions = texts
            .map((text) => `contains(@text, ${this.xpathLiteral(text)})`)
            .join(' or ');
        return $(`//android.widget.TextView[${conditions}]`);
    }

    async scrollToTextContainingAnyOf(texts: string[]) {
        if (texts.length === 0 || (await this.textContainingAnyOf(texts).isDisplayed())) {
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
            if (!(await this.scrollUntilDisplayed(element))) {
                await element.waitForDisplayed();
            }
        } else {
            await element.waitForDisplayed();
        }
        await element.click();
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

    get downloadPdfButton() {
        return this.clickableWithText('Download PDF');
    }

    get pdfSavedMessage() {
        return $('//android.widget.TextView[@text="PDF saved"]');
    }

    get referenceText() {
        return $('//android.widget.TextView[contains(@text, "Your catch record reference")]');
    }

    get systemSaveButton() {
        return $(
            '//android.widget.Button[@text="SAVE" or @text="Save" or @resource-id="android:id/button1"]',
        );
    }

    async clickDownloadPdf() {
        logStep('Clicking Download PDF');
        await this.tap(this.downloadPdfButton, true);
    }

    async confirmSystemSaveIfDisplayed(timeout = 20000): Promise<boolean> {
        const outcome = await driver
            .waitUntil(
                async () => {
                    if (await this.systemSaveButton.isDisplayed()) {
                        return 'save';
                    }
                    if (await this.pdfSavedMessage.isDisplayed()) {
                        return 'saved';
                    }
                    return false;
                },
                {
                    timeout,
                    interval: 300,
                    timeoutMsg: 'Neither system save dialog nor "PDF saved" message appeared',
                },
            )
            .catch(() => null);

        if (outcome === 'save') {
            logStep('Confirming Save in Android Downloads picker');
            await this.systemSaveButton.click();
            return true;
        }
        return false;
    }

    async waitForPdfSaved(timeout = 20000) {
        logStep('Waiting for "PDF saved" confirmation in app');
        const deadline = Date.now() + timeout;
        const visible = await this.pdfSavedMessage
            .waitForDisplayed({ timeout: Math.min(timeout, 5000) })
            .then(() => true)
            .catch(() => false);
        if (!visible) {
            await this.scrollUntilDisplayed(this.pdfSavedMessage, { maxSwipes: 2 });
            await this.pdfSavedMessage.waitForDisplayed({
                timeout: Math.max(1000, deadline - Date.now()),
                timeoutMsg: '"PDF saved" confirmation message was not displayed',
            });
        }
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
