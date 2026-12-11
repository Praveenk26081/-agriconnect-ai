import fs from 'node:fs';
import path from 'node:path';

export function buildAppiumSummaryMarkdown(summary, results) {
  const failedTests = results.filter((r) => r.status === 'FAILED');
  const failedBlock =
    failedTests.length > 0
      ? `\nFailed Tests:\n${failedTests
          .map((t) => `- **${t.suite} :: ${t.name}** — ${t.failureReason}`)
          .join('\n')}`
      : '';

  return `# Android Appium Test Summary

Build Number: ${summary.buildNumber}  
Execution Date: ${summary.timestamp}  

Total Tests: ${summary.total}  
Passed: ${summary.passed}  
Failed: ${summary.failed}  
Pass Rate: ${summary.passRate}%  

Report URL:
${summary.reportUrl}
${failedBlock}
`;
}

export function writeAppiumSummaryReport(outputPath, summary, results) {
  const md = buildAppiumSummaryMarkdown(summary, results);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, md);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  }
  return md;
}
