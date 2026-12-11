export class BaseScreen {
  constructor(driver) {
    this.driver = driver;
  }

  async waitVisible(selector, timeout = 15000) {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async click(selector, timeout = 15000) {
    const el = await this.waitVisible(selector, timeout);
    await el.scrollIntoView().catch(() => {});
    await el.click();
    return el;
  }

  async type(selector, text, timeout = 15000) {
    const el = await this.waitVisible(selector, timeout);
    await el.clearValue();
    await el.setValue(text);
    return el;
  }

  async getText(selector, timeout = 15000) {
    const el = await this.waitVisible(selector, timeout);
    return (await el.getText()).trim();
  }

  async exists(selector, timeout = 4000) {
    try {
      const el = await this.driver.$(selector);
      await el.waitForDisplayed({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  async getCurrentUrl() {
    return this.driver.getUrl();
  }
}
