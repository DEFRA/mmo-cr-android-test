import { logStep, logWarn } from '../common/logger';

type BrowserStackNetworkProfile = 'airplane-mode' | 'no-network' | 'reset';

// Locally uses the driver's built-in toggle, which does not need Appium's insecure adb_shell feature.
// BrowserStack real devices do not allow it, so there the network is switched through the BrowserStack REST API:
// https://www.browserstack.com/docs/app-automate/appium/test-real-user-conditions/simulate-network-conditions
export class NetworkHelper {
    private static isBrowserStack() {
        return 'bstack:options' in (driver.requestedCapabilities ?? {});
    }

    private static async setBrowserStackNetwork(networkProfile: BrowserStackNetworkProfile) {
        const { BROWSERSTACK_USERNAME: user, BROWSERSTACK_KEY: key } = process.env;
        if (!user || !key) {
            throw new Error(
                'BROWSERSTACK_USERNAME and BROWSERSTACK_KEY must be set to change the network',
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
            },
        );
        if (!response.ok) {
            const body = await response.text();
            if (
                networkProfile === 'airplane-mode' &&
                response.status === 422 &&
                body.includes('BROWSERSTACK_FEATURE_NOT_SUPPORTED')
            ) {
                logWarn(
                    'BrowserStack airplane-mode profile unsupported on this device; falling back to no-network',
                );
                await NetworkHelper.setBrowserStackNetwork('no-network');
                return;
            }
            throw new Error(
                `BrowserStack update_network (${networkProfile}) failed: ${response.status} ${body}`,
            );
        }
    }

    static async goOffline() {
        if (NetworkHelper.isBrowserStack()) {
            logStep('Going OFFLINE (BrowserStack airplane-mode profile)');
            await NetworkHelper.setBrowserStackNetwork('airplane-mode');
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
