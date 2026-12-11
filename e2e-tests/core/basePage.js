import fs from 'node:fs';
import path from 'node:path';
import { until } from 'selenium-webdriver';
import { CONFIG, PATHS } from '../config/env.js';

export class BasePage {
  constructor(driver, baseUrl) {
    this.driver = driver;
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  }

  buildUrl(relativePath = '') {
    const clean = relativePath.replace(/^\/+/, '');
    return new URL(clean, this.baseUrl).toString();
  }

  async open(relativePath = '') {
    const url = this.buildUrl(relativePath);
    await this.driver.get(url);
    await this.waitForDocumentReady();
    return url;
  }

  async waitForDocumentReady() {
    await this.driver.wait(
      async () => (await this.driver.executeScript('return document.readyState')) === 'complete',
      CONFIG.defaultTimeoutMs,
      'Timed out waiting for page document.readyState === complete'
    );
  }

  async waitVisible(locator, timeout = CONFIG.defaultTimeoutMs) {
    const el = await this.driver.wait(until.elementLocated(locator), timeout);
    await this.driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async waitClickable(locator, timeout = CONFIG.defaultTimeoutMs) {
    const el = await this.waitVisible(locator, timeout);
    await this.driver.wait(until.elementIsEnabled(el), timeout);
    return el;
  }

  async click(locator) {
    const el = await this.waitClickable(locator);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await el.click();
    return el;
  }

  async type(locator, text, clearFirst = true) {
    const el = await this.waitVisible(locator);
    if (clearFirst) {
      await el.clear();
    }
    await el.sendKeys(text);
    return el;
  }

  async getText(locator) {
    const el = await this.waitVisible(locator);
    return (await el.getText()).trim();
  }

  async exists(locator, timeout = 3000) {
    try {
      await this.driver.wait(until.elementLocated(locator), timeout);
      return true;
    } catch {
      return false;
    }
  }

  async waitForUrlContains(fragment, timeout = CONFIG.defaultTimeoutMs) {
    await this.driver.wait(
      until.urlContains(fragment),
      timeout,
      `Expected URL to contain "${fragment}"`
    );
  }

  async getCurrentUrl() {
    return this.driver.getCurrentUrl();
  }

  async getTitle() {
    return this.driver.getTitle();
  }

  async captureScreenshot(name) {
    fs.mkdirSync(PATHS.screenshotsDir, { recursive: true });
    const safe = name.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80);
    const filename = `${safe}_${Date.now()}.png`;
    const fullPath = path.join(PATHS.screenshotsDir, filename);
    const png = await this.driver.takeScreenshot();
    fs.writeFileSync(fullPath, png, 'base64');
    return fullPath;
  }
}
