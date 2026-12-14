import { After, Before } from '@wdio/cucumber-framework';
import { basePage } from '../page-objects/base/basePage';
import deviceNotificationPage from '../page-objects/app/deviceNotificationPage';
import NetworkHelper from '../helpers/networkHelper';

Before(async () => {
    await basePage.openApp();
});

Before({ tags: '@notification' }, async () => {
    await deviceNotificationPage.clearSubmissionNotifications();
});

After(async () => {
    await basePage.close();
});

After({ tags: '@offline' }, async () => {
    await NetworkHelper.goOnline();
});
