import { By } from 'selenium-webdriver';
import { BasePage } from '../core/basePage.js';

export class LandingPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.heroHeading = By.xpath("//h1[contains(., 'Empowering Farmers')]");
    this.signInLink = By.xpath("//header//a[contains(., 'Sign In')]");
    this.getStartedLink = By.xpath("//header//a[contains(., 'Get Started Free')]");
    this.exploreDashboardLink = By.xpath("//a[contains(., 'Explore Live Dashboard')]");
    this.tryAiVisionLink = By.xpath("//a[contains(., 'Try AI Plant Vision')]");
    this.rolesSectionHeading = By.xpath("//h2[contains(., 'Unified Platform for All Agricultural Roles')]");
    this.footer = By.css('footer');
  }

  async openHome() {
    await this.open('');
    await this.waitVisible(this.heroHeading);
  }

  async getHeroText() {
    return this.getText(this.heroHeading);
  }

  async goToSignIn() {
    await this.click(this.signInLink);
    await this.waitForUrlContains('/auth/login');
  }

  async goToRegister() {
    await this.click(this.getStartedLink);
    await this.waitForUrlContains('/auth/register');
  }

  async clickExploreDashboard() {
    await this.click(this.exploreDashboardLink);
  }
}
