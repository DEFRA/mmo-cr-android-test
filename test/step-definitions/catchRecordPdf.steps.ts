import { Then, When } from '@wdio/cucumber-framework';
import PdfContentValidator from '../helpers/pdfContentValidator';
import PdfDownloadHelper from '../helpers/pdfDownloadHelper';
import homePage from '../page-objects/app/homePage';
import { basePage } from '../page-objects/base/basePage';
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
            await expect(page.downloadPdfButton).not.toBeExisting();
            return;
        }
        await page.scrollUntilDisplayed(page.downloadPdfButton);
        await expect(page.downloadPdfButton).toBeDisplayed();
    },
);

Then('the catch record PDF is downloaded and saved', async function (this: CatchRecordWorld) {
    await basePage.confirmSystemSaveIfDisplayed();
    await basePage.waitForPdfSaved();
    const downloadedPdf = await PdfDownloadHelper.waitForDownloadedPdf(
        this.pdfFilesBeforeDownload ?? new Set(),
        this.expectedPdfReference,
        30000,
    );
    if (this.expectedPdfReference) {
        expect(downloadedPdf.name).toContain(this.expectedPdfReference);
    }
    await PdfContentValidator.validateBasicStructure(
        downloadedPdf.content,
        this.expectedPdfReference,
    );
    this.downloadedPdf = downloadedPdf;
});

Then(
    'the downloaded PDF contains the expected catch record details',
    async function (this: CatchRecordWorld) {
        if (!this.downloadedPdf) {
            throw new Error('No downloaded PDF was stored for validation');
        }
        if (!this.expectedPdfData) {
            throw new Error('No expected catch record details were recorded for PDF validation');
        }
        await PdfContentValidator.validateCatchRecordPdf(this.downloadedPdf.content, {
            ...this.expectedPdfData,
            reference: this.expectedPdfReference,
        });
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
        await browser.waitUntil(
            async () =>
                (await submittedCatchRecordPage.offlineDownloadNotice.isDisplayed()) ||
                (await submittedCatchRecordPage.offlineBannerLabel.isDisplayed()),
            {
                timeoutMsg:
                    'Expected an offline notice or offline banner after selecting Download PDF offline',
            },
        );
    },
);
