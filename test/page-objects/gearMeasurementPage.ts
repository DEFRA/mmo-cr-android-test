import { BasePage } from './base/basePage';
import { logStep } from '../common/logger';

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
        const fields = await this.allFields;
        for (const field of fields) {
            if ((await field.isDisplayed()) && (await field.getText()) === '') {
                await field.setValue(fallbackValue);
            }
        }
    }

    async enterMeasurementsAndContinue(meshSize: string | number, shots?: string | number) {
        logStep(`Entering gear measurements and continuing: mesh=${meshSize}, shots=${shots}`);
        if (await this.meshSizeField.isExisting()) {
            await this.enterMeshSize(meshSize);
        }
        if (shots !== undefined && (await this.shotsField.isExisting())) {
            await this.enterShots(shots);
        }
        await this.scrollToTop();
        await this.fillDisplayedEmptyFields(meshSize.toString());
        if (await this.shotsField.isExisting()) {
            await this.scrollUntilDisplayed(this.shotsField);
            if (shots !== undefined && (await this.shotsField.getText()) === '') {
                await this.enterShots(shots);
            }
        }
        await this.saveAndContinue();
    }
}

export default new GearMeasurementPage();
