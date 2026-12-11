import assert from 'node:assert/strict';
import { By } from 'selenium-webdriver';
import { DashboardPage } from '../pages/DashboardPage.js';
import { LandingPage } from '../pages/LandingPage.js';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';

export async function runAuthRbacSuite(runner, driver, baseUrl) {
  const suite = 'StrictAuthGuard';
  const landing = new LandingPage(driver, baseUrl);
  const login = new LoginPage(driver, baseUrl);
  const register = new RegisterPage(driver, baseUrl);
  const dashboard = new DashboardPage(driver, baseUrl);

  await runner.runTest(suite, 'Unauthenticated click on Explore Dashboard redirects to Login', async () => {
    await landing.openHome();
    await dashboard.logoutViaUi();
    await landing.openHome();
    await landing.clickExploreDashboard();
    await login.waitForUrlContains('/auth/login');
  });

  await runner.runTest(suite, 'Login page removes all 1-click demo bypass buttons', async () => {
    await login.openLogin();
    const demoButtons = await driver.findElements(By.xpath("//button[contains(@title, 'Login directly as')]"));
    assert.equal(demoButtons.length, 0, 'Zero demo bypass buttons permitted');
  });

  await runner.runTest(suite, 'Register page renders role cards without Admin self-assignment', async () => {
    await landing.openHome();
    await landing.goToRegister();
    await register.waitVisible(register.heading);
    await register.selectRole('Buyer');
    assert.equal(await register.exists(register.fullNameInput), true);
    const adminBtns = await driver.findElements(By.xpath("//button[normalize-space()='Admin']"));
    assert.equal(adminBtns.length, 0);
  });
}
