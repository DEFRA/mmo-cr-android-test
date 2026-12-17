import { BasePortPage } from '../base/basePortPage';
import { headingWithAnyText } from '../../helpers/locators';

export class DeparturePortPage extends BasePortPage {
    get heading() {
        return headingWithAnyText([
            'Enter the port or closest port you set off from',
            'Select the port you set off from',
        ]);
    }
}

export default new DeparturePortPage();
