import { extractTextItems, type StructuredTextItem } from 'unpdf';
import { formatDisplayDate } from '../common/dateHelper';
import { logInfo, logStep } from '../common/logger';
import type { CatchRecordData } from '../data/catchRecordSync.data';

export interface ExpectedPdfCatchEntry {
    area?: string;
    gearName: string;
    meshSize: number | string;
    shots: number | string;
    speciesName: string;
    weightAboveMin: string;
    weightBelowMin?: string;
}

export interface ExpectedCatchRecordPdfData {
    reference?: string;
    vessel: string;
    departurePort: string;
    returnPort: string;
    departureDate: string;
    returnDate: string;
    catchEntries: ExpectedPdfCatchEntry[];
}

export interface ParsedPdfContent {
    totalPages: number;
    rawText: string;
    lines: string[];
}

const LINE_Y_TOLERANCE = 3;
const PDF_TITLE = 'Under 10m: Record of your catch';
const REQUIRED_SECTIONS = [
    'General Details',
    'Trip Details',
    'Catch Details',
    'Submission Details',
] as const;

const CATCH_HEADER_PATTERNS = [
    /\bArea\b/i,
    /\bGear\b/i,
    /\bSpecies\b/i,
    /Weight above minimum[\s\S]*size/i,
    /Weight below minimum[\s\S]*size/i,
    /Retained[\s\S]*weight/i,
] as const;

function normalizeWhitespace(value: string): string {
    return value.replace(/\s+/g, ' ').trim();
}

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function groupPageItemsIntoLines(items: StructuredTextItem[]): string[] {
    const visibleItems = items.filter((item) => item.str.trim().length > 0);
    // Sort top-to-bottom (y descending in PDF coordinates), then left-to-right (x ascending).
    const sorted = [...visibleItems].sort((a, b) => {
        if (Math.abs(a.y - b.y) > LINE_Y_TOLERANCE) {
            return b.y - a.y;
        }
        return a.x - b.x;
    });

    const rows: { y: number; items: StructuredTextItem[] }[] = [];
    for (const item of sorted) {
        const currentRow = rows[rows.length - 1];
        if (!currentRow || Math.abs(currentRow.y - item.y) > LINE_Y_TOLERANCE) {
            rows.push({ y: item.y, items: [item] });
        } else {
            currentRow.items.push(item);
        }
    }

    return rows
        .map((row) => {
            row.items.sort((a, b) => a.x - b.x);
            return normalizeWhitespace(row.items.map((item) => item.str).join(' '));
        })
        .filter((line) => line.length > 0);
}

function extractSectionText(rawText: string, startHeading: string, endHeading?: string): string {
    const startIndex = rawText.indexOf(startHeading);
    if (startIndex === -1) {
        throw new Error(`PDF is missing required section heading "${startHeading}"`);
    }
    const contentStart = startIndex + startHeading.length;
    if (!endHeading) {
        return rawText.slice(contentStart);
    }
    const endIndex = rawText.indexOf(endHeading, contentStart);
    if (endIndex === -1) {
        return rawText.slice(contentStart);
    }
    return rawText.slice(contentStart, endIndex);
}

function assertContains(haystack: string, needle: string, context: string): void {
    if (!haystack.toLowerCase().includes(needle.toLowerCase())) {
        throw new Error(`Expected ${context} to contain "${needle}", but got:\n${haystack}`);
    }
}

function assertMatches(haystack: string, pattern: RegExp, description: string): void {
    if (!pattern.test(haystack)) {
        throw new Error(`Expected ${description} (${pattern}), but got:\n${haystack}`);
    }
}

function assertLabelHasValue(sectionText: string, label: string, nextLabels: string[]): string {
    const stopLookahead = nextLabels.map(escapeRegex).join('|');
    const pattern = new RegExp(
        `${escapeRegex(label)}\\s*(.+?)(?=\\s*(?:${stopLookahead})|$)`,
        'is',
    );
    const match = sectionText.match(pattern);
    const value = normalizeWhitespace(match?.[1] ?? '');
    if (!value) {
        throw new Error(
            `Expected non-empty value for "${label}" in PDF section, but got:\n${sectionText}`,
        );
    }
    return value;
}

