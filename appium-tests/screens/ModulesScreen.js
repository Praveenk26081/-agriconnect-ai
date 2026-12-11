import { BaseScreen } from '../core/baseScreen.js';

export class ModulesScreen extends BaseScreen {
  get aiCopilotHeading() {
    return "//*[contains(., 'AgriConnect AI Farm Copilot')]";
  }
  get pmKisanHeading() {
    return "//*[contains(., 'PM-Kisan Samman Nidhi')]";
  }
  get adminHeading() {
    return "//h1[contains(., 'Platform Admin & Moderation Console')]";
  }
  buttonWithText(label) {
    return `//button[contains(., '${label}')]`;
  }

  async verifyAiModule() {
    await this.waitVisible(this.aiCopilotHeading);
    await this.click(this.buttonWithText('Disease Scanner'));
  }

  async verifyGovtModule() {
    await this.waitVisible(this.pmKisanHeading);
    await this.click(this.buttonWithText('Eligibility'));
  }

  async verifyAdminConsole() {
    await this.waitVisible(this.adminHeading);
  }
}
