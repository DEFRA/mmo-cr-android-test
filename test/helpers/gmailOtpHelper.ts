import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import tls from 'node:tls';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';
import { logInfo, logStep } from '../common/logger';

const execFileAsync = promisify(execFile);

const VERIFICATION_SENDER = 'account-security-noreply@accountprotection.microsoft.com';

function errorMessage(err: unknown): string {
    return err instanceof Error ? err.message : String(err);
}

function extractVerificationCode(body: string): string | null {
    const labeled = body.match(/Account verification code:\s*([0-9]{6,10})/i);
    if (labeled?.[1]) {
        return labeled[1];
    }
    const fallback = body.match(/\b([0-9]{8})\b/);
    return fallback?.[1] ?? null;
}

async function runGmailCli(args: string[]): Promise<string> {
    try {
        const { stdout } = await execFileAsync('gmail', args, { timeout: 15000 });
        return stdout;
    } catch (err) {
        const isNotFound = errorCode(err) === 'ENOENT';
        const fallbackBin = join(homedir(), '.gemini', 'antigravity', 'bin', 'gmail');
        if (isNotFound && existsSync(fallbackBin)) {
            const { stdout } = await execFileAsync(fallbackBin, args, { timeout: 15000 });
            return stdout;
        }
        throw err;
    }
}

function isMessageOlderThanRequest(rawEmail: string, sinceMs?: number): boolean {
    if (sinceMs === undefined) {
        return false;
    }
    const dateMatch = rawEmail.match(/^Date:\s*(.+)$/im);
    const msgTime = dateMatch?.[1] ? Date.parse(dateMatch[1].trim()) : Number.NaN;
    return !Number.isNaN(msgTime) && msgTime < sinceMs - 15000;
}

async function fetchCodeFromGmailCli(sinceMs?: number): Promise<string> {
    const stdout = await runGmailCli([
        'readonly',
        'read',
        `from:${VERIFICATION_SENDER}`,
        '--max',
        '1',
    ]);
    if (isMessageOlderThanRequest(stdout, sinceMs)) {
        throw new Error('Latest Gmail verification email is older than the current request.');
    }
    const code = extractVerificationCode(stdout);
    if (!code) {
        throw new Error('Could not find a verification code in the latest Gmail message.');
    }
    return code;
}

