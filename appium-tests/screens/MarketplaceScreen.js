import { BaseScreen } from '../core/baseScreen.js';

export class MarketplaceScreen extends BaseScreen {
  get wheatTitle() {
    return "//*[contains(., 'Certified Organic Sharbati Wheat')]";
  }
  get tomatoTitle() {
    return "//*[contains(., 'Fresh Harvest Vine Tomatoes')]";
  }
  get searchInput() {
    return "input[placeholder*='Search']";
  }

  async waitLoaded() {
    await this.waitVisible(this.wheatTitle);
  }

  async search(term) {
    await this.type(this.searchInput, term);
  }
}
