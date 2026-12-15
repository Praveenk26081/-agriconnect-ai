#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Assembles GitHub Pages site directory preserving:
 * - frontend/dist/* at root (so the live AgriConnect AI web app stays deployed at /)
 * - reports/latest/{execution-report.html, summary.md, screenshots/, logs/, excel/}
 * - reports/history/build-XXX/{execution-report.html, summary.md, screenshots/, logs/, excel/}
 * - reports/index.html (portal linking to latest, Excel downloads & build history)
 */

const rootDir = path.resolve(process.argv[2] || process.cwd());
const resultsDir = path.join(rootDir, 'Test Results');
const vulnDir = path.join(rootDir, 'Vulnerability Test Results');
const siteDir = path.join(rootDir, 'pages-site');
const cacheHistoryDir = path.join(rootDir, 'pages-history-cache', 'history');
const buildNumRaw = process.env.GITHUB_RUN_NUMBER || '1';
const buildFolder = `build-${String(buildNumRaw).padStart(3, '0')}`;

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function copyExcelFiles(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.xlsx') && !entry.name.startsWith('~$')) {
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

function rewriteHtmlForHostedFolder(html, indexHref) {
  return html
    .replace(/\.\.\/Screenshots\//g, 'screenshots/')
    .replace(/\.\.\/Logs\//g, 'logs/')
    .replace(/\.\.\/Summary\/summary\.md/g, 'summary.md')
    .replace(/\.\.\/index\.html/g, indexHref);
}

function populateReportBundle(targetDir, indexHref) {
  fs.mkdirSync(path.join(targetDir, 'screenshots'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'logs'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'excel'), { recursive: true });

  for (const fname of ['execution-report.html', 'selenium-execution-report.html', 'appium-execution-report.html']) {
    const srcHtml = path.join(resultsDir, 'HTML', fname);
    if (fs.existsSync(srcHtml)) {
      const rawHtml = fs.readFileSync(srcHtml, 'utf8');
      fs.writeFileSync(path.join(targetDir, fname), rewriteHtmlForHostedFolder(rawHtml, indexHref));
    }
  }

  const srcSummary = path.join(resultsDir, 'Summary', 'summary.md');
  if (fs.existsSync(srcSummary)) {
    fs.copyFileSync(srcSummary, path.join(targetDir, 'summary.md'));
  }

  copyDir(path.join(resultsDir, 'Screenshots'), path.join(targetDir, 'screenshots'));
  copyDir(path.join(resultsDir, 'Logs'), path.join(targetDir, 'logs'));
  copyExcelFiles(path.join(resultsDir, 'Excel'), path.join(targetDir, 'excel'));
  copyExcelFiles(path.join(resultsDir, 'Load'), path.join(targetDir, 'excel'));
  copyExcelFiles(vulnDir, path.join(targetDir, 'excel'));
}

// 1. Preserve frontend/dist at site root if built
const frontendDist = path.join(rootDir, 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  copyDir(frontendDist, siteDir);
} else {
  fs.mkdirSync(siteDir, { recursive: true });
}

const reportsRoot = path.join(siteDir, 'reports');
const latestDir = path.join(reportsRoot, 'latest');
const historyDir = path.join(reportsRoot, 'history');

// 2. Restore prior cached history builds
if (fs.existsSync(cacheHistoryDir)) {
  copyDir(cacheHistoryDir, historyDir);
}

// 3. Populate latest/ and history/build-XXX/
fs.rmSync(latestDir, { recursive: true, force: true });
populateReportBundle(latestDir, '../index.html');
populateReportBundle(path.join(historyDir, buildFolder), '../../index.html');

// 4. Persist updated history back into cache folder for next CI run
fs.mkdirSync(path.dirname(cacheHistoryDir), { recursive: true });
copyDir(historyDir, cacheHistoryDir);

const latestExcels = fs.existsSync(path.join(latestDir, 'excel'))
  ? fs.readdirSync(path.join(latestDir, 'excel')).filter((f) => f.endsWith('.xlsx'))
  : [];

const builds = fs.existsSync(historyDir)
  ? fs.readdirSync(historyDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
      .reverse()
  : [];

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AgriConnect AI — Live Testing & Excel Reports Portal</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; background: #f8fafc; color: #1e293b; }
    .wrap { max-width: 920px; margin: 40px auto; padding: 0 20px; }
    .hero { background: #1b5e20; color: #fff; padding: 24px 28px; border-radius: 16px; margin-bottom: 24px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 18px; }
    a.btn { display: inline-block; background: #2e7d32; color: #fff; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 700; margin-right: 10px; }
    ul { list-style: none; padding: 0; margin: 0; }
    li { padding: 10px 0; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; gap: 12px; }
    li:last-child { border-bottom: none; }
    a { color: #1b5e20; font-weight: 600; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <h1>AgriConnect AI — Testing & Excel Reports</h1>
      <p>Unified Live Web App, Selenium E2E (325 cases), Android Appium E2E (310 cases), Security Audit (300+ cases), and 100-VU Baseline Load Testing reports.</p>
    </div>
    <div class="card">
      <h2>Latest Execution (Build ${buildFolder})</h2>
      <a class="btn" href="./latest/execution-report.html">Open Latest Execution HTML</a>
      <a class="btn" href="./latest/selenium-execution-report.html">Selenium Report (325)</a>
      <a class="btn" href="./latest/appium-execution-report.html">Appium Report (310)</a>
      <a class="btn" href="../">Open Live Web App</a>
    </div>
    <div class="card">
      <h2>Downloadable Excel Reports (.xlsx)</h2>
      <ul>
        ${latestExcels.length ? latestExcels.map((f) => `<li><span>${f}</span><a href="./latest/excel/${f}">Download .xlsx</a></li>`).join('\n        ') : '<li><span>No Excel files packaged</span><span>-</span></li>'}
      </ul>
    </div>
    <div class="card">
      <h2>Execution History</h2>
      <ul>
        ${builds.map((b) => `<li><span>${b}</span><span><a href="./history/${b}/execution-report.html">HTML Report</a> | <a href="./history/${b}/summary.md">Summary</a></span></li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(reportsRoot, 'index.html'), indexHtml);
console.log(`Prepared GitHub Pages reports at ${reportsRoot} (latest + ${buildFolder}, ${latestExcels.length} Excel files)`);
