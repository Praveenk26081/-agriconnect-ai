import fs from 'node:fs';
import path from 'node:path';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function writeAppiumHtmlReport(outputPath, summary, results) {
  const rows = results
    .map((r) => {
      const badgeClass =
        r.status === 'PASS' ? 'pass' : r.status === 'FAILED' ? 'fail' : 'skip';
      const shotHtml = r.screenshotPath
        ? `<a href="../${esc(r.screenshotPath)}" target="_blank">Screenshot</a>`
        : '-';
      return `<tr>
        <td><strong>${esc(r.id)}</strong></td>
        <td>${esc(r.suite)}</td>
        <td>${esc(r.name)}</td>
        <td><span class="badge ${badgeClass}">${esc(r.status)}</span></td>
        <td>${esc(r.durationMs)} ms</td>
        <td class="reason">${esc(r.failureReason || '-')}</td>
        <td>${shotHtml}</td>
      </tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AgriConnect AI — Android Appium E2E Report (Build #${esc(summary.buildNumber)})</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; background: #f8fafc; color: #1e293b; }
    .container { max-width: 1200px; margin: 32px auto; padding: 0 20px; }
    .header { background: #1b5e20; color: #fff; padding: 24px 28px; border-radius: 16px; margin-bottom: 24px; }
    .header h1 { margin: 0 0 8px; font-size: 24px; }
    .header p { margin: 4px 0; font-size: 13px; opacity: 0.94; }
    .header a { color: #bbf7d0; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-bottom: 24px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; }
    .card .label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700; }
    .card .val { font-size: 28px; font-weight: 800; margin-top: 6px; }
    .val.pass { color: #15803d; }
    .val.fail { color: #b91c1c; }
    .val.skip { color: #b45309; }
    .links { margin-bottom: 18px; display: flex; gap: 12px; flex-wrap: wrap; font-size: 13px; }
    .links a { background: #fff; border: 1px solid #cbd5e1; padding: 8px 14px; border-radius: 10px; color: #0f172a; text-decoration: none; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; color: #334155; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; }
    .badge.pass { background: #dcfce7; color: #166534; }
    .badge.fail { background: #fee2e2; color: #991b1b; }
    .badge.skip { background: #fef3c7; color: #92400e; }
    .reason { max-width: 340px; word-break: break-word; color: #475569; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Android Appium E2E Execution Report</h1>
      <p>Build Number: <strong>#${esc(summary.buildNumber)}</strong> | Execution Date: ${esc(summary.timestamp)}</p>
      <p>Target App: <code>ai.agriconnect.app</code> (Capacitor Android APK)</p>
    </div>
    <div class="cards">
      <div class="card"><div class="label">Total Tests</div><div class="val">${summary.total}</div></div>
      <div class="card"><div class="label">Passed</div><div class="val pass">${summary.passed}</div></div>
      <div class="card"><div class="label">Failed</div><div class="val fail">${summary.failed}</div></div>
      <div class="card"><div class="label">Skipped</div><div class="val skip">${summary.skipped}</div></div>
      <div class="card"><div class="label">Pass Rate</div><div class="val">${summary.passRate}%</div></div>
    </div>
    <div class="links">
      <a href="../Logs/appium-e2e.log" target="_blank">Appium Execution Logs</a>
      <a href="../Summary/summary.md" target="_blank">Markdown Summary</a>
      <a href="../index.html">All Build History</a>
    </div>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Suite</th>
          <th>Test Name</th>
          <th>Status</th>
          <th>Duration</th>
          <th>Failure Reason</th>
          <th>Screenshot</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </div>
</body>
</html>`;

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html);
}
