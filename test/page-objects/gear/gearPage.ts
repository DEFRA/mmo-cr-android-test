import { BaseSearchPage } from '../base/baseSearchPage';
import { headingWithText, selectableWithText } from '../../helpers/locators';

export class GearPage extends BaseSearchPage {
    get heading() {
        return headingWithText('Enter the gear you want to add to your list');
    }

    searchResult(gearName: string) {
        return selectableWithText(gearName, 'partial');
    }
}

export default new GearPage();
