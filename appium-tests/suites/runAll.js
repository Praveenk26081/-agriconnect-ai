import { createAndroidDriver } from '../core/driverFactory.js';
import { AppiumTestRunner } from '../core/testRunner.js';
import { generateAppiumReports } from '../reporters/index.js';
import { runAppLaunchSuite } from './01_app_launch.test.js';
import { runAuthMobileSuite } from './02_auth_mobile.test.js';
import { runMarketplaceMobileSuite } from './03_marketplace.test.js';
import { runModulesMobileSuite } from './04_ai_govt_admin.test.js';

async function main() {
  const suiteArg = process.argv.find((a) => a.startsWith('--suite='));
  const targetSuite = suiteArg ? suiteArg.split('=')[1].toLowerCase() : 'all';

  let driver;
  let runner;

  try {
    driver = await createAndroidDriver();
    runner = new AppiumTestRunner(driver);
    runner.log('Connected to Appium UiAutomator2 session for ai.agriconnect.app');

    if (targetSuite === 'all' || targetSuite === 'launch') {
      await runAppLaunchSuite(runner, driver);
    }
    if (targetSuite === 'all' || targetSuite === 'auth') {
      await runAuthMobileSuite(runner, driver);
    }
    if (targetSuite === 'all' || targetSuite === 'marketplace') {
      await runMarketplaceMobileSuite(runner, driver);
    }
    if (targetSuite === 'all' || targetSuite === 'modules') {
      await runModulesMobileSuite(runner, driver);
    }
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
