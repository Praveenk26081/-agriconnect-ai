import fs from 'node:fs';
import path from 'node:path';
import { PATHS } from '../config/capabilities.js';

export class AppiumTestRunner {
  constructor(driver) {
    this.driver = driver;
    this.results = [];
    this.logs = [];
    this.seenSuites = new Set();
    fs.mkdirSync(PATHS.screenshotsDir, { recursive: true });
    fs.mkdirSync(PATHS.logsDir, { recursive: true });
  }

  log(line) {
    const entry = `[${new Date().toISOString()}] ${line}`;
    this.logs.push(entry);
    console.log(entry);
  }

  async runTest(suiteName, testName, fn, { skip = false, skipReason = '' } = {}) {
    const idx = this.results.length + 1;
    const id = `APP-${String(idx).padStart(3, '0')}`;

    if (skip) {
      this.log(`SKIP [${suiteName}] ${testName} - ${skipReason}`);
      this.results.push({
        id,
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
      let relShot = '';
      const shouldSnap = !this.seenSuites.has(suiteName) || idx % 50 === 0;
      this.seenSuites.add(suiteName);
      if (shouldSnap) {
        const safeName = `${suiteName}_${id}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
        const shotPath = path.join(PATHS.screenshotsDir, `PASS_${safeName}.png`);
        try {
          await this.driver.saveScreenshot(shotPath);
          relShot = path.relative(PATHS.resultsRoot, shotPath).replace(/\\/g, '/');
        } catch {
          // ignore
        }
      }
      this.log(`PASS [${suiteName}] ${testName} (${durationMs} ms)`);
      this.results.push({
        id,
        suite: suiteName,
        name: testName,
        status: 'PASS',
        durationMs,
        failureReason: '',
        screenshotPath: relShot,
      });
    } catch (err) {
      const durationMs = Date.now() - start;
      const safeName = `${suiteName}_${id}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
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
        id,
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
    const logPath = path.join(PATHS.logsDir, 'appium-e2e.log');
    fs.writeFileSync(logPath, `${this.logs.join('\n')}\n`);
    return logPath;
  }
}
