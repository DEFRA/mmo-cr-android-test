import { After, Before } from '@wdio/cucumber-framework';
import { basePage } from '../page-objects/base/basePage';
import NetworkHelper from '../helpers/networkHelper';

Before(async () => {
    await basePage.openApp();
});

After(async () => {
    await basePage.close();
});

After({ tags: '@offline' }, async () => {
    await NetworkHelper.goOnline();
});
