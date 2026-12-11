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
    this.registerLink = By.xpath("//a[contains(@href, 'register')]");
    this.alertBanner = By.css("[role='alert']");
    this.anyDemoBypassBtn = By.xpath("//button[contains(@title, 'Login directly as')]");
  }

  async openLogin() {
    await this.open('auth/login');
    await this.waitVisible(this.brandHeading);
  }

  async signIn(email, password) {
    await this.type(this.emailInput, email);
    await this.type(this.passwordInput, password);
    await this.click(this.submitBtn);
  }
}
