import assert from 'node:assert/strict';
import { DashboardPage } from '../pages/DashboardPage.js';
import { LoginPage } from '../pages/LoginPage.js';
import { MarketplacePage } from '../pages/MarketplacePage.js';

export async function runMarketplaceSuite(runner, driver, baseUrl) {
  const suite = 'Marketplace';
  const login = new LoginPage(driver, baseUrl);
  const dashboard = new DashboardPage(driver, baseUrl);
  const marketplace = new MarketplacePage(driver, baseUrl);

  await runner.runTest(suite, 'Agri Marketplace renders verified produce listings', async () => {
    await login.openLogin();
    await login.loginAsDemoRole('Farmer');
    await dashboard.navigateToModule('Agri Marketplace', '/marketplace');
    await marketplace.waitLoaded();
    assert.equal(await marketplace.exists(marketplace.tomatoTitle), true);
  });

  await runner.runTest(suite, 'Marketplace search filters catalog to matching produce', async () => {
    await marketplace.searchProduct('Sharbati');
    assert.equal(await marketplace.exists(marketplace.wheatTitle), true);
  });
}
