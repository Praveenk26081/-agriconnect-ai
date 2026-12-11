import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class GovtPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.pmKisanHeading = By.xpath("//*[contains(., 'PM-Kisan Samman Nidhi')]");
  }

  tabButton(label) {
    return By.xpath(`//button[contains(., '${label}')]`);
  }

  async waitLoaded() {
    await this.waitForUrlContains('/govt');
    await this.waitVisible(this.pmKisanHeading);
  }

  async switchTab(label) {
    await this.click(this.tabButton(label));
  }
}
