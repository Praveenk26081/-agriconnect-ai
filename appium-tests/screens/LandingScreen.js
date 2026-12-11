import { BaseScreen } from '../core/baseScreen.js';

export class LandingScreen extends BaseScreen {
  get heroHeading() {
    return "//h1[contains(., 'Empowering Farmers')]";
  }
  get signInLink() {
    return "//header//a[contains(., 'Sign In')]";
  }
  get exploreDashboardBtn() {
    return "//a[contains(., 'Explore Live Dashboard')]";
  }

  async waitLoaded() {
    await this.waitVisible(this.heroHeading, 20000);
  }

  async tapSignIn() {
    await this.click(this.signInLink);
  }
}
