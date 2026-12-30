import { BasePage } from '../base/basePage';
import { logStep, logWarn } from '../../common/logger';
import { clickableWithText, headingContaining } from '../../helpers/locators';

export class CatchAreaPage extends BasePage {
    get heading() {
        return headingContaining('Where was the majority of your catch caught');
    }

    get map() {
        return $('//android.view.View[contains(@content-desc, "Map of fisheries statistical")]');
    }

    get otherButton() {
        return clickableWithText('Other');
    }

    private async getMapDescription(): Promise<string> {
        return (await this.map.getAttribute('content-desc')) ?? '';
    }

    private parseAreaCode(description: string): string | null {
        const match = description.match(/Selected area:\s*(\S+)/);
        return match?.[1] ?? null;
    }

    async isAreaSelected(): Promise<boolean> {
        logStep('Checking if an area is selected');
        return (await this.getMapDescription()).includes('Selected area:');
    }

    private async mapBounds() {
        const map = await this.map;
        const { x, y, width, height } = await driver.getElementRect(map.elementId);
        return {
            x,
            y,
            width,
            height,
            centreX: Math.floor(x + width / 2),
            centreY: Math.floor(y + height / 2),
        };
    }

    private async waitForMapToSettle(): Promise<string> {
        let previous = await this.getMapSnapshot();
        await browser.waitUntil(
            async () => {
                const current = await this.getMapSnapshot();
                const settled = current === previous;
                previous = current;
                return settled;
            },
            { timeout: 5000, interval: 300, timeoutMsg: 'Map did not stop moving.' },
        );
        return previous;
    }

    /**
     * Taps the map until an area is selected. Returns the selected area code, or null when the app
     * saved the selection and moved to the next step before the code could be read.
     */
    async selectLocation(): Promise<string | null> {
        logStep('Selecting a location on the map');
        const windowSize = await driver.getWindowSize();
        const marginX = await this.mapMarginX(windowSize);
        await this.scrollUntilDisplayed(this.map, { swipeX: marginX, windowSize });
        await this.map.waitForDisplayed();

        const { x: mapX, y: mapY, width, height } = await this.mapBounds();
        const tapPoints = [
            { fx: 0.5, fy: 0.8 },
            { fx: 0.3, fy: 0.75 },
            { fx: 0.7, fy: 0.75 },
            { fx: 0.4, fy: 0.85 },
            { fx: 0.6, fy: 0.85 },
        ];

        for (const [attempt, { fx, fy }] of tapPoints.entries()) {
            const x = mapX + Math.floor(width * fx);
            const y = mapY + Math.floor(height * fy);

            await this.tapAt(x, y, 'catch-area-map-tap');

            const result = await browser
                .waitUntil(
                    async (): Promise<{ code: string | null } | false> => {
                        // The app saves the area and moves to the next step as soon as an area is tapped.
                        if (!(await this.map.isExisting())) {
                            return { code: null };
                        }
                        try {
                            const code = this.parseAreaCode(await this.getMapDescription());
                            return code === null ? false : { code };
                        } catch {
                            return false;
                        }
                    },
                    {
                        timeout: 1500,
                        interval: 200,
                    },
                )
                .catch(() => false as const);
            if (result) {
                logStep(
                    result.code
                        ? `Selected area: ${result.code}`
                        : 'Area selected; the app moved to the next step',
                );
                return result.code;
            }
            logWarn(`CatchAreaPage: retry selectLocation (attempt ${attempt + 1})`);
        }

        throw new Error('Could not select a catch area on the map.');
    }

    private async mapMarginX(windowSize?: { width: number; height: number }): Promise<number> {
        try {
            const { x: mapX } = await this.map.getLocation();
            return Math.max(1, Math.floor(mapX / 2));
        } catch {
            const { width } = windowSize ?? (await driver.getWindowSize());
            return Math.max(1, Math.floor(width * 0.05));
        }
    }

    private async ensureClearOfBottomBar(
        target: ChainablePromiseElement,
        marginX: number,
        windowSize: { width: number; height: number },
    ) {
        await target.waitForDisplayed({ timeout: 5000 });
        for (let attempt = 0; attempt < 2; attempt++) {
            const element = await target;
            if (!element.elementId) {
                break;
            }
            const { y, height: elementHeight } = await driver.getElementRect(element.elementId);
            if (y + elementHeight <= windowSize.height * 0.85) {
                return;
            }
            await this.swipeScreen('down', marginX, windowSize);
        }
    }

    async clickOther() {
        logStep('Clicking Other');
        const windowSize = await driver.getWindowSize();
        const marginX = await this.mapMarginX(windowSize);
        await this.scrollUntilDisplayed(this.otherButton, { swipeX: marginX, windowSize });
        await this.ensureClearOfBottomBar(this.otherButton, marginX, windowSize);
        await this.tap(this.otherButton);
    }

    override async saveAndContinue() {
        const windowSize = await driver.getWindowSize();
        const marginX = await this.mapMarginX(windowSize);
        await this.scrollUntilDisplayed(this.saveAndContinueButton, {
            swipeX: marginX,
            windowSize,
        });
        await this.ensureClearOfBottomBar(this.saveAndContinueButton, marginX, windowSize);
        await super.saveAndContinue();
    }

    async selectLocationAndContinue(): Promise<string | null> {
        logStep('Selecting a location and continuing');
        const areaCode = await this.selectLocation();
        // The selection can show on the map briefly before the app moves on by itself.
        const movedOn =
            areaCode === null ||
            (await this.map.waitForExist({ reverse: true, timeout: 2000 }).catch(() => false));
        if (!movedOn) {
            await this.saveAndContinue();
        }
        return areaCode;
    }

    async getMapSnapshot(): Promise<string> {
        const map = await this.map;
        return browser.takeElementScreenshot(map.elementId);
    }

    async zoomMap(direction: 'in' | 'out'): Promise<string> {
        logStep(`Zooming ${direction} on the map`);
        const map = await this.map;
        await driver.execute(
            direction === 'in' ? 'mobile: pinchOpenGesture' : 'mobile: pinchCloseGesture',
            { elementId: map.elementId, percent: 0.5 },
        );
        return this.waitForMapToSettle();
    }

    async dragMap(direction: 'up' | 'down' | 'left' | 'right', repeat = 1): Promise<string> {
        logStep(`Dragging the map ${direction}`);
        const points = await this.dragPoints(direction);
        for (let i = 0; i < repeat; i++) {
            await driver.execute('mobile: dragGesture', points);
        }
        return this.waitForMapToSettle();
    }

    private async dragPoints(direction: 'up' | 'down' | 'left' | 'right') {
        const { width, height, centreX, centreY } = await this.mapBounds();
        const dx = Math.floor(width / 4);
        const dy = Math.floor(height / 4);
        const ends = {
            up: { endX: centreX, endY: centreY - dy },
            down: { endX: centreX, endY: centreY + dy },
            left: { endX: centreX - dx, endY: centreY },
            right: { endX: centreX + dx, endY: centreY },
        };
        return { startX: centreX, startY: centreY, ...ends[direction] };
    }
}

export default new CatchAreaPage();
