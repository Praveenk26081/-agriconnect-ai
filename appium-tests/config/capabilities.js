import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const RESULTS_ROOT = path.join(REPO_ROOT, 'Test Results');

export const PATHS = {
  resultsRoot: RESULTS_ROOT,
  excelDir: path.join(RESULTS_ROOT, 'Excel'),
  htmlDir: path.join(RESULTS_ROOT, 'HTML'),
  screenshotsDir: path.join(RESULTS_ROOT, 'Screenshots'),
  logsDir: path.join(RESULTS_ROOT, 'Logs'),
  summaryDir: path.join(RESULTS_ROOT, 'Summary'),
};

export const DEFAULT_APK_PATH = path.resolve(
  REPO_ROOT,
  'frontend',
  'android',
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk'
);

export function getAppiumConfig() {
  const serverUrl = new URL(process.env.APPIUM_SERVER_URL || 'http://127.0.0.1:4723');
  return {
    hostname: serverUrl.hostname,
    port: parseInt(serverUrl.port || '4723', 10),
    path: serverUrl.pathname || '/',
    logLevel: process.env.WDIO_LOG_LEVEL || 'warn',
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '13',
      'appium:appPackage': 'ai.agriconnect.app',
      'appium:appActivity': 'ai.agriconnect.app.MainActivity',
      'appium:app': process.env.APK_PATH || DEFAULT_APK_PATH,
      'appium:autoGrantPermissions': true,
      'appium:noReset': false,
      'appium:newCommandTimeout': 180,
      'appium:chromedriverAutodownload': true,
    },
  };
}

export function getReportUrl() {
  if (process.env.REPORT_URL) return process.env.REPORT_URL;
  const owner = process.env.GITHUB_REPOSITORY_OWNER || '<github-username>';
  const fullRepo = process.env.GITHUB_REPOSITORY || '';
  const repo = fullRepo.includes('/') ? fullRepo.split('/')[1] : '<repository-name>';
  return `https://${owner}.github.io/${repo}/reports/latest/execution-report.html`;
}
