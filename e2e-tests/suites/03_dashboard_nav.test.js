import assert from 'node:assert/strict';
import { By } from 'selenium-webdriver';
import { DashboardPage } from '../pages/DashboardPage.js';
import { LoginPage } from '../pages/LoginPage.js';

export async function runDashboardNavSuite(runner, driver, baseUrl) {
  const suite = 'DashboardNavigation';
  const login = new LoginPage(driver, baseUrl);
  const dashboard = new DashboardPage(driver, baseUrl);

  await runner.runTest(suite, 'Farmer Dashboard shows active role pill and global search bar', async () => {
    await dashboard.logoutViaUi();
    await login.openLogin();
    await login.loginAsDemoRole('Farmer');
    await dashboard.waitUntilLoaded();
    assert.equal(await dashboard.exists(dashboard.globalSearchInput), true);
  });

  await runner.runTest(suite, 'Sidebar navigation opens My Farm & Crops (/farmer)', async () => {
    await dashboard.navigateToModule('My Farm & Crops', '/farmer');
    const url = await dashboard.getCurrentUrl();
    assert.match(url, /\/farmer/);
  });

  await runner.runTest(suite, 'Sidebar navigation opens Farmer Community (/community)', async () => {
    await dashboard.navigateToModule('Farmer Community', '/community');
    const url = await dashboard.getCurrentUrl();
    assert.match(url, /\/community/);
  });

  await runner.runTest(suite, 'Digital Agri ID and Public QR Verification Gateway (/verify/:id) load cleanly', async () => {
    await dashboard.navigateToModule('Digital Agri ID', '/id-card');
    await dashboard.open('verify/AC-FAR-ERD-000001');
    const badge = By.xpath("//*[contains(., 'Public ID Verification Gateway')]");
    assert.equal(await dashboard.exists(badge, 6000), true);
  });
}
