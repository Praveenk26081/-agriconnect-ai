import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class RegisterPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.heading = By.xpath("//h2[contains(., 'Join AgriConnect AI')]");
    this.fullNameInput = By.css("input[placeholder='Rajesh Patel']");
    this.emailInput = By.css("input[type='email']");
    this.submitBtn = By.css("form button[type='submit']");
  }

  roleCard(title) {
    return By.xpath(`//button[.//span[text()='${title}']]`);
  }

  async openRegister() {
    await this.open('auth/register');
    await this.waitVisible(this.heading);
  }

  async selectRole(title) {
    await this.click(this.roleCard(title));
  }
}
