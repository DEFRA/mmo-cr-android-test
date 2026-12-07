import { After, Before } from '@wdio/cucumber-framework';
import signInPage from '../page-objects/auth/signInPage';
import NetworkHelper from '../helpers/networkHelper';

Before(async () => {
    await signInPage.openApp();
});

After(async () => {
    await signInPage.close();
});

After({ tags: '@offline' }, async () => {
    await NetworkHelper.goOnline();
});
