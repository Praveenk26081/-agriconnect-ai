import { BaseScreen } from '../core/baseScreen.js';

export class LoginScreen extends BaseScreen {
  get brandHeading() {
    return "//h2[contains(., 'AgriConnect AI')]";
  }
  get emailInput() {
    return "input[type='email']";
  }

  demoRoleBtn(label) {
    return `//button[@title='Login directly as ${label}']`;
  }

  async waitLoaded() {
    await this.waitVisible(this.brandHeading);
  }

  async loginAsDemoRole(label) {
    await this.click(this.demoRoleBtn(label));
  }
}
