import { logStep } from '../common/logger';
import type { CatchRecordData } from '../data/catchRecordSync.data';
import catchAreaPage from '../page-objects/catch-area/catchAreaPage';
import catchRecordSummaryPage from '../page-objects/submission/catchRecordSummaryPage';
import catchSubAreaPage from '../page-objects/catch-area/catchSubAreaPage';
import delayedLandingPage from '../page-objects/species/delayedLandingPage';
import delayedLandingSpeciesPage from '../page-objects/species/delayedLandingSpeciesPage';
import departurePortPage from '../page-objects/trip/departurePortPage';
import gearMeasurementPage from '../page-objects/gear/gearMeasurementPage';
import gearPage from '../page-objects/gear/gearPage';
import homePage from '../page-objects/app/homePage';
import returnPortPage from '../page-objects/trip/returnPortPage';
import selectVesselPage from '../page-objects/trip/selectVesselPage';
import selectedGearsPage from '../page-objects/gear/selectedGearsPage';
import selectedSpeciesPage from '../page-objects/species/selectedSpeciesPage';
import speciesPage from '../page-objects/species/speciesPage';
import tripEndDatePage from '../page-objects/trip/tripEndDatePage';
import tripStartDatePage from '../page-objects/trip/tripStartDatePage';
import tripTodayPage from '../page-objects/trip/tripTodayPage';

export type DateData = { day: string; month: string; year: string };

export class AndroidFlowNavigator {
    async startCatchRecord() {
        logStep('Starting catch record journey');
        await homePage.clickCreateRecordButton();
    }

    async selectVessel(vesselName: string) {
        logStep(`Selecting vessel: ${vesselName}`);
        await selectVesselPage.heading.waitForDisplayed();
        await selectVesselPage.selectVessel(vesselName);
    }

    async selectTripDates(tripToday: boolean, startDate?: DateData, endDate?: DateData) {
        logStep(`Selecting trip dates (tripToday: ${tripToday})`);
        await tripTodayPage.heading.waitForDisplayed();

        if (tripToday) {
            await tripTodayPage.selectYes();
        } else {
            if (!startDate || !endDate) {
                throw new Error('Must provide startDate and endDate when tripToday is false');
            }
            await tripTodayPage.selectNo();
            await tripStartDatePage.enterDateAndContinue(
                startDate.day,
                startDate.month,
                startDate.year,
            );
            await tripEndDatePage.enterDateAndContinue(endDate.day, endDate.month, endDate.year);
        }
    }

    async selectPorts(departurePort: string, returnPort: string) {
        logStep(`Selecting ports - Departure: ${departurePort}, Return: ${returnPort}`);

        await departurePortPage.heading.waitForDisplayed();
        await departurePortPage.clickAddPort();
        await departurePortPage.searchSelectAndContinue(departurePort, departurePort);

        await returnPortPage.heading.waitForDisplayed();
        await returnPortPage.clickAddPort();
        await returnPortPage.searchSelectAndContinue(returnPort, returnPort);
    }

    async selectAreas(catchArea?: string) {
        logStep(`Selecting catch area${catchArea ? `: ${catchArea}` : ' (tap on map)'}`);
        await catchAreaPage.heading.waitForDisplayed();

        if (!catchArea) {
            await catchAreaPage.selectLocationAndContinue();
            return;
        }
        await catchAreaPage.clickOther();
        if (catchArea === 'Other') {
            await this.selectFirstSubArea();
        } else {
            await catchSubAreaPage.selectSubAreaByCodeAndContinue(catchArea);
        }
    }

    async selectFirstSubArea() {
        logStep('Selecting first available sub area');
        await catchSubAreaPage.scrollToTop();
        await catchSubAreaPage.heading.waitForDisplayed();
        await catchSubAreaPage.selectFirstSubAreaAndContinue();
    }

    async selectGear(gearName: string, meshSize: string | number, shots: string | number) {
        logStep(`Selecting gear: ${gearName} (mesh: ${meshSize}mm, shots: ${shots})`);
        await gearPage.heading.waitForDisplayed();
        await gearPage.searchSelectAndContinue(gearName, gearName);

        await gearMeasurementPage.heading.waitForDisplayed();
        await gearMeasurementPage.enterMeasurementsAndContinue(meshSize, shots);

        await selectedGearsPage.heading.waitForDisplayed();
        await selectedGearsPage.selectGearCheckbox(gearName);
        await selectedGearsPage.enterShots(shots);
        await selectedGearsPage.saveAndContinue();
    }

