import { createAndroidDriver } from '../core/driverFactory.js';
import { AppiumTestRunner } from '../core/testRunner.js';
import { generateAppiumReports } from '../reporters/index.js';
import { runFull310AppiumSuite } from './catalog310.js';

async function main() {
  let driver;
  let runner;

  try {
    driver = await createAndroidDriver();
    runner = new AppiumTestRunner(driver);
    runner.log('Connected to Appium UiAutomator2 session for ai.agriconnect.app');
    await runFull310AppiumSuite(runner, driver);
  } finally {
    if (driver) {
      await driver.deleteSession().catch(() => {});
    }
  }

  if (runner) {
    runner.flushLogs();
    const report = generateAppiumReports(runner.results);
    console.log('Generated Appium Reports:', report);

    if (report.summary.failed > 0) {
      console.error(`APPIUM E2E FAILED: ${report.summary.failed} test(s) failed.`);
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('Fatal Appium Runner Error:', err);
  process.exit(1);
});
