import catchAreaPage from '../page-objects/catchAreaPage';
import catchRecordSummaryPage from '../page-objects/catchRecordSummaryPage';
import catchSubAreaPage from '../page-objects/catchSubAreaPage';
import createNewPasswordPage from '../page-objects/createNewPasswordPage';
import delayedLandingPage from '../page-objects/delayedLandingPage';
import delayedLandingSpeciesPage from '../page-objects/delayedLandingSpeciesPage';
import departurePortPage from '../page-objects/departurePortPage';
import enterResetCodePage from '../page-objects/enterResetCodePage';
import gearMeasurementPage from '../page-objects/gearMeasurementPage';
import gearPage from '../page-objects/gearPage';
import homePage from '../page-objects/homePage';
import lateSubmissionWarningPage from '../page-objects/lateSubmissionWarningPage';
import passwordResetSuccessPage from '../page-objects/passwordResetSuccessPage';
import resetPasswordPage from '../page-objects/resetPasswordPage';
import returnPortPage from '../page-objects/returnPortPage';
import selectVesselPage from '../page-objects/selectVesselPage';
import selectedGearsPage from '../page-objects/selectedGearsPage';
import selectedSpeciesPage from '../page-objects/selectedSpeciesPage';
import settingsPage from '../page-objects/settingsPage';
import signInPage from '../page-objects/signInPage';
import speciesPage from '../page-objects/speciesPage';
import submissionFailedPage from '../page-objects/submissionFailedPage';
import submissionSuccessPage from '../page-objects/submissionSuccessPage';
import submittedCatchRecordPage from '../page-objects/submittedCatchRecordPage';
import tripEndDatePage from '../page-objects/tripEndDatePage';
import tripStartDatePage from '../page-objects/tripStartDatePage';
import tripTodayPage from '../page-objects/tripTodayPage';

type Element = ReturnType<typeof $>;

const pages = {
    'sign in': () => signInPage.heading,
    'reset your password': () => resetPasswordPage.heading,
    'enter your reset code': () => enterResetCodePage.heading,
    'create a new password': () => createNewPasswordPage.heading,
    'password reset confirmation': () => passwordResetSuccessPage.heading,
    home: () => homePage.heading,
    settings: () => settingsPage.heading,
    'select vessel': () => selectVesselPage.heading,
    'trip today': () => tripTodayPage.heading,
    'trip start date': () => tripStartDatePage.heading,
    'trip end date': () => tripEndDatePage.heading,
    'departure port': () => departurePortPage.heading,
    'return port': () => returnPortPage.heading,
    gear: () => gearPage.heading,
    'gear measurement': () => gearMeasurementPage.heading,
    'selected gears': () => selectedGearsPage.heading,
    'catch area': () => catchAreaPage.heading,
    'catch sub area': () => catchSubAreaPage.heading,
    species: () => speciesPage.heading,
    'selected species': () => selectedSpeciesPage.heading,
    'delayed landing': () => delayedLandingPage.heading,
    'delayed landing species': () => delayedLandingSpeciesPage.heading,
    'catch record summary': () => catchRecordSummaryPage.heading,
    'submission failed': () => submissionFailedPage.heading,
    'submission success': () => submissionSuccessPage.heading,
    'submitted catch record': () => submittedCatchRecordPage.heading,
    'late submission warning': () => lateSubmissionWarningPage.heading,
} satisfies Record<string, () => Element>;

export type PageName = keyof typeof pages;

export const pageNames = Object.keys(pages) as PageName[];

export function pageHeading(name: PageName): Element {
    return pages[name]();
}
