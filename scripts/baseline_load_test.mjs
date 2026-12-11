#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { writeXlsxWorkbook } from './security/lib/xlsx_writer.mjs';

/**
 * Zero-dependency Node.js Baseline / Load Test Runner.
 * Simulates N concurrent virtual users for D seconds and reports RPS + Min/Avg/P50/P95/Max latency.
 *
 * Usage:
 *   BASE_URL_API=http://127.0.0.1:8000 CONCURRENT_USERS=100 DURATION_SECONDS=60 node scripts/baseline_load_test.mjs
 */

const BASE_URL_API = (process.env.BASE_URL_API || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const BASE_URL_AI = (process.env.BASE_URL_AI || '').replace(/\/+$/, '');
let AUTH_TOKEN = process.env.AUTH_TOKEN || '';
const CONCURRENT_USERS = Math.max(1, parseInt(process.env.CONCURRENT_USERS || '100', 10));
const DURATION_SECONDS = Math.max(1, parseInt(process.env.DURATION_SECONDS || '60', 10));
const THINK_TIME_MS = Math.max(0, parseInt(process.env.THINK_TIME_MS || '20', 10));

const endpoints = [
  { url: `${BASE_URL_API}/`, auth: false },
  { url: `${BASE_URL_API}/api/v1/weather/forecast`, auth: false },
  { url: `${BASE_URL_API}/api/v1/govt/schemes`, auth: false },
];

if (BASE_URL_AI) {
  endpoints.push({ url: `${BASE_URL_AI}/`, auth: false });
}

async function ensureAuthToken() {
  if (AUTH_TOKEN) return AUTH_TOKEN;
  try {
    const stamp = Date.now();
    const email = `loadtest.${stamp}@example.com`;
    const pwd = `Load_${stamp}!X9`;
    await fetch(`${BASE_URL_API}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Load Benchmark User',
        email,
        password: pwd,
        role: 'farmer',
      }),
    });
    const loginRes = await fetch(`${BASE_URL_API}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pwd }),
    });
    if (loginRes.ok) {
      const data = await loginRes.json();
      if (data?.access_token) AUTH_TOKEN = data.access_token;
    }
  } catch {
    // Public endpoints only if auth setup failed
  }
  return AUTH_TOKEN;
}

const latencies = [];
const statusCodes = new Map();
let totalRequests = 0;
let networkErrors = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function virtualUser(id, stopAtMs) {
  let idx = id % endpoints.length;
  while (Date.now() < stopAtMs) {
    const target = endpoints[idx];
    const start = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(target.url, {
        method: 'GET',
        headers: target.auth && AUTH_TOKEN ? { Authorization: `Bearer ${AUTH_TOKEN}` } : undefined,
        signal: controller.signal,
      });
      await res.arrayBuffer();
      const elapsed = performance.now() - start;
      latencies.push(elapsed);
      totalRequests += 1;
      statusCodes.set(res.status, (statusCodes.get(res.status) || 0) + 1);
    } catch {
      networkErrors += 1;
      totalRequests += 1;
    } finally {
      clearTimeout(timer);
    }
    if (THINK_TIME_MS > 0) await sleep(THINK_TIME_MS);
    idx = (idx + 1) % endpoints.length;
  }
}

