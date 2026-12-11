import { Builder, logging } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { CONFIG } from '../config/env.js';

/**
 * Create a headless Chrome WebDriver configured for live GitHub Pages testing.
 */
export async function createChromeDriver() {
  const options = new chrome.Options();
  if (CONFIG.headless) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900',
    '--disable-extensions',
    '--disable-infobars'
  );

  if (process.env.CHROME_BIN) {
    options.setChromeBinaryPath(process.env.CHROME_BIN);
  }

  const prefs = new logging.Preferences();
  prefs.setLevel(logging.Type.BROWSER, logging.Level.ALL);
  options.setLoggingPrefs(prefs);

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  await driver.manage().setTimeouts({
    implicit: 0,
    pageLoad: CONFIG.pageLoadTimeoutMs,
    script: CONFIG.defaultTimeoutMs,
  });

  return driver;
}

export async function collectBrowserLogs(driver) {
  try {
    const entries = await driver.manage().logs().get(logging.Type.BROWSER);
    return entries.map((e) => `[${new Date(e.timestamp).toISOString()}] [${e.level.name}] ${e.message}`);
  } catch {
    return [];
  }
}
