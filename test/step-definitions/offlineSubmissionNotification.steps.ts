import { Then, When } from '@wdio/cucumber-framework';
import NetworkHelper from '../helpers/networkHelper';
import deviceNotificationPage from '../page-objects/app/deviceNotificationPage';
import homePage from '../page-objects/app/homePage';

When('I send the application to the background', async () => {
    await homePage.sendToBackground();
});

When('connectivity is restored in the background', async () => {
    await NetworkHelper.goOnline();
});

When('I reopen the application', async () => {
    await homePage.openApp();
});

Then('no catch record submission notification is displayed', async () => {
    await deviceNotificationPage.expectNoSubmissionNotification();
});

Then('a single catch record submission notification is displayed', async () => {
    await deviceNotificationPage.waitForSubmissionNotification('single');
});

Then('a multiple catch records submission notification is displayed', async () => {
    await deviceNotificationPage.waitForSubmissionNotification('multiple');
});

Then('exactly {int} catch record submission notification is displayed', async (count: number) => {
    await deviceNotificationPage.expectSubmissionNotificationCount(count);
});
