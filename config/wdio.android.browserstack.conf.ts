import fs from 'node:fs';
import { join } from 'node:path';
import {
    allureReporter,
    baseConfig,
    cleanReports,
    cucumberOptions,
    oneMinute,
} from './wdio.base.conf';

const projectName = 'mmo-cr-android-test';
const buildName = `${projectName}-${process.env.ENVIRONMENT ?? 'local'}`;
const proxy = process.env.HTTP_PROXY ? new URL(process.env.HTTP_PROXY) : undefined;

// Accept both naming conventions used for CDP Portal secrets.
const browserstackUser = process.env.BROWSERSTACK_USERNAME ?? process.env.BROWSERSTACK_USER;
const browserstackKey = process.env.BROWSERSTACK_KEY ?? process.env.BROWSERSTACK_ACCESS_KEY;

const commonCapabilities = {
    'bstack:options': {
        buildName,
        projectName,
        consoleLogs: 'info',
        debug: true,
        // BrowserStack's maximum; long waits (e.g. polling Gmail for a reset code) send no commands.
        idleTimeout: 300,
        seleniumLogs: true,
        appiumVersion: '3.9.0',
        networkLogs: true,
        interactiveDebugging: true,
    },
} satisfies WebdriverIO.Capabilities;

// Valid BrowserStack capabilities that are not yet declared in @wdio/types.
// Do not enable `selfHeal`: it answers lookups for absent elements with a different element
// (e.g. "Save and continue" or a weight field), so waits pass early and taps hit the wrong control.
const untypedBstackOptions = {
    appProfiling: true,
};

const androidDevices = [
    { deviceName: 'Samsung Galaxy S23', platformVersion: '13.0' },
    { deviceName: 'Samsung Galaxy S26', platformVersion: '16.0' },
    { deviceName: 'Google Pixel 11', platformVersion: '17.0' },
    { deviceName: 'Google Pixel 10', platformVersion: '16.0' },
    { deviceName: 'Samsung Galaxy S25', platformVersion: '17.0' },
].filter(
    ({ deviceName }) =>
        !process.env.BROWSERSTACK_DEVICE || deviceName === process.env.BROWSERSTACK_DEVICE,
);

// BrowserStack does not support the `airplane-mode` network profile on these devices.
const offlineUnsupportedDevices = new Set(['Samsung Galaxy S26', 'Google Pixel 11']);

// Gives each device a share of the feature files (largest first, to the device with the fewest
// scenarios so far) so the suite runs once in total instead of once per device.
// Features using @offline are only scheduled on devices that support airplane-mode.
function splitFeaturesAcrossDevices(devices: { deviceName: string }[]): string[][] {
    const featuresDir = join(process.cwd(), 'test', 'features');
    const features = fs
        .readdirSync(featuresDir, { recursive: true, encoding: 'utf8' })
        .filter((file) => file.endsWith('.feature'))
        .map((file) => {
            const path = join(featuresDir, file);
            const content = fs.readFileSync(path, 'utf8');
            return {
                path,
                scenarios: content.match(/^\s*Scenario( Outline)?:/gm)?.length ?? 0,
                usesOffline: content.includes('@offline'),
            };
        })
        .sort((a, b) => Number(b.usesOffline) - Number(a.usesOffline) || b.scenarios - a.scenarios);

    const groups = devices.map(({ deviceName }) => ({
        specs: [] as string[],
        scenarios: 0,
        supportsOffline: !offlineUnsupportedDevices.has(deviceName),
    }));
    const offlineSupportedCount = groups.filter((g) => g.supportsOffline).length;

    for (const feature of features) {
        const eligible =
            feature.usesOffline && offlineSupportedCount > 0
                ? groups.filter((g) => g.supportsOffline)
                : groups;
        const group = eligible.reduce((least, current) =>
            current.scenarios < least.scenarios ? current : least,
        );
        group.specs.push(feature.path);
        group.scenarios += feature.scenarios;
    }
    return groups.map((group) => group.specs);
}

const featureGroups =
    process.env.BROWSERSTACK_SPLIT_SPECS === 'true'
        ? splitFeaturesAcrossDevices(androidDevices)
        : undefined;

export const config: WebdriverIO.Config & {
    commonCapabilities: WebdriverIO.Capabilities;
} = {
    ...baseConfig,

    user: browserstackUser,
    key: browserstackKey,

    maxInstances: 5,

    commonCapabilities,

    capabilities: androidDevices.map((device, index) => ({
        platformName: 'Android',
        ...(featureGroups ? { 'wdio:specs': featureGroups[index] } : {}),
        'appium:autoGrantPermissions': true,
        'appium:allowInvisibleElements': true,
        'bstack:options': {
            ...commonCapabilities['bstack:options'],
            ...untypedBstackOptions,
            ...device,
        },
    })),

    onPrepare: () => {
        cleanReports();
    },

    services: [
        [
            'browserstack',
            {
                buildIdentifier: '#${BUILD_NUMBER}',
                app: process.env.BROWSERSTACK_APP_ID,
                browserstackLocal: true,
                opts: {
                    forceLocal: true,
                    localIdentifier: 'test',
                    ...(proxy ? { proxyHost: proxy.hostname, proxyPort: proxy.port } : {}),
                },
                sessionNameFormat: (_config, _capabilities, suiteTitle) => suiteTitle,
                testObservability: true,
                testObservabilityOptions: {
                    user: browserstackUser,
                    key: browserstackKey,
                    projectName,
                    buildName,
                    buildTag: ['android'],
                },
                accessibility: true,
                accessibilityOptions: {
                    wcagVersion: 'wcag21a',
                    includeIssueType: {
                        bestPractice: true,
                        needsReview: false,
                    },
                },
            },
        ],
    ],

    reporters: [
        [
            'spec',
            {
                addConsoleLogs: true,
                realtimeReporting: true,
                color: false,
            },
        ],
        allureReporter,
    ],

    // Journey steps (e.g. reaching the catch record summary) span many screens on remote devices.
    cucumberOpts: cucumberOptions(3 * oneMinute),

    onComplete: function (exitCode, config, capabilities, results?: { failed?: number }) {
        if (exitCode !== 0 || (results?.failed ?? 0) > 0) {
            fs.writeFileSync('FAILED', JSON.stringify(results ?? { exitCode }));
        }
    },
};
