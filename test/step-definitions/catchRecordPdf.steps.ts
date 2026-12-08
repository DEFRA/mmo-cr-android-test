import { Then, When } from '@wdio/cucumber-framework';
import PdfDownloadHelper from '../helpers/pdfDownloadHelper';
import homePage from '../page-objects/app/homePage';
import submissionSuccessPage from '../page-objects/submission/submissionSuccessPage';
import submittedCatchRecordPage from '../page-objects/submission/submittedCatchRecordPage';
import type { CatchRecordWorld } from '../support/world';

type PdfScreen = 'submission confirmation' | 'submitted catch record';

function pdfPage(screen: PdfScreen = 'submission confirmation') {
    return screen === 'submission confirmation' ? submissionSuccessPage : submittedCatchRecordPage;
}

When('I open a submitted catch record', async () => {
    await homePage.openSubmittedRecord();
});

When(
    /^I select Download PDF on the (submission confirmation|submitted catch record) screen$/,
    async function (this: CatchRecordWorld, screen: PdfScreen) {
        const page = pdfPage(screen);
        this.pdfFilesBeforeDownload = await PdfDownloadHelper.listPdfFiles();
        if (!this.expectedPdfReference && screen === 'submission confirmation') {
            await page.scrollUntilDisplayed(page.referenceText, { direction: 'up' });
            this.expectedPdfReference = await page.getRecordReference();
        }
        await page.clickDownloadPdf();
    },
);

Then(
    /^the Download PDF option is (not )?displayed(?: on the (submission confirmation|submitted catch record) screen)?$/,
    async (negated: string | undefined, screen: PdfScreen | undefined) => {
        const page = pdfPage(screen);
        if (negated) {
            await expect(page.downloadPdfButton).not.toBeDisplayed();
            return;
        }
        await page.scrollUntilDisplayed(page.downloadPdfButton);
        await expect(page.downloadPdfButton).toBeDisplayed();
    },
);

Then(
    'the catch record PDF is downloaded and opened in a PDF viewer',
    async function (this: CatchRecordWorld) {
        await submissionSuccessPage.waitForPdfOpened();
        await submissionSuccessPage.confirmSystemSaveIfDisplayed();
        const downloadedPdf = await PdfDownloadHelper.waitForDownloadedPdf(
            this.pdfFilesBeforeDownload ?? new Set(),
            this.expectedPdfReference,
            30000,
        );
        if (this.expectedPdfReference) {
            expect(downloadedPdf.name).toContain(this.expectedPdfReference);
        }
        // Allow Android's download/viewer UI to finish writing and settling before After() closes the app.
        await browser.pause(2000);
    },
);

Then(
    'the Download PDF option is unavailable or an offline connectivity message is displayed',
    async () => {
        // unverified — AC8 was truncated after "If the device is o"; verify exact offline UX once XML/spec is confirmed.
        const isButtonDisplayed = await submittedCatchRecordPage.downloadPdfButton.isDisplayed();
        const isButtonEnabled = isButtonDisplayed
            ? await submittedCatchRecordPage.downloadPdfButton.isEnabled()
            : false;

        if (!isButtonDisplayed || !isButtonEnabled) {
            return;
        }

        await submittedCatchRecordPage.clickDownloadPdf();
        const hasOfflineNotice =
            (await submittedCatchRecordPage.offlineDownloadNotice.isDisplayed()) ||
            (await submittedCatchRecordPage.offlineBannerLabel.isDisplayed());
        expect(hasOfflineNotice).toBe(true);
    },
);
