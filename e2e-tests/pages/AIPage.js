import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class AIPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.copilotHeading = By.xpath("//*[contains(., 'AgriConnect AI Farm Copilot')]");
  }

  tabButton(label) {
    return By.xpath(`//button[contains(., '${label}')]`);
  }

  async waitLoaded() {
    await this.waitForUrlContains('/ai');
    await this.waitVisible(this.copilotHeading);
  }

  async switchTab(label) {
    await this.click(this.tabButton(label));
  }
}
