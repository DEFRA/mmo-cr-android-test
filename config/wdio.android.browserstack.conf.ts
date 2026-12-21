import fs from 'node:fs';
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

export const config: WebdriverIO.Config & {
    commonCapabilities: WebdriverIO.Capabilities;
} = {
    ...baseConfig,

    user: browserstackUser,
    key: browserstackKey,

    maxInstances: 5,

    commonCapabilities,

    capabilities: androidDevices.map((device) => ({
        platformName: 'Android',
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

    cucumberOpts: cucumberOptions(oneMinute),

    onComplete: function (exitCode, config, capabilities, results?: { failed?: number }) {
        if (exitCode !== 0 || (results?.failed ?? 0) > 0) {
            fs.writeFileSync('FAILED', JSON.stringify(results ?? { exitCode }));
        }
    },
};
