import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class AdminPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.consoleHeading = By.xpath("//h1[contains(., 'Platform Admin & Moderation Console')]");
    this.accessRestrictedHeading = By.xpath("//h2[contains(., 'Access Restricted')]");
    this.broadcastInput = By.css("input[placeholder*='broadcast' i], textarea");
  }

  async waitLoaded() {
    await this.waitForUrlContains('/admin');
    await this.waitVisible(this.consoleHeading);
  }

  async isAccessRestrictedVisible() {
    return this.exists(this.accessRestrictedHeading, 4000);
  }
}
