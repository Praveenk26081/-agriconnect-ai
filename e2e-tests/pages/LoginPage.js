import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class LoginPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.brandHeading = By.xpath("//h2[contains(., 'AgriConnect AI')]");
    this.emailInput = By.css("input[type='email']");
    this.passwordInput = By.css("input[type='password']");
    this.submitBtn = By.css("form button[type='submit']");
    this.googleLoginBtn = By.xpath("//button[contains(., 'Continue with Google')]");
    this.forgotPasswordLink = By.xpath("//a[contains(@href, 'forgot-password')]");
  }

  demoRoleBtn(roleLabel) {
    return By.xpath(`//button[@title='Login directly as ${roleLabel}']`);
  }

  async openLogin() {
    await this.open('auth/login');
    await this.waitVisible(this.brandHeading);
  }

  async loginAsDemoRole(roleLabel) {
    await this.click(this.demoRoleBtn(roleLabel));
    await this.waitForUrlContains('/dashboard');
  }
}