    async selectSpecies(
        speciesName: string,
        retainedWeight: string | number,
        belowMinWeight: string | number,
        discardedWeight: string | number,
        fallbackNames: string[] = [],
    ): Promise<string> {
        logStep(
            `Selecting species: ${speciesName} (weights: ${retainedWeight} / ${belowMinWeight} / ${discardedWeight})`,
        );
        await speciesPage.heading.waitForDisplayed();
        const selectedSpecies = await speciesPage.searchSelectAndContinueWithFallback(
            speciesName,
            fallbackNames,
        );

        await selectedSpeciesPage.waitForLoaded();
        await selectedSpeciesPage.selectSpeciesCheckbox(selectedSpecies);
        await selectedSpeciesPage.enterRetainedWeight(retainedWeight);

        await selectedSpeciesPage.clickAddBelowMinWeight();
        await selectedSpeciesPage.enterBelowMinWeight(belowMinWeight);

        await selectedSpeciesPage.clickAddDiscardedWeight();
        await selectedSpeciesPage.enterDiscardedWeight(discardedWeight);

        await selectedSpeciesPage.saveAndContinue();
        return selectedSpecies;
    }

    async selectDelayedLanding(isDelayed: boolean, speciesName?: string) {
        logStep(`Selecting delayed landing: ${isDelayed}`);
        await delayedLandingPage.heading.waitForDisplayed();
        if (isDelayed) {
            await delayedLandingPage.selectYesAndContinue();
            await delayedLandingSpeciesPage.selectSpeciesAndContinue(speciesName);
        } else {
            await delayedLandingPage.selectNoAndContinue();
        }
    }

    async reachDeparturePort({ vessel, tripToday }: CatchRecordData) {
        await this.startCatchRecord();
        await this.selectVessel(vessel);
        await this.selectTripDates(tripToday);
    }

    async reachGear(data: CatchRecordData) {
        await this.reachDeparturePort(data);
        await this.selectPorts(data.ports.departure, data.ports.return);
        await gearPage.heading.waitForDisplayed();
    }

    async reachCatchArea(data: CatchRecordData) {
        await this.reachGear(data);
        await this.selectGear(data.gear.name, data.gear.meshSize, data.gear.shots);
        await catchAreaPage.heading.waitForDisplayed();
    }

    async reachSpecies(data: CatchRecordData) {
        await this.reachCatchArea(data);
        await this.selectAreas(data.catchArea);
        await speciesPage.heading.waitForDisplayed();
    }

    private async selectConfiguredSpecies(data: CatchRecordData): Promise<string> {
        return this.selectSpecies(
            data.species.name,
            data.species.retainedWeight,
            data.species.belowMinimumWeight,
            data.species.discardedWeight,
            data.species.fallbackNames,
        );
    }

    private async reachDelayedLandingWithSpecies(data: CatchRecordData): Promise<string> {
        await this.reachSpecies(data);
        const selectedSpecies = await this.selectConfiguredSpecies(data);
        await delayedLandingPage.heading.waitForDisplayed();
        return selectedSpecies;
    }

    async reachDelayedLanding(data: CatchRecordData): Promise<void> {
        await this.reachDelayedLandingWithSpecies(data);
    }

    async reachCatchRecordSummary(data: CatchRecordData) {
        logStep('Completing journey to catch record summary screen');
        const selectedSpecies = await this.reachDelayedLandingWithSpecies(data);
        await this.selectDelayedLanding(data.delayedLanding, selectedSpecies);
        await catchRecordSummaryPage.heading.waitForDisplayed();
    }

    async submitCatchRecord(data: CatchRecordData) {
        logStep('Completing and submitting a catch record');
        await this.reachCatchRecordSummary(data);
        await catchRecordSummaryPage.acceptAndSubmit();
    }

    async createDraftCatchRecord(vessel: string) {
        logStep('Creating a draft catch record');
        await this.startCatchRecord();
        await this.selectVessel(vessel);
        await homePage.goBack(2);
        await homePage.heading.waitForDisplayed();
    }
}

export default new AndroidFlowNavigator();
