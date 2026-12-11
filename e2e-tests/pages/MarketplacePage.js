import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class MarketplacePage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.searchInput = By.css("input[placeholder*='Search']");
    this.wheatTitle = By.xpath("//*[contains(., 'Certified Organic Sharbati Wheat')]");
    this.tomatoTitle = By.xpath("//*[contains(., 'Fresh Harvest Vine Tomatoes')]");
    this.basmatiTitle = By.xpath("//*[contains(., 'Basmati')]");
  }

  async waitLoaded() {
    await this.waitForUrlContains('/marketplace');
    await this.waitVisible(this.wheatTitle);
  }

  async searchProduct(term) {
    await this.type(this.searchInput, term);
  }
}
