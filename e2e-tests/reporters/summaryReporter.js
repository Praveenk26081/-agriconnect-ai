import fs from 'node:fs';
import path from 'node:path';

export function buildSummaryMarkdown(summary, results) {
  const failedTests = results.filter((r) => r.status === 'FAILED');
  const failedBlock =
    failedTests.length > 0
      ? failedTests
          .map((t) => `- **${t.suite} :: ${t.name}**\n  - Failure Reason: ${t.failureReason}`)
          .join('\n')
      : '- None (All executed tests passed)';

  return `# Live GitHub Pages E2E Test Summary

Deployment URL:
${summary.baseUrl}

Total Tests: ${summary.total}  
Passed: ${summary.passed}  
Failed: ${summary.failed}  
Skipped: ${summary.skipped}  
Pass Percentage: ${summary.passPercentage}%

Failed Tests:
${failedBlock}
`;
}

export function writeSummaryReport(outputPath, summary, results) {
  const md = buildSummaryMarkdown(summary, results);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, md);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  }
  return md;
}