function runImapSession(user: string, appPassword: string, sinceMs?: number): Promise<string> {
    return new Promise((resolve, reject) => {
        const socket = tls.connect(993, 'imap.gmail.com', { servername: 'imap.gmail.com' });
        let buffer = '';
        let step = 0;
        let resolved = false;

        const finish = (err?: Error, code?: string) => {
            if (resolved) return;
            resolved = true;
            socket.destroy();
            if (err) {
                reject(err);
            } else {
                resolve(code ?? '');
            }
        };

        socket.setTimeout(15000, () => {
            finish(new Error('IMAP connection timed out'));
        });
        socket.on('error', (err) => {
            finish(err);
        });
        socket.on('close', () => {
            finish(new Error('IMAP connection closed unexpectedly'));
        });

        const send = (cmd: string) => {
            socket.write(`${cmd}\r\n`);
        };

        const escapeImap = (val: string) => `"${val.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

        socket.on('data', (chunk) => {
            buffer += chunk.toString('utf8');

            if (step === 0 && buffer.includes('* OK')) {
                step = 1;
                buffer = '';
                send(`A1 LOGIN ${escapeImap(user)} ${escapeImap(appPassword)}`);
                return;
            }
            if (step === 1 && buffer.includes('A1 OK')) {
                step = 2;
                buffer = '';
                send('A2 SELECT INBOX');
                return;
            }
            if (step === 2 && buffer.includes('A2 OK')) {
                step = 3;
                buffer = '';
                send(`A3 SEARCH FROM "${VERIFICATION_SENDER}"`);
                return;
            }
            if (step === 3 && buffer.includes('A3 OK')) {
                const searchLine = buffer.split('\r\n').find((line) => line.startsWith('* SEARCH'));
                const ids = searchLine
                    ? searchLine.replace('* SEARCH', '').trim().split(/\s+/)
                    : [];
                const latestId = ids.filter(Boolean).pop();
                if (!latestId) {
                    finish(new Error(`No verification emails found from ${VERIFICATION_SENDER}`));
                    return;
                }
                step = 4;
                buffer = '';
                send(`A4 FETCH ${latestId} (BODY.PEEK[HEADER.FIELDS (DATE)] BODY.PEEK[TEXT])`);
                return;
            }
            if (step === 4 && buffer.includes('A4 OK')) {
                send('A5 LOGOUT');
                if (isMessageOlderThanRequest(buffer, sinceMs)) {
                    finish(
                        new Error(
                            'Latest Gmail verification email is older than the current request.',
                        ),
                    );
                    return;
                }
                const code = extractVerificationCode(buffer);
                if (!code) {
                    finish(new Error('Could not parse verification code from IMAP email body.'));
                } else {
                    finish(undefined, code);
                }
                return;
            }
            if (/\bA[1-5] (NO|BAD)\b/.test(buffer)) {
                finish(new Error(`IMAP command failed: ${buffer.trim()}`));
            }
        });
    });
}

const DEFAULT_POLL_TIMEOUT_MS = 5 * 60 * 1000;
const DEFAULT_POLL_INTERVAL_MS = 15 * 1000;

async function fetchLatestResetCodeOnce(sinceMs?: number): Promise<string> {
    const gmailUser = process.env.GMAIL_USER?.trim();
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();
    let imapError: Error | undefined;
    if (gmailUser && gmailAppPassword) {
        logStep('Fetching latest reset code from Gmail via IMAP');
        try {
            return await runImapSession(gmailUser, gmailAppPassword, sinceMs);
        } catch (err) {
            imapError = err instanceof Error ? err : new Error(String(err));
            logInfo(`IMAP fetch failed (${errorMessage(err)}); falling back to gmail CLI`);
        }
    }

    logStep('Fetching latest reset code from Gmail via gmail CLI');
    try {
        return await fetchCodeFromGmailCli(sinceMs);
    } catch (err) {
        // Without the CLI installed, report the IMAP failure so polling can decide whether to retry it.
        if (imapError && errorCode(err) === 'ENOENT') {
            throw imapError;
        }
        throw err;
    }
}

function errorCode(err: unknown): string {
    return err instanceof Error && 'code' in err ? String(err.code) : '';
}

function isNonRetryableAuthError(err: unknown): boolean {
    return (
        errorCode(err) === 'ENOENT' ||
        /failed to obtain credentials|no credentials found|gmail auth login|GCLI_ACCESS_TOKEN|AUTHENTICATIONFAILED/i.test(
            errorMessage(err),
        )
    );
}

export async function getLatestResetCode(
    sinceMs?: number,
    timeoutMs = DEFAULT_POLL_TIMEOUT_MS,
    intervalMs = DEFAULT_POLL_INTERVAL_MS,
): Promise<string> {
    const envCode = process.env.ANDROID_TEST_RESET_CODE?.trim();
    if (envCode) {
        logInfo('Using ANDROID_TEST_RESET_CODE from environment');
        return envCode;
    }

    const deadline = Date.now() + timeoutMs;
    let lastError: unknown;

    do {
        try {
            return await fetchLatestResetCodeOnce(sinceMs);
        } catch (err) {
            lastError = err;
            if (isNonRetryableAuthError(err)) {
                throw new Error(`Gmail authentication/CLI error: ${errorMessage(err)}`, {
                    cause: err,
                });
            }
            const remainingMs = deadline - Date.now();
            if (remainingMs <= 0) {
                break;
            }
            const waitMs = Math.min(intervalMs, remainingMs);
            logInfo(
                `Reset code not ready yet (${errorMessage(err)}); retrying in ${Math.ceil(waitMs / 1000)}s`,
            );
            await sleep(waitMs);
        }
    } while (Date.now() < deadline);

    throw new Error(
        `Timed out after ${timeoutMs / 1000}s waiting for reset code from Gmail: ${errorMessage(lastError)}`,
    );
}