function validateCatchEntry(catchSection: string, entry: ExpectedPdfCatchEntry): void {
    // Empty expectations would match any PDF, so fail if the scenario never recorded them.
    const required = ['gearName', 'meshSize', 'shots', 'speciesName', 'weightAboveMin'] as const;
    const missing = required.filter((field) => String(entry[field]).trim() === '');
    if (missing.length > 0) {
        throw new Error(
            `Expected PDF catch entry is missing ${missing.join(', ')}; record them earlier in the scenario`,
        );
    }
    if (entry.area) {
        assertContains(catchSection, entry.area, 'Catch Details');
    }
    assertContains(catchSection, entry.gearName, 'Catch Details');
    assertMatches(
        catchSection,
        new RegExp(`Mesh size:\\s*${escapeRegex(String(entry.meshSize))}\\s*mm`, 'i'),
        `gear mesh size ${entry.meshSize}mm in Catch Details`,
    );
    assertMatches(
        catchSection,
        new RegExp(`Shot:\\s*x?${escapeRegex(String(entry.shots))}(?!\\d)`, 'i'),
        `gear shots ${entry.shots} in Catch Details`,
    );
    assertContains(catchSection, entry.speciesName, 'Catch Details');

    const speciesPattern = new RegExp(
        `${escapeRegex(entry.speciesName)}(?:\\b|(?=\\s|$))([\\s\\S]{0,120})`,
        'i',
    );
    const speciesWindow = catchSection.match(speciesPattern)?.[1] ?? catchSection;
    assertMatches(
        speciesWindow,
        new RegExp(`\\b${escapeRegex(entry.weightAboveMin)}\\b`),
        `weight above minimum size "${entry.weightAboveMin}" for ${entry.speciesName}`,
    );

    if (entry.weightBelowMin !== undefined) {
        assertMatches(
            speciesWindow,
            new RegExp(`\\b${escapeRegex(entry.weightBelowMin)}\\b`),
            `weight below minimum size "${entry.weightBelowMin}" for ${entry.speciesName}`,
        );
    } else {
        assertMatches(
            speciesWindow,
            /(?:\b0\b|Not provided)/i,
            `default weight below minimum size (0 or Not provided) for ${entry.speciesName}`,
        );
    }
}

export class PdfContentValidator {
    /** Extracts text lines from a downloaded PDF buffer using coordinate-sorted text items. */
    static async parse(content: Buffer): Promise<ParsedPdfContent> {
        const { totalPages, items } = await extractTextItems(new Uint8Array(content));
        if (totalPages < 1) {
            throw new Error(`Expected downloaded PDF to have at least 1 page, got ${totalPages}`);
        }
        const lines = items.flatMap((pageItems) => groupPageItemsIntoLines(pageItems));
        const rawText = normalizeWhitespace(lines.join(' '));
        if (!rawText) {
            throw new Error('Downloaded PDF contained no extractable text');
        }
        return { totalPages, rawText, lines };
    }

    /** Verifies the PDF parses cleanly and contains the expected document title and reference. */
    static async validateBasicStructure(
        content: Buffer,
        expectedReference?: string,
    ): Promise<ParsedPdfContent> {
        logStep('Parsing downloaded PDF and validating basic structure');
        const parsed = await this.parse(content);
        assertContains(parsed.rawText, PDF_TITLE, 'PDF document');
        for (const section of REQUIRED_SECTIONS) {
            assertContains(parsed.rawText, section, 'PDF document');
        }
        if (expectedReference) {
            assertContains(parsed.rawText, expectedReference, 'PDF Trip Reference');
        }
        logInfo(`Parsed PDF (${parsed.totalPages} page(s), ${parsed.lines.length} line(s))`);
        return parsed;
    }

