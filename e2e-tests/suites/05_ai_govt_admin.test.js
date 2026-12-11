import assert from 'node:assert/strict';
import { AIPage } from '../pages/AIPage.js';
import { AdminPage } from '../pages/AdminPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { GovtPage } from '../pages/GovtPage.js';
import { LoginPage } from '../pages/LoginPage.js';

export async function runModulesSuite(runner, driver, baseUrl) {
  const suite = 'AI_Govt_Admin';
  const login = new LoginPage(driver, baseUrl);
  const dashboard = new DashboardPage(driver, baseUrl);
  const aiPage = new AIPage(driver, baseUrl);
  const govtPage = new GovtPage(driver, baseUrl);
  const adminPage = new AdminPage(driver, baseUrl);

  await runner.runTest(suite, 'AI Farm Copilot module loads and switches tabs', async () => {
    await login.openLogin();
    await login.loginAsDemoRole('Farmer');
    await dashboard.navigateToModule('AI Farm Copilot', '/ai');
    await aiPage.waitLoaded();
    await aiPage.switchTab('Disease Scanner');
  });

  await runner.runTest(suite, 'Government Schemes portal lists PM-Kisan and switches tabs', async () => {
    await dashboard.navigateToModule('Government Schemes', '/govt');
    await govtPage.waitLoaded();
    await govtPage.switchTab('Eligibility');
  });

  await runner.runTest(suite, 'Admin Console displays moderation console for Admin role', async () => {
    await dashboard.logoutViaUi();
    await login.openLogin();
    await login.loginAsDemoRole('Admin');
    await dashboard.navigateToModule('Admin Control', '/admin');
    await adminPage.waitLoaded();
  });
}
