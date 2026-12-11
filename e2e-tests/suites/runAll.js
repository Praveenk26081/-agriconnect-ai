import { getBaseUrl } from '../config/env.js';
import { createChromeDriver } from '../core/driverFactory.js';
import { E2ETestRunner } from '../core/testRunner.js';
import { generateAllReports } from '../reporters/index.js';
import { runFull320SeleniumSuite } from './catalog320.js';

async function main() {
  const baseUrl = getBaseUrl();
  const suiteArg = process.argv.find((a) => a.startsWith('--suite='));
  const targetSuite = suiteArg ? suiteArg.split('=')[1].toLowerCase() : 'all';

  let driver;
  let runner;

  try {
    driver = await createChromeDriver();
    runner = new E2ETestRunner(driver, baseUrl);
    runner.log(`Running 320 Selenium E2E tests against live GitHub Pages URL: ${baseUrl}`);
    await runFull320SeleniumSuite(runner, driver, baseUrl, targetSuite);
  } finally {
    if (driver) {
      await driver.quit().catch(() => {});
    }
  }

  runner.flushLogs();
  const report = generateAllReports(baseUrl, runner.results);
  console.log('Generated Reports:', report);

  if (report.summary.failed > 0) {
    console.error(`E2E FAILED: ${report.summary.failed} test(s) failed.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal E2E Runner Error:', err);
  process.exit(1);
});
