import { remote } from 'webdriverio';
import { getAppiumConfig } from '../config/capabilities.js';

export async function createAndroidDriver() {
  const cfg = getAppiumConfig();
  const driver = await remote({
    hostname: cfg.hostname,
    port: cfg.port,
    path: cfg.path,
    logLevel: cfg.logLevel,
    capabilities: cfg.capabilities,
  });
  return driver;
}

export async function switchToWebView(driver, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const contexts = await driver.getContexts();
    const webview = contexts.find(
      (ctx) => typeof ctx === 'string' && ctx.startsWith('WEBVIEW')
    );
    if (webview) {
      await driver.switchContext(webview);
      return webview;
    }
    await driver.pause(500);
  }
  throw new Error('Timed out waiting for Capacitor WebView context (WEBVIEW_ai.agriconnect.app).');
}

export async function switchToNative(driver) {
  await driver.switchContext('NATIVE_APP');
}
