import { BaseSearchPage } from '../base/baseSearchPage';
import { headingWithText, xpathLiteral } from '../../helpers/locators';

export class GearPage extends BaseSearchPage {
    get heading() {
        return headingWithText('Enter the gear you want to add to your list');
    }

    searchResult(gearName: string) {
        return $(
            `//android.view.View[@clickable="true" or @checkable="true"][.//android.widget.TextView[contains(@text, ${xpathLiteral(gearName)})]]`,
        );
    }
}

export default new GearPage();
