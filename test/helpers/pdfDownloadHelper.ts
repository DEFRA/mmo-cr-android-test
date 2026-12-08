import { inflateRawSync } from 'node:zlib';
import { logInfo, logStep } from '../common/logger';

const ANDROID_DOWNLOADS_DIR = '/sdcard/Download';
const PDF_HEADER = '%PDF-';
const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;

export interface DownloadedPdf {
    name: string;
    content: Buffer;
}

function findEocdOffset(zip: Buffer): number {
    const minOffset = Math.max(0, zip.length - 65557);
    for (let offset = zip.length - 22; offset >= minOffset; offset -= 1) {
        if (zip.readUInt32LE(offset) === EOCD_SIGNATURE) {
            return offset;
        }
    }
    throw new Error('Invalid ZIP archive returned by pullFolder: EOCD signature not found.');
}

function extractEntryData(
    zip: Buffer,
    localOffset: number,
    method: number,
    compressedSize: number,
): Buffer {
    if (zip.readUInt32LE(localOffset) !== LOCAL_FILE_SIGNATURE) {
        throw new Error(`Invalid ZIP local file header at offset ${localOffset}.`);
    }
    const fileNameLen = zip.readUInt16LE(localOffset + 26);
    const extraLen = zip.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + fileNameLen + extraLen;
    const compressed = zip.subarray(dataStart, dataStart + compressedSize);

    if (method === 0) {
        return Buffer.from(compressed);
    }
    if (method === 8) {
        return inflateRawSync(compressed);
    }
    throw new Error(`Unsupported ZIP compression method: ${method}`);
}

function extractPdfsFromZip(
    base64Zip: string,
    shouldInclude?: (fileName: string) => boolean,
): DownloadedPdf[] {
    if (!base64Zip) {
        return [];
    }
    const zip = Buffer.from(base64Zip, 'base64');
    if (zip.length < 22) {
        return [];
    }

    const eocdOffset = findEocdOffset(zip);
    const totalEntries = zip.readUInt16LE(eocdOffset + 10);
    let offset = zip.readUInt32LE(eocdOffset + 16);
    const pdfs: DownloadedPdf[] = [];

    for (let i = 0; i < totalEntries; i += 1) {
        if (zip.readUInt32LE(offset) !== CENTRAL_DIR_SIGNATURE) {
            throw new Error(`Invalid ZIP central directory signature at offset ${offset}.`);
        }
        const method = zip.readUInt16LE(offset + 10);
        const compressedSize = zip.readUInt32LE(offset + 20);
        const fileNameLen = zip.readUInt16LE(offset + 28);
        const extraLen = zip.readUInt16LE(offset + 30);
        const commentLen = zip.readUInt16LE(offset + 32);
        const localOffset = zip.readUInt32LE(offset + 42);
        const entryName = zip.subarray(offset + 46, offset + 46 + fileNameLen).toString('utf8');

        if (entryName.toLowerCase().endsWith('.pdf')) {
            const fileName = entryName.split('/').pop() ?? entryName;
            if (!shouldInclude || shouldInclude(fileName)) {
                const content = extractEntryData(zip, localOffset, method, compressedSize);
                pdfs.push({ name: fileName, content });
            }
        }

        offset += 46 + fileNameLen + extraLen + commentLen;
    }

    return pdfs;
}

function isValidPdf(pdf: DownloadedPdf): boolean {
    return (
        pdf.content.length > PDF_HEADER.length &&
        pdf.content.subarray(0, PDF_HEADER.length).toString('ascii') === PDF_HEADER
    );
}

export class PdfDownloadHelper {
    static async listPdfFiles(): Promise<Set<string>> {
        const base64Zip = await driver.pullFolder(ANDROID_DOWNLOADS_DIR);
        const pdfs = extractPdfsFromZip(base64Zip);
        return new Set(pdfs.map((pdf) => pdf.name));
    }

    static async waitForDownloadedPdf(
        previousFiles: Set<string>,
        expectedReference?: string,
        timeout = 20000,
    ): Promise<DownloadedPdf> {
        logStep(`Verifying PDF file downloaded to ${ANDROID_DOWNLOADS_DIR}`);
        let downloadedPdf: DownloadedPdf | undefined;

        const matchesCandidate = (name: string) =>
            !previousFiles.has(name) && (!expectedReference || name.includes(expectedReference));

        await driver.waitUntil(
            async () => {
                const base64Zip = await driver.pullFolder(ANDROID_DOWNLOADS_DIR);
                const pdfs = extractPdfsFromZip(base64Zip, matchesCandidate);
                const newValidPdf = pdfs.find(isValidPdf);
                if (newValidPdf) {
                    downloadedPdf = newValidPdf;
                    return true;
                }
                return false;
            },
            {
                timeout,
                interval: 1000,
                timeoutMsg: `No valid new PDF file${expectedReference ? ` for ${expectedReference}` : ''} found in ${ANDROID_DOWNLOADS_DIR}`,
            },
        );

        if (!downloadedPdf) {
            throw new Error(`No valid PDF found in ${ANDROID_DOWNLOADS_DIR}`);
        }

        logInfo(
            `Verified downloaded PDF: ${downloadedPdf.name} (${downloadedPdf.content.length} bytes)`,
        );
        return downloadedPdf;
    }
}

export default PdfDownloadHelper;
