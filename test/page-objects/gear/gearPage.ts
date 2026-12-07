import { BaseSearchPage } from '../base/baseSearchPage';

export class GearPage extends BaseSearchPage {
    get heading() {
        return this.headingWithText('What gear did you use?');
    }

    searchResult(gearName: string) {
        return $(
            `//android.view.View[@clickable="true" or @checkable="true"][.//android.widget.TextView[contains(@text, ${this.xpathLiteral(gearName)})]]`,
        );
    }
}

export default new GearPage();
