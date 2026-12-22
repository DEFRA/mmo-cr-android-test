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

const commonCapabilities = {
    'bstack:options': {
        buildName,
        projectName,
        consoleLogs: 'info',
        debug: true,
        idleTimeout: 100,
        seleniumLogs: true,
        appiumVersion: '2.19.0',
        networkLogs: true,
        interactiveDebugging: true,
    },
} satisfies WebdriverIO.Capabilities;

// Valid BrowserStack capabilities that are not yet declared in @wdio/types.
const untypedBstackOptions = {
    appProfiling: true,
    selfHeal: true,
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

// Gives each device a share of the feature files (largest first, to the device with the fewest
// scenarios so far) so the suite runs once in total instead of once per device.
function splitFeaturesAcrossDevices(deviceCount: number): string[][] {
    const featuresDir = join(process.cwd(), 'test', 'features');
    const features = fs
        .readdirSync(featuresDir, { recursive: true, encoding: 'utf8' })
        .filter((file) => file.endsWith('.feature'))
        .map((file) => {
            const path = join(featuresDir, file);
            const content = fs.readFileSync(path, 'utf8');
            return { path, scenarios: content.match(/^\s*Scenario( Outline)?:/gm)?.length ?? 0 };
        })
        .sort((a, b) => b.scenarios - a.scenarios);

    const groups = Array.from({ length: deviceCount }, () => ({
        specs: [] as string[],
        scenarios: 0,
    }));
    for (const feature of features) {
        const group = groups.reduce((least, current) =>
            current.scenarios < least.scenarios ? current : least,
        );
        group.specs.push(feature.path);
        group.scenarios += feature.scenarios;
    }
    return groups.map((group) => group.specs);
}

const featureGroups =
    process.env.BROWSERSTACK_SPLIT_SPECS === 'true'
        ? splitFeaturesAcrossDevices(androidDevices.length)
        : undefined;

export const config: WebdriverIO.Config & {
    commonCapabilities: WebdriverIO.Capabilities;
} = {
    ...baseConfig,

    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_KEY,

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
                    user: process.env.BROWSERSTACK_USERNAME,
                    key: process.env.BROWSERSTACK_KEY,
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

    cucumberOpts: cucumberOptions(oneMinute),

    onComplete: function (exitCode, config, capabilities, results?: { failed?: number }) {
        if (exitCode !== 0 || (results?.failed ?? 0) > 0) {
            fs.writeFileSync('FAILED', JSON.stringify(results ?? { exitCode }));
        }
    },
};