async function main() {
  await ensureAuthToken();
  if (AUTH_TOKEN) {
    endpoints.push(
      { url: `${BASE_URL_API}/api/v1/marketplace/products`, auth: true },
      { url: `${BASE_URL_API}/api/v1/labour/jobs`, auth: true },
      { url: `${BASE_URL_API}/api/v1/community/posts`, auth: true },
      { url: `${BASE_URL_API}/api/v1/dashboard/metrics`, auth: true },
      { url: `${BASE_URL_API}/api/v1/dashboard/tasks`, auth: true },
      { url: `${BASE_URL_API}/api/v1/settings/preferences`, auth: true },
      { url: `${BASE_URL_API}/api/v1/settings/iot-devices`, auth: true }
    );
  }
  console.log('='.repeat(64));
  console.log(`  AGRICONNECT AI - BASELINE LOAD TEST (${CONCURRENT_USERS} VIRTUAL USERS)`);
  console.log('='.repeat(64));
  console.log(`Virtual Users (Concurrency): ${CONCURRENT_USERS}`);
  console.log(`Test Duration:               ${DURATION_SECONDS} seconds`);
  console.log(`Target API Base:             ${BASE_URL_API}`);
  console.log(`Target Endpoints:            ${endpoints.length}`);
  console.log('Running load test...\n');

  const startMs = Date.now();
  const stopAtMs = startMs + DURATION_SECONDS * 1000;

  await Promise.all(
    Array.from({ length: CONCURRENT_USERS }, (_, i) => virtualUser(i, stopAtMs))
  );

  const actualSeconds = (Date.now() - startMs) / 1000;
  const rps = actualSeconds > 0 ? totalRequests / actualSeconds : 0;
  const successRate = ((totalRequests - networkErrors) / Math.max(1, totalRequests)) * 100;

  latencies.sort((a, b) => a - b);
  const sum = latencies.reduce((acc, v) => acc + v, 0);
  const minMs = latencies.length ? latencies[0] : 0;
  const maxMs = latencies.length ? latencies[latencies.length - 1] : 0;
  const avgMs = latencies.length ? sum / latencies.length : 0;
  const p50Ms = latencies.length ? latencies[Math.floor(latencies.length * 0.5)] : 0;
  const p95Ms = latencies.length ? latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95))] : 0;

  console.log('='.repeat(64));
  console.log('                 LOAD TEST EXECUTION RESULTS');
  console.log('='.repeat(64));
  console.log(`Total Requests Processed:  ${totalRequests.toLocaleString()}`);
  console.log(`Actual Duration:           ${actualSeconds.toFixed(2)} seconds`);
  console.log(`Requests Per Second (RPS): ${rps.toFixed(2)} req/sec`);
  console.log(`Network Success Rate:      ${successRate.toFixed(2)}%`);
  console.log(`Network / Timeout Errors:  ${networkErrors}`);
  console.log('-'.repeat(64));
  console.log('HTTP STATUS CODES BREAKDOWN:');
  for (const [code, count] of [...statusCodes.entries()].sort((a, b) => a[0] - b[0])) {
    const pct = ((count / Math.max(1, totalRequests)) * 100).toFixed(1);
    console.log(`  HTTP ${code}: ${count.toLocaleString()} requests (${pct}%)`);
  }
  console.log('-'.repeat(64));
  console.log('RESPONSE TIME / LATENCY METRICS:');
  console.log(`  Fastest Response (Min):  ${minMs.toFixed(2)} ms`);
  console.log(`  Average Latency:         ${avgMs.toFixed(2)} ms`);
  console.log(`  Median Latency (P50):    ${p50Ms.toFixed(2)} ms`);
  console.log(`  95th Percentile (P95):   ${p95Ms.toFixed(2)} ms`);
  console.log(`  Slowest Response (Max):  ${maxMs.toFixed(2)} ms`);
  console.log('='.repeat(64));

  const outDir = path.join(process.cwd(), 'Test Results', 'Load');
  fs.mkdirSync(outDir, { recursive: true });
  const report = {
    executed_at: new Date().toISOString(),
    virtual_users: CONCURRENT_USERS,
    duration_seconds: Number(actualSeconds.toFixed(2)),
    total_requests: totalRequests,
    network_errors: networkErrors,
    rps: Number(rps.toFixed(2)),
    status_codes: Object.fromEntries(statusCodes),
    latency_ms: {
      min: Number(minMs.toFixed(2)),
      avg: Number(avgMs.toFixed(2)),
      p50: Number(p50Ms.toFixed(2)),
      p95: Number(p95Ms.toFixed(2)),
      max: Number(maxMs.toFixed(2)),
    },
  };

  fs.writeFileSync(path.join(outDir, 'baseline-load-results.json'), JSON.stringify(report, null, 2));
  const md = `# Baseline Load Test Summary

- **Virtual Users:** ${CONCURRENT_USERS}
- **Duration:** ${report.duration_seconds}s
- **Total Requests:** ${totalRequests.toLocaleString()}
- **Throughput (RPS):** **${report.rps} req/sec**
- **Network Errors:** ${networkErrors}

## Response Time Metrics
| Metric | Value |
| :--- | :---: |
| Fastest (Min) | ${report.latency_ms.min} ms |
| Average | ${report.latency_ms.avg} ms |
| Median (P50) | ${report.latency_ms.p50} ms |
| 95th Percentile (P95) | ${report.latency_ms.p95} ms |
| Slowest (Max) | ${report.latency_ms.max} ms |
`;
  fs.writeFileSync(path.join(outDir, 'baseline-load-summary.md'), md);

  writeXlsxWorkbook(path.join(outDir, 'Baseline_Load_Test_Report.xlsx'), [
    {
      name: 'Load Test Summary',
      boldFirstCol: true,
      headers: ['Metric', 'Measured Value', 'Target / Description'],
      colWidths: [30, 22, 52],
      rows: [
        ['Executed At', report.executed_at, 'Timestamp of load test execution'],
        ['Virtual Users (Concurrency)', CONCURRENT_USERS, 'Expected concurrent user load'],
        ['Test Duration (Seconds)', report.duration_seconds, 'Continuous test window'],
        ['Total Requests Processed', totalRequests, 'Total HTTP requests sent across all virtual users'],
        ['Requests Per Second (RPS)', report.rps, 'Sustained API throughput'],
        ['Network Success Rate', `${successRate.toFixed(2)}%`, 'Requests completed without socket/timeout errors'],
        ['Network / Timeout Errors', networkErrors, 'Failed connections or timeouts'],
        ['Fastest Response (Min)', `${report.latency_ms.min} ms`, 'Minimum response latency observed'],
        ['Average Latency', `${report.latency_ms.avg} ms`, 'Mean response latency'],
        ['Median Latency (P50)', `${report.latency_ms.p50} ms`, '50th percentile response latency'],
        ['95th Percentile (P95)', `${report.latency_ms.p95} ms`, '95th percentile tail latency'],
        ['Slowest Response (Max)', `${report.latency_ms.max} ms`, 'Maximum response latency observed'],
      ],
    },
    {
      name: 'HTTP Status Breakdown',
      boldFirstCol: true,
      headers: ['HTTP Status Code', 'Request Count', 'Percentage'],
      colWidths: [22, 20, 20],
      rows: [...statusCodes.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([code, count]) => [
          `HTTP ${code}`,
          count,
          `${((count / Math.max(1, totalRequests)) * 100).toFixed(1)}%`,
        ]),
    },
    {
      name: 'Target Endpoints',
      boldFirstCol: true,
      headers: ['Endpoint URL', 'Method', 'Auth Required'],
      colWidths: [54, 12, 18],
      rows: endpoints.map((e) => [e.url, 'GET', e.auth ? 'Yes (Bearer JWT)' : 'No (Public)']),
    },
  ]);
  console.log(`Excel report generated: ${path.join(outDir, 'Baseline_Load_Test_Report.xlsx')}`);
}

main().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
