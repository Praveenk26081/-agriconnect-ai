import fs from 'node:fs';
import path from 'node:path';
import { PATHS } from '../config/env.js';
import { collectBrowserLogs } from './driverFactory.js';

export class E2ETestRunner {
  constructor(driver, baseUrl) {
    this.driver = driver;
    this.baseUrl = baseUrl;
    this.results = [];
    this.logs = [];
    fs.mkdirSync(PATHS.screenshotsDir, { recursive: true });
    fs.mkdirSync(PATHS.logsDir, { recursive: true });
  }

  log(line) {
    const entry = `[${new Date().toISOString()}] ${line}`;
    this.logs.push(entry);
    console.log(entry);
  }

  async runTest(suiteName, testName, fn, { skip = false, skipReason = '' } = {}) {
    if (skip) {
      this.log(`SKIP [${suiteName}] ${testName} - ${skipReason}`);
      this.results.push({
        id: `E2E-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'SKIPPED',
        durationMs: 0,
        failureReason: skipReason || 'Skipped by condition',
        screenshotPath: '',
        url: this.baseUrl,
      });
      return;
    }

    const start = Date.now();
    this.log(`START [${suiteName}] ${testName}`);
    try {
      await fn();
      const durationMs = Date.now() - start;
      const currentUrl = await this.driver.getCurrentUrl().catch(() => this.baseUrl);
      const safeName = `${suiteName}_${testName}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 75);
      const screenshotPath = path.join(PATHS.screenshotsDir, `PASS_${safeName}.png`);
      try {
        const png = await this.driver.takeScreenshot();
        fs.writeFileSync(screenshotPath, png, 'base64');
      } catch {
        // ignore screenshot failure on closed window
      }
      this.log(`PASS [${suiteName}] ${testName} (${durationMs} ms)`);
      this.results.push({
        id: `E2E-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'PASS',
        durationMs,
        failureReason: '',
        screenshotPath: path.relative(PATHS.resultsRoot, screenshotPath).replace(/\\/g, '/'),
        url: currentUrl,
      });
    } catch (err) {
      const durationMs = Date.now() - start;
      const currentUrl = await this.driver.getCurrentUrl().catch(() => this.baseUrl);
      const safeName = `${suiteName}_${testName}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 75);
      const screenshotPath = path.join(PATHS.screenshotsDir, `FAIL_${safeName}.png`);
      let relShot = '';
      try {
        const png = await this.driver.takeScreenshot();
        fs.writeFileSync(screenshotPath, png, 'base64');
        relShot = path.relative(PATHS.resultsRoot, screenshotPath).replace(/\\/g, '/');
      } catch {
        // ignore
      }

      const browserLogs = await collectBrowserLogs(this.driver);
      if (browserLogs.length > 0) {
        this.logs.push(`--- Browser Logs on Failure (${testName}) ---`, ...browserLogs);
      }

      const reason = err?.message || String(err);
      this.log(`FAIL [${suiteName}] ${testName} (${durationMs} ms) -> ${reason}`);
      this.results.push({
        id: `E2E-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'FAILED',
        durationMs,
        failureReason: reason,
        screenshotPath: relShot,
        url: currentUrl,
      });
    }
  }

  flushLogs() {
    const logFile = path.join(PATHS.logsDir, 'e2e-execution.log');
    fs.writeFileSync(logFile, `${this.logs.join('\n')}\n`);
    return logFile;
  }
}
