import assert from 'node:assert/strict';
import { LoginScreen } from '../screens/LoginScreen.js';

export async function runMarketplaceMobileSuite(runner, driver) {
  const suite = 'MobileRouteGuards';
  const login = new LoginScreen(driver);

  await runner.runTest(suite, 'Unauthenticated visit to /marketplace enforces /auth/login redirect', async () => {
    const base = (await driver.getUrl()).replace(/\/(auth\/register|auth\/login|dashboard).*$/, '');
    await driver.url(`${base}/marketplace`);
    await login.waitLoaded();
    assert.match(await driver.getUrl(), /\/auth\/login/);
  });

  await runner.runTest(suite, 'Spoofed user session without valid token cannot open /farmer', async () => {
    await driver.execute(() => {
      localStorage.removeItem('agri_token');
      localStorage.setItem('agri_active_user', JSON.stringify({ id: 'spoof', email: 's@e.com', role: 'farmer' }));
    });
    const base = (await driver.getUrl()).replace(/\/(auth\/register|auth\/login|dashboard|marketplace).*$/, '');
    await driver.url(`${base}/farmer`);
    await login.waitLoaded();
    assert.match(await driver.getUrl(), /\/auth\/login/);
  });
}
