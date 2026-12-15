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

export function getBaseUrl() {
  const raw = (process.env.BASE_URL || '').trim();
  if (!raw) {
    throw new Error(
      'BASE_URL environment variable is required and must point to the deployed GitHub Pages URL (e.g. https://<username>.github.io/<repo>/).'
    );
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid BASE_URL "${raw}". Expected a full HTTPS URL.`);
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') {
    throw new Error(
      `Localhost URLs are prohibited (${raw}). Selenium tests must run strictly against the live GitHub Pages deployment.`
    );
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Unsupported protocol in BASE_URL: ${parsed.protocol}`);
  }

  return raw.endsWith('/') ? raw : `${raw}/`;
}

export const CONFIG = {
  headless: process.env.HEADLESS !== 'false',
  defaultTimeoutMs: parseInt(process.env.SELENIUM_TIMEOUT_MS || '15000', 10),
  pageLoadTimeoutMs: parseInt(process.env.PAGE_LOAD_TIMEOUT_MS || '30000', 10),
};
