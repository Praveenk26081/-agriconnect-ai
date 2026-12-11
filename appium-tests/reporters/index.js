import path from 'node:path';
import { getReportUrl, PATHS } from '../config/capabilities.js';
import { writeAppiumHtmlReport } from './htmlReporter.js';
import { writeAppiumSummaryReport } from './summaryReporter.js';
import { writeAppiumExcelReport } from './xlsxWriter.js';

export function generateAppiumReports(results) {
  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const executed = total - skipped;
  const passRate = executed > 0 ? ((passed / executed) * 100).toFixed(1) : '0.0';

  const summary = {
    buildNumber: process.env.GITHUB_RUN_NUMBER || 'local',
    timestamp: new Date().toISOString(),
    total,
    passed,
    failed,
    skipped,
    passRate,
    reportUrl: getReportUrl(),
  };

  const excelPath = path.join(PATHS.excelDir, 'Automation_Test_Report.xlsx');
  const htmlPath = path.join(PATHS.htmlDir, 'execution-report.html');
  const summaryPath = path.join(PATHS.summaryDir, 'summary.md');

  writeAppiumExcelReport(excelPath, summary, results);
  writeAppiumHtmlReport(htmlPath, summary, results);
  writeAppiumSummaryReport(summaryPath, summary, results);

  return { summary, excelPath, htmlPath, summaryPath };
}
