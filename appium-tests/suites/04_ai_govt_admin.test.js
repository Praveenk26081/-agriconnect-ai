import assert from 'node:assert/strict';
import { DashboardScreen } from '../screens/DashboardScreen.js';
import { LoginScreen } from '../screens/LoginScreen.js';
import { ModulesScreen } from '../screens/ModulesScreen.js';

export async function runModulesMobileSuite(runner, driver) {
  const suite = 'MobileAIAndGovt';
  const dashboard = new DashboardScreen(driver);
  const login = new LoginScreen(driver);
  const modules = new ModulesScreen(driver);

  await runner.runTest(suite, 'Mobile BottomNav AI Farm tab opens AI Copilot & Disease Scanner', async () => {
    await dashboard.openBottomTab('AI Farm');
    await modules.verifyAiModule();
  });

  await runner.runTest(suite, 'Mobile Drawer opens Government Schemes & Eligibility Wizard', async () => {
    await dashboard.openDrawerModule('Government Schemes');
    await modules.verifyGovtModule();
  });

  await runner.runTest(suite, 'Admin role login opens Platform Admin & Moderation Console on Android', async () => {
    await driver.execute(() => {
      localStorage.removeItem('agri_active_user');
      window.location.hash = '';
    });
    await dashboard.openBottomTab('Profile').catch(() => {});
    const url = await driver.getUrl();
    const base = url.split('#')[0].replace(/\/(dashboard|govt|ai|profile|marketplace).*$/, '');
    await driver.url(`${base}/auth/login`);
    await login.waitLoaded();
    await login.loginAsDemoRole('Admin');
    await dashboard.waitLoaded();
    await dashboard.openDrawerModule('Admin Control');
    await modules.verifyAdminConsole();
  });
}