    /** Validates all sections, table headers, and submitted trip/catch fields in the PDF. */
    static async validateCatchRecordPdf(
        content: Buffer,
        expected: ExpectedCatchRecordPdfData,
    ): Promise<ParsedPdfContent> {
        logStep('Validating downloaded PDF layout and catch record details');
        const parsed = await this.validateBasicStructure(content, expected.reference);

        const generalSection = extractSectionText(
            parsed.rawText,
            'General Details',
            'Trip Details',
        );
        const tripSection = extractSectionText(parsed.rawText, 'Trip Details', 'Catch Details');
        const catchSection = extractSectionText(
            parsed.rawText,
            'Catch Details',
            'Submission Details',
        );
        const submissionSection = extractSectionText(
            parsed.rawText,
            'Submission Details',
            'Amendment Details',
        );

        const generalLabels = [
            'Trip Reference:',
            'Record Status:',
            'PLN:',
            'Vessel Name:',
            'RSS Number:',
            'Vessel Category:',
        ];
        for (const label of generalLabels) {
            assertLabelHasValue(generalSection, label, generalLabels);
        }
        if (expected.reference) {
            assertContains(generalSection, expected.reference, 'General Details Trip Reference');
        }
        assertContains(generalSection, expected.vessel, 'General Details Vessel Name');
        assertContains(generalSection, 'Under 10m', 'General Details Vessel Category');

        const tripFields: [string, string, string][] = [
            ['Departure Port:', expected.departurePort, 'Trip Details Departure Port'],
            ['Departure Date:', expected.departureDate, 'Trip Details Departure Date'],
            ['Return Port:', expected.returnPort, 'Trip Details Return Port'],
            ['Return Date:', expected.returnDate, 'Trip Details Return Date'],
        ];
        for (const [label, value, context] of tripFields) {
            assertContains(tripSection, label, 'Trip Details');
            assertContains(tripSection, value, context);
        }

        for (const pattern of CATCH_HEADER_PATTERNS) {
            assertMatches(catchSection, pattern, 'Catch Details table header');
        }
        for (const entry of expected.catchEntries) {
            validateCatchEntry(catchSection, entry);
        }

        // "Submission Date/Time:" can wrap across two lines in the two-column layout.
        assertMatches(
            submissionSection,
            /Submission[\s\S]*Date\/Time:/i,
            'Submission Date/Time label in Submission Details',
        );
        for (const label of [
            'Receipt Date/Time:',
            'Submission Source:',
            'Submitter Name:',
            'Submitter Address:',
        ]) {
            assertContains(submissionSection, label, 'Submission Details');
        }
        assertContains(submissionSection, 'Mobile App', 'Submission Details Submission Source');

        logInfo('Validated all PDF sections and submitted catch record fields');
        return parsed;
    }
}

export function createExpectedPdfData(
    data: CatchRecordData,
    options: { catchArea?: string; includeSpecies?: boolean } = {},
): ExpectedCatchRecordPdfData {
    const today = formatDisplayDate();
    return {
        vessel: data.vessel,
        departurePort: data.ports.departure,
        returnPort: data.ports.return,
        departureDate: today,
        returnDate: today,
        catchEntries: [
            {
                area: options.catchArea ?? data.catchArea,
                gearName: data.gear.name,
                meshSize: data.gear.meshSize,
                shots: data.gear.shots,
                speciesName: options.includeSpecies ? data.species.name : '',
                weightAboveMin: options.includeSpecies ? String(data.species.retainedWeight) : '',
                weightBelowMin: options.includeSpecies
                    ? String(data.species.belowMinimumWeight)
                    : undefined,
            },
        ],
    };
}

export function updateCurrentCatchEntry(
    expected: ExpectedCatchRecordPdfData | undefined,
    patch: Partial<ExpectedPdfCatchEntry>,
): void {
    if (!expected) {
        return;
    }
    const entry = expected.catchEntries[expected.catchEntries.length - 1];
    if (entry) {
        Object.assign(entry, patch);
    } else {
        expected.catchEntries.push({
            gearName: '',
            meshSize: '',
            shots: '',
            speciesName: '',
            weightAboveMin: '',
            ...patch,
        });
    }
}

export default PdfContentValidator;
