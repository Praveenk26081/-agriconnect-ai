import assert from 'node:assert/strict';
import { LoginScreen } from '../screens/LoginScreen.js';

export async function runModulesMobileSuite(runner, driver) {
  const suite = 'MobileSecurityAndGateway';
  const login = new LoginScreen(driver);

  await runner.runTest(suite, 'Unauthenticated visit to /admin strictly redirects to /auth/login', async () => {
    const base = (await driver.getUrl()).replace(/\/(auth\/login|farmer|marketplace).*$/, '');
    await driver.url(`${base}/admin`);
    await login.waitLoaded();
    assert.match(await driver.getUrl(), /\/auth\/login/);
    assert.equal(await login.exists(login.roleSwitchBypassBtn, 1500), false);
  });

  await runner.runTest(suite, 'Public ID Verification Gateway (/verify/UNREGISTERED) fails closed cleanly', async () => {
    const base = (await driver.getUrl()).replace(/\/(auth\/login|admin).*$/, '');
    await driver.url(`${base}/verify/UNREGISTERED-TEST-001`);
    await login.waitVisible("//*[contains(., 'Public ID Verification Gateway')]");
    const txt = await login.getText('body');
    assert.equal(txt.includes('Rajesh Patel'), false);
  });

  await runner.runTest(suite, 'Android mobile viewport renders cleanly without horizontal overflow', async () => {
    const base = (await driver.getUrl()).replace(/\/verify\/.*$/, '');
    await driver.url(base);
    const overflow = await driver.execute(
      'return document.documentElement.scrollWidth <= window.innerWidth + 2;'
    );
    assert.equal(overflow, true);
  });
}
