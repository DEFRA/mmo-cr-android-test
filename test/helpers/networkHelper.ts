import { logStep } from '../common/logger';

type BrowserStackNetworkProfile = 'no-network' | 'reset';

// Locally uses the driver's built-in toggle, which does not need Appium's insecure adb_shell feature.
// BrowserStack real devices do not allow it, so there the network is switched through the BrowserStack REST API:
// https://www.browserstack.com/docs/app-automate/appium/test-real-user-conditions/simulate-network-conditions
export class NetworkHelper {
    private static isBrowserStack() {
        return 'bstack:options' in (driver.requestedCapabilities ?? {});
    }

    private static async setBrowserStackNetwork(networkProfile: BrowserStackNetworkProfile) {
        // Same naming conventions as config/wdio.android.browserstack.conf.ts.
        const user = process.env.BROWSERSTACK_USERNAME ?? process.env.BROWSERSTACK_USER;
        const key = process.env.BROWSERSTACK_KEY ?? process.env.BROWSERSTACK_ACCESS_KEY;
        if (!user || !key) {
            throw new Error(
                'BROWSERSTACK_USERNAME (or BROWSERSTACK_USER) and BROWSERSTACK_KEY (or BROWSERSTACK_ACCESS_KEY) must be set to change the network',
            );
        }
        const response = await fetch(
            `https://api-cloud.browserstack.com/app-automate/sessions/${driver.sessionId}/update_network.json`,
            {
                method: 'PUT',
                headers: {
                    Authorization: `Basic ${Buffer.from(`${user}:${key}`).toString('base64')}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ networkProfile }),
                signal: AbortSignal.timeout(30_000),
            },
        );
        if (!response.ok) {
            throw new Error(
                `BrowserStack update_network (${networkProfile}) failed: ${response.status} ${await response.text()}`,
            );
        }
    }

    static async goOffline() {
        if (NetworkHelper.isBrowserStack()) {
            logStep('Going OFFLINE (BrowserStack no-network profile)');
            await NetworkHelper.setBrowserStackNetwork('no-network');
            return;
        }
        logStep('Going OFFLINE (Enabling airplane mode, disabling Wi-Fi and data)');
        // Android remembers Wi-Fi turned on during airplane mode (goOnline does this) and keeps it on, so turn it off explicitly.
        await driver.execute('mobile: setConnectivity', {
            airplaneMode: true,
            wifi: false,
            data: false,
        });
    }

    static async goOnline() {
        if (NetworkHelper.isBrowserStack()) {
            logStep('Going ONLINE (BrowserStack network reset)');
            await NetworkHelper.setBrowserStackNetwork('reset');
            return;
        }
        logStep('Going ONLINE (Disabling airplane mode)');
        // Re-enable Wi-Fi and data too, in case the device left them off after airplane mode.
        await driver.execute('mobile: setConnectivity', {
            airplaneMode: false,
            wifi: true,
            data: true,
        });
    }
}

export default NetworkHelper;
