import { BaseScreen } from '../core/baseScreen.js';

export class LoginScreen extends BaseScreen {
  get brandHeading() {
    return "//h2[contains(., 'AgriConnect AI')]";
  }
  get emailInput() {
    return "input[type='email']";
  }
  get passwordInput() {
    return "input[type='password']";
  }
  get submitBtn() {
    return "form button[type='submit']";
  }
  get demoBypassBtn() {
    return "//button[contains(@title, 'Login directly as')]";
  }
  get roleSwitchBypassBtn() {
    return "//button[contains(., 'Switch to')]";
  }
  get registerLink() {
    return "//a[contains(@href, 'register')]";
  }

  async waitLoaded() {
    await this.waitVisible(this.brandHeading);
  }
}
