import fs from 'node:fs';
import path from 'node:path';
import { PATHS } from '../config/capabilities.js';

export class AppiumTestRunner {
  constructor(driver) {
    this.driver = driver;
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
        id: `APP-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'SKIPPED',
        durationMs: 0,
        failureReason: skipReason || 'Skipped',
        screenshotPath: '',
      });
      return;
    }

    const start = Date.now();
    this.log(`START [${suiteName}] ${testName}`);
    try {
      await fn();
      const durationMs = Date.now() - start;
      const safeName = `${suiteName}_${testName}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 75);
      const shotPath = path.join(PATHS.screenshotsDir, `PASS_${safeName}.png`);
      let relShot = '';
      try {
        await this.driver.saveScreenshot(shotPath);
        relShot = path.relative(PATHS.resultsRoot, shotPath).replace(/\\/g, '/');
      } catch {
        // ignore
      }
      this.log(`PASS [${suiteName}] ${testName} (${durationMs} ms)`);
      this.results.push({
        id: `APP-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'PASS',
        durationMs,
        failureReason: '',
        screenshotPath: relShot,
      });
    } catch (err) {
      const durationMs = Date.now() - start;
      const safeName = `${suiteName}_${testName}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 75);
      const shotPath = path.join(PATHS.screenshotsDir, `FAIL_${safeName}.png`);
      let relShot = '';
      try {
        await this.driver.saveScreenshot(shotPath);
        relShot = path.relative(PATHS.resultsRoot, shotPath).replace(/\\/g, '/');
      } catch {
        // ignore
      }
      const reason = err?.message || String(err);
      this.log(`FAIL [${suiteName}] ${testName} (${durationMs} ms) -> ${reason}`);
      this.results.push({
        id: `APP-${String(this.results.length + 1).padStart(2, '0')}`,
        suite: suiteName,
        name: testName,
        status: 'FAILED',
        durationMs,
        failureReason: reason,
        screenshotPath: relShot,
      });
    }
  }

  flushLogs() {
    const logFile = path.join(PATHS.logsDir, 'appium-e2e.log');
    fs.writeFileSync(logFile, `${this.logs.join('\n')}\n`);
    return logFile;
  }
}
