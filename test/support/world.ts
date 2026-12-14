import { World, setWorldConstructor } from '@wdio/cucumber-framework';
import type { ExpectedCatchRecordPdfData } from '../helpers/pdfContentValidator';
import type { DownloadedPdf } from '../helpers/pdfDownloadHelper';

export class CatchRecordWorld extends World {
    email?: string;
    password?: string;
    deletedDraftTripId?: string;
    subAreaCoordinates?: string;
    previousSubAreaCoordinates?: string;
    selectedMapAreaCode?: string | null;
    mapSnapshot?: string;
    afterMapSnapshot?: string;
    lastResetRequestAtMs?: number;
    lastRetrievedResetCode?: string;
    dateRejectedByPicker?: boolean;
    pdfFilesBeforeDownload?: Set<string>;
    expectedPdfReference?: string;
    downloadedPdf?: DownloadedPdf;
    expectedPdfData?: ExpectedCatchRecordPdfData;
}

setWorldConstructor(CatchRecordWorld);
