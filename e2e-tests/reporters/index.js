import fs from 'node:fs';
import path from 'node:path';
import { PATHS } from '../config/env.js';
import { writeHtmlReport } from './htmlReporter.js';
import { writeSummaryReport } from './summaryReporter.js';
import { writeAutomationExcel } from './xlsxWriter.js';

export function generateAllReports(baseUrl, results) {
  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const executed = total - skipped;
  const passPercentage = executed > 0 ? ((passed / executed) * 100).toFixed(1) : '0.0';

  const summary = {
    baseUrl,
    timestamp: new Date().toISOString(),
    total,
    passed,
    failed,
    skipped,
    passPercentage,
  };

  const excelPath = path.join(PATHS.excelDir, 'Automation_Test_Report.xlsx');
  const namedExcelPath = path.join(PATHS.excelDir, 'Selenium_Automation_Test_Report.xlsx');
  const htmlPath = path.join(PATHS.htmlDir, 'execution-report.html');
  const namedHtmlPath = path.join(PATHS.htmlDir, 'selenium-execution-report.html');
  const summaryPath = path.join(PATHS.summaryDir, 'summary.md');
  const jsonPath = path.join(PATHS.summaryDir, 'selenium-results.json');

  writeAutomationExcel(excelPath, summary, results);
  fs.copyFileSync(excelPath, namedExcelPath);

  writeHtmlReport(htmlPath, summary, results);
  fs.copyFileSync(htmlPath, namedHtmlPath);

  writeSummaryReport(summaryPath, summary, results);
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify({ summary, results }, null, 2));

  return { summary, excelPath, namedExcelPath, htmlPath, summaryPath, jsonPath };
}
