import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class DashboardPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.roleContextPill = By.xpath("//*[contains(., 'Current Context')]");
    this.globalSearchInput = By.css("input[placeholder*='Search crops']");
    this.navBarBrand = By.xpath("//header//a[contains(@href, 'dashboard')]");
  }

  sidebarLink(label) {
    return By.xpath(`//nav//a[.//span[contains(., '${label}')]]`);
  }

  async waitUntilLoaded() {
    await this.waitForUrlContains('/dashboard');
    await this.waitVisible(this.roleContextPill);
  }

  async navigateToModule(label, expectedUrlPart) {
    await this.click(this.sidebarLink(label));
    await this.waitForUrlContains(expectedUrlPart);
  }

  async isSidebarItemVisible(label) {
    return this.exists(this.sidebarLink(label), 2500);
  }

  async logoutViaUi() {
    // Open user menu or click logout button if visible
    const logoutBtn = By.xpath("//button[contains(., 'Sign Out') or contains(., 'Logout')]");
    if (await this.exists(logoutBtn, 2000)) {
      await this.click(logoutBtn);
      return;
    }
    await this.driver.executeScript("localStorage.removeItem('agri_active_user'); localStorage.removeItem('agri_token');");
    await this.open('');
  }
}
