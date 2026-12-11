import assert from 'node:assert/strict';
import { DashboardScreen } from '../screens/DashboardScreen.js';
import { LandingScreen } from '../screens/LandingScreen.js';
import { LoginScreen } from '../screens/LoginScreen.js';

export async function runAuthMobileSuite(runner, driver) {
  const suite = 'MobileAuthAndNav';
  const landing = new LandingScreen(driver);
  const login = new LoginScreen(driver);
  const dashboard = new DashboardScreen(driver);

  await runner.runTest(suite, 'Sign In link opens mobile Login screen', async () => {
    await landing.waitLoaded();
    await landing.tapSignIn();
    await login.waitLoaded();
  });

  await runner.runTest(suite, '1-Click Demo Farmer login opens Dashboard with Mobile BottomNav', async () => {
    await login.loginAsDemoRole('Farmer');
    await dashboard.waitLoaded();
    assert.equal(await dashboard.exists(dashboard.bottomNavLink('Market')), true);
  });

  await runner.runTest(suite, 'Farmer role cannot access Admin Control in mobile drawer', async () => {
    await dashboard.click(dashboard.mobileMenuBtn);
    await dashboard.waitVisible(dashboard.roleContextPill);
    const hasAdminLink = await dashboard.exists(dashboard.drawerLink('Admin Control'), 2000);
    assert.equal(hasAdminLink, false, 'Admin Control must be hidden for Farmer role');
  });
}
