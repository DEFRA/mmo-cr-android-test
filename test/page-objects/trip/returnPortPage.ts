import { BasePortPage } from '../base/basePortPage';
import { headingWithAnyText } from '../../helpers/locators';

export class ReturnPortPage extends BasePortPage {
    get heading() {
        return headingWithAnyText([
            'Enter the port or closest port you returned to',
            'Select the port you returned to',
        ]);
    }
}

export default new ReturnPortPage();
