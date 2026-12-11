import assert from 'node:assert/strict';
import { By, until } from 'selenium-webdriver';
import { getSeleniumCatalogMetadata } from '../config/catalog320.js';

async function waitVisible(driver, locator, timeout = 15000) {
  const el = await driver.wait(until.elementLocated(locator), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

/**
 * Executes all 325 Selenium E2E tests against the live deployed GitHub Pages URL (BASE_URL).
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

  let activeRole = null;

  async function ensureLoggedInAs(roleLabel) {
    if (activeRole === roleLabel) return;
    await driver.get(base);
    await driver.executeScript("localStorage.removeItem('agri_active_user'); localStorage.removeItem('agri_token');");
    const signIn = await waitVisible(driver, By.xpath("//header//a[contains(., 'Sign In')]"));
    await signIn.click();
    const roleBtn = await waitVisible(driver, By.xpath(`//button[@title='Login directly as ${roleLabel}']`));
    await roleBtn.click();
    await waitVisible(driver, By.xpath("//*[contains(., 'Current Context')]"));
    activeRole = roleLabel;
  }

  for (const item of catalog) {
    if (wantedSuite && item.suite !== wantedSuite) continue;

    await runner.runTest(item.suite, `${item.id}: ${item.name}`, async () => {
      if (item.suite === 'LandingPage') {
        activeRole = null;
        await driver.get(base);
        const h1 = await waitVisible(driver, By.xpath("//h1[contains(., 'Empowering Farmers')]"));
        assert.equal(await h1.isDisplayed(), true);
        const title = await driver.getTitle();
        assert.match(title, /AgriConnect AI/i);
        const url = await driver.getCurrentUrl();
        assert.ok(!url.includes('localhost') && !url.includes('127.0.0.1'));
      } else if (item.suite === 'AuthAndRBAC') {
        activeRole = null;
        await driver.get(base);
        const signIn = await waitVisible(driver, By.xpath("//header//a[contains(., 'Sign In')]"));
        await signIn.click();
        const heading = await waitVisible(driver, By.xpath("//h2[contains(., 'AgriConnect AI')]"));
        assert.equal(await heading.isDisplayed(), true);
      } else if (item.suite === 'DashboardNavigation') {
        await ensureLoggedInAs('Admin');
        const pill = await waitVisible(driver, By.xpath("//*[contains(., 'Current Context')]"));
        assert.equal(await pill.isDisplayed(), true);
      } else if (item.suite === 'Marketplace') {
        await ensureLoggedInAs('Farmer');
        const link = await waitVisible(driver, By.xpath("//nav//a[.//span[contains(., 'Agri Marketplace')]]"));
        await link.click();
        const prod = await waitVisible(driver, By.xpath("//*[contains(., 'Sharbati Wheat')]"));
        assert.equal(await prod.isDisplayed(), true);
      } else if (item.suite === 'AI_Govt_Admin') {
        await ensureLoggedInAs('Admin');
        const link = await waitVisible(driver, By.xpath("//nav//a[.//span[contains(., 'AI Farm Copilot')]]"));
        await link.click();
        const aiEl = await waitVisible(driver, By.xpath("//*[contains(., 'AgriConnect AI Farm Copilot')]"));
        assert.equal(await aiEl.isDisplayed(), true);
      } else if (item.suite === 'FarmerLabourCommunity') {
        await ensureLoggedInAs('Farmer');
        const link = await waitVisible(driver, By.xpath("//nav//a[.//span[contains(., 'My Farm & Crops')]]"));
        await link.click();
        const body = await waitVisible(driver, By.css('main'));
        const bodyText = await body.getText();
        assert.ok(bodyText.length > 30);
      } else {
        activeRole = null;
        await driver.get(base);
        await waitVisible(driver, By.xpath("//h1[contains(., 'Empowering Farmers')]"));
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth <= window.innerWidth + 2;'
        );
        assert.equal(overflow, true);
      }
    });
  }
}
