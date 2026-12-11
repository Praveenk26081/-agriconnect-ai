import assert from 'node:assert/strict';
import { LandingScreen } from '../screens/LandingScreen.js';
import { LoginScreen } from '../screens/LoginScreen.js';

export async function runAuthMobileSuite(runner, driver) {
  const suite = 'MobileAuthAndNav';
  const landing = new LandingScreen(driver);
  const login = new LoginScreen(driver);

  await runner.runTest(suite, 'Sign In link opens mobile Login screen with zero demo bypasses', async () => {
    await landing.waitLoaded();
    await landing.tapSignIn();
    await login.waitLoaded();
    assert.equal(await login.exists(login.emailInput), true);
    assert.equal(await login.exists(login.passwordInput), true);
    assert.equal(await login.exists(login.demoBypassBtn, 1500), false, 'Demo 1-click bypass must not exist');
  });

  await runner.runTest(suite, 'Unauthenticated visit to /dashboard strictly redirects to Login', async () => {
    await driver.execute(() => {
      localStorage.removeItem('agri_active_user');
      localStorage.removeItem('agri_token');
    });
    const base = (await driver.getUrl()).replace(/\/auth\/login.*$/, '');
    await driver.url(`${base}/dashboard`);
    await login.waitLoaded();
    const curUrl = await driver.getUrl();
    assert.match(curUrl, /\/auth\/login/);
  });

  await runner.runTest(suite, 'Register screen enforces role allowlist without Admin self-assignment', async () => {
    await login.click(login.registerLink);
    await login.waitVisible("//h2[contains(., 'Join AgriConnect AI')]");
    const hasAdmin = await login.exists("//button[normalize-space()='Admin']", 1500);
    assert.equal(hasAdmin, false, 'Admin cannot self-register');
  });
}
