import { BaseScreen } from '../core/baseScreen.js';

export class DashboardScreen extends BaseScreen {
  get mobileMenuBtn() {
    return "button[title='Toggle Navigation Menu']";
  }
  get roleContextPill() {
    return "//*[contains(., 'Current Context')]";
  }
  bottomNavLink(label) {
    return `//nav[@aria-label='Mobile Navigation']//a[.//span[contains(., '${label}')]]`;
  }
  drawerLink(label) {
    return `//nav//a[.//span[contains(., '${label}')]]`;
  }

  async waitLoaded() {
    await this.waitVisible(this.bottomNavLink('Home'));
  }

  async openBottomTab(label) {
    await this.click(this.bottomNavLink(label));
  }

  async openDrawerModule(label) {
    if (await this.exists(this.mobileMenuBtn, 2500)) {
      await this.click(this.mobileMenuBtn);
    }
    await this.click(this.drawerLink(label));
  }
}
