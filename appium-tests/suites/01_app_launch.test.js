import assert from 'node:assert/strict';
import { switchToNative, switchToWebView } from '../core/driverFactory.js';
import { LandingScreen } from '../screens/LandingScreen.js';

export async function runAppLaunchSuite(runner, driver) {
  const suite = 'AndroidAppLaunch';
  const landing = new LandingScreen(driver);

  await runner.runTest(suite, 'APK installs and launches MainActivity in ai.agriconnect.app', async () => {
    await switchToNative(driver);
    const currentPkg = await driver.getCurrentPackage();
    assert.equal(currentPkg, 'ai.agriconnect.app', `Unexpected package: ${currentPkg}`);
    const activity = await driver.getCurrentActivity();
    assert.match(activity, /MainActivity/);
  });

  await runner.runTest(suite, 'Capacitor WebView renders Landing Screen without fake static counters', async () => {
    const ctx = await switchToWebView(driver);
    assert.match(ctx, /^WEBVIEW/);
    await landing.waitLoaded();
    const hero = await landing.getText(landing.heroHeading);
    assert.match(hero, /Empowering Farmers/i);
    const bodyText = await landing.getText('body');
    assert.equal(bodyText.includes('14,800+'), false);
    assert.equal(bodyText.includes('Rajesh Patel'), false);
  });
}
