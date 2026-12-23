import catchAreaPage from '../page-objects/catch-area/catchAreaPage';
import catchRecordSummaryPage from '../page-objects/submission/catchRecordSummaryPage';
import catchSubAreaPage from '../page-objects/catch-area/catchSubAreaPage';
import createNewPasswordPage from '../page-objects/auth/createNewPasswordPage';
import delayedLandingPage from '../page-objects/species/delayedLandingPage';
import delayedLandingSpeciesPage from '../page-objects/species/delayedLandingSpeciesPage';
import departurePortPage from '../page-objects/trip/departurePortPage';
import enterResetCodePage from '../page-objects/auth/enterResetCodePage';
import gearMeasurementPage from '../page-objects/gear/gearMeasurementPage';
import gearPage from '../page-objects/gear/gearPage';
import homePage from '../page-objects/app/homePage';
import lateSubmissionWarningPage from '../page-objects/submission/lateSubmissionWarningPage';
import notificationsPage from '../page-objects/app/notificationsPage';
import passwordResetSuccessPage from '../page-objects/auth/passwordResetSuccessPage';
import resetPasswordPage from '../page-objects/auth/resetPasswordPage';
import returnPortPage from '../page-objects/trip/returnPortPage';
import selectVesselPage from '../page-objects/trip/selectVesselPage';
import selectedGearsPage from '../page-objects/gear/selectedGearsPage';
import selectedSpeciesPage from '../page-objects/species/selectedSpeciesPage';
import settingsPage from '../page-objects/app/settingsPage';
import signInPage from '../page-objects/auth/signInPage';
import speciesPage from '../page-objects/species/speciesPage';
import submissionFailedPage from '../page-objects/submission/submissionFailedPage';
import submissionSuccessPage from '../page-objects/submission/submissionSuccessPage';
import submittedCatchRecordPage from '../page-objects/submission/submittedCatchRecordPage';
import tripEndDatePage from '../page-objects/trip/tripEndDatePage';
import tripStartDatePage from '../page-objects/trip/tripStartDatePage';
import tripTodayPage from '../page-objects/trip/tripTodayPage';

type Element = ReturnType<typeof $>;

const pages = {
    'sign in': () => signInPage.heading,
    'reset your password': () => resetPasswordPage.heading,
    'enter your reset code': () => enterResetCodePage.heading,
    'create a new password': () => createNewPasswordPage.heading,
    'password reset confirmation': () => passwordResetSuccessPage.heading,
    home: () => homePage.heading,
    settings: () => settingsPage.heading,
    notifications: () => notificationsPage.heading,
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
