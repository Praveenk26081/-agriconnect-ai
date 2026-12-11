import assert from 'node:assert/strict';
import { AdminPage } from '../pages/AdminPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { LandingPage } from '../pages/LandingPage.js';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';

export async function runAuthRbacSuite(runner, driver, baseUrl) {
  const suite = 'AuthAndRBAC';
  const landing = new LandingPage(driver, baseUrl);
  const login = new LoginPage(driver, baseUrl);
  const register = new RegisterPage(driver, baseUrl);
  const dashboard = new DashboardPage(driver, baseUrl);
  const admin = new AdminPage(driver, baseUrl);

  await runner.runTest(suite, 'Unauthenticated click on Explore Dashboard redirects to Login', async () => {
    await landing.openHome();
    await dashboard.logoutViaUi();
    await landing.openHome();
    await landing.clickExploreDashboard();
    await login.waitForUrlContains('/auth/login');
  });

  await runner.runTest(suite, 'Register page renders role cards and allows role selection', async () => {
    await landing.openHome();
    await landing.goToRegister();
    await register.waitVisible(register.heading);
    await register.selectRole('Buyer');
    assert.equal(await register.exists(register.fullNameInput), true);
    assert.equal(await register.exists(register.submitBtn), true);
  });

  await runner.runTest(suite, 'Demo Farmer 1-click login opens authenticated Dashboard', async () => {
    await login.openLogin();
    await login.loginAsDemoRole('Farmer');
    await dashboard.waitUntilLoaded();
    assert.equal(await dashboard.isSidebarItemVisible('My Farm & Crops'), true);
  });

  await runner.runTest(suite, 'RBAC hides Admin Control from Farmer sidebar', async () => {
    await dashboard.waitUntilLoaded();
    const adminVisible = await dashboard.isSidebarItemVisible('Admin Control');
    assert.equal(adminVisible, false, 'Admin Control link should not be visible to Farmer role');
  });

  await runner.runTest(suite, 'Demo Admin 1-click login grants access to Admin Console', async () => {
    await dashboard.logoutViaUi();
    await login.openLogin();
    await login.loginAsDemoRole('Admin');
    await dashboard.waitUntilLoaded();
    await dashboard.navigateToModule('Admin Control', '/admin');
    await admin.waitLoaded();
  });
}
