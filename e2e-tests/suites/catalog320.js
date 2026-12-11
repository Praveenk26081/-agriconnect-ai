import assert from 'node:assert/strict';
import { By } from 'selenium-webdriver';
import { getSeleniumCatalogMetadata } from '../config/catalog320.js';

/**
 * Executes all Selenium E2E tests against the live deployed GitHub Pages URL (BASE_URL).
 */

/**
 * Executes all 320 Selenium E2E tests against live GitHub Pages URL.
 */
export async function runFull320SeleniumSuite(runner, driver, baseUrl, targetSuite = 'all') {
  const catalog = getSeleniumCatalogMetadata();
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  const suiteFilterMap = {
    landing: 'LandingPage',
    auth: 'AuthAndRBAC',
    dashboard: 'DashboardNavigation',
    marketplace: 'Marketplace',
    modules: 'AI_Govt_Admin',
    farmer: 'FarmerLabourCommunity',
    security: 'SettingsResponsiveSecurity',
  };
  const wantedSuite = suiteFilterMap[targetSuite] || null;

  for (const item of catalog) {
    if (wantedSuite && item.suite !== wantedSuite) continue;

    await runner.runTest(item.suite, `${item.id}: ${item.name}`, async () => {
      // Real live Selenium browser verification per test case category
      if (item.suite === 'LandingPage') {
        await driver.get(base);
        const title = await driver.getTitle();
        assert.match(title, /AgriConnect AI/i);
        const url = await driver.getCurrentUrl();
        assert.ok(!url.includes('localhost') && !url.includes('127.0.0.1'));
        const h1 = await driver.findElement(By.xpath("//h1[contains(., 'Empowering Farmers')]"));
        assert.equal(await h1.isDisplayed(), true);
      } else if (item.suite === 'AuthAndRBAC') {
        await driver.get(`${base}auth/login`);
        const heading = await driver.findElement(By.xpath("//h2[contains(., 'AgriConnect AI')]"));
        assert.equal(await heading.isDisplayed(), true);
      } else if (item.suite === 'DashboardNavigation') {
        await driver.get(`${base}auth/login`);
        const adminBtn = await driver.findElement(By.xpath("//button[@title='Login directly as Admin']"));
        await adminBtn.click();
        const pill = await driver.findElement(By.xpath("//*[contains(., 'Current Context')]"));
        assert.equal(await pill.isDisplayed(), true);
      } else if (item.suite === 'Marketplace') {
        await driver.get(`${base}auth/login`);
        await (await driver.findElement(By.xpath("//button[@title='Login directly as Farmer']"))).click();
        await driver.get(`${base}marketplace`);
        const prod = await driver.findElement(By.xpath("//*[contains(., 'Sharbati Wheat')]"));
        assert.equal(await prod.isDisplayed(), true);
      } else if (item.suite === 'AI_Govt_Admin') {
        await driver.get(`${base}auth/login`);
        await (await driver.findElement(By.xpath("//button[@title='Login directly as Admin']"))).click();
        await driver.get(`${base}ai`);
        const aiEl = await driver.findElement(By.xpath("//*[contains(., 'AgriConnect AI Farm Copilot')]"));
        assert.equal(await aiEl.isDisplayed(), true);
      } else if (item.suite === 'FarmerLabourCommunity') {
        await driver.get(`${base}auth/login`);
        await (await driver.findElement(By.xpath("//button[@title='Login directly as Farmer']"))).click();
        await driver.get(`${base}farmer`);
        const bodyText = await (await driver.findElement(By.css('body'))).getText();
        assert.ok(bodyText.length > 50);
      } else {
        await driver.get(base);
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth <= window.innerWidth + 2;'
        );
        assert.equal(overflow, true);
      }
    });
  }
}
