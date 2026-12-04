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

    async enterMeshSize(size: string | number) {
        logStep(`Entering mesh size ${size}`);
        await this.setFieldValue(() => this.meshSizeField, size.toString());
    }

    async enterShots(shots: string | number) {
        logStep(`Entering shots ${shots}`);
        await this.setFieldValue(() => this.shotsField, shots.toString());
    }

    async enterMeasurementsAndContinue(meshSize: string | number, shots?: string | number) {
        logStep(`Entering gear measurements and continuing: mesh=${meshSize}, shots=${shots}`);
        await this.enterMeshSize(meshSize);
        if (shots !== undefined && (await this.shotsField.isDisplayed())) {
            await this.enterShots(shots);
        }
        await this.saveAndContinue();
    }
}

export default new GearMeasurementPage();
