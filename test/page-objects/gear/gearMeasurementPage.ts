import { BasePage } from '../base/basePage';
import { logStep } from '../../common/logger';

export class GearMeasurementPage extends BasePage {
    get heading() {
        return $(
            '//android.widget.TextView[contains(@text, "Enter the measurements for") and @heading="true"]',
        );
    }

    get meshSizeField() {
        return $('//android.widget.EditText[.//android.view.View[@content-desc="Mesh size (mm)"]]');
    }

    get shotsField() {
        return $(
            '//android.widget.EditText[.//android.view.View[contains(@content-desc, "shot on the trip") or contains(@content-desc, "shot on trip")]]',
        );
    }

    get allFields() {
        return $$('//android.widget.EditText');
    }

    get firstField() {
        return $('//android.widget.EditText');
    }

    async enterMeshSize(size: string | number) {
        logStep(`Entering mesh size ${size}`);
        await this.scrollUntilDisplayed(this.meshSizeField);
        await this.setFieldValue(() => this.meshSizeField, size.toString());
    }

    async enterShots(shots: string | number) {
        logStep(`Entering shots ${shots}`);
        await this.scrollUntilDisplayed(this.shotsField);
        await this.setFieldValue(() => this.shotsField, shots.toString());
    }

    private async fillDisplayedEmptyFields(fallbackValue: string) {
        const count = await this.allFields.length;
        for (let i = 0; i < count; i++) {
            const getField = () => $(`(//android.widget.EditText)[${i + 1}]`);
            const field = getField();
            if ((await field.isDisplayed()) && (await field.getText()) === '') {
                await this.setFieldValue(getField, fallbackValue);
            }
        }
    }

    async enterMeasurementsAndContinue(meshSize: string | number, shots?: string | number) {
        logStep(`Entering gear measurements and continuing: mesh=${meshSize}, shots=${shots}`);
        await this.firstField.waitForDisplayed();
        if (await this.meshSizeField.isExisting()) {
            await this.enterMeshSize(meshSize);
        }
        const hasShots = shots !== undefined && (await this.shotsField.isExisting());
        const shotsDisplayed = hasShots && (await this.shotsField.isDisplayed());
        if (shotsDisplayed) {
            await this.enterShots(shots);
        }
        await this.fillDisplayedEmptyFields(meshSize.toString());
        if (hasShots && !shotsDisplayed) {
            await this.enterShots(shots);
        }
        await this.saveAndContinue();
    }
}

export default new GearMeasurementPage();
