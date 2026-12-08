import { World, setWorldConstructor } from '@wdio/cucumber-framework';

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
}

setWorldConstructor(CatchRecordWorld);
