#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Non-destructive, detection-only DAST security checker.
 * Safely verifies auth enforcement, security headers, CORS, OpenAPI exposure,
 * invalid JWT rejection, and rate-limit headers when a live URL is provided.
 * Usage: node scripts/security/dast_check.mjs [baseUrl] [outPath]
 */

const baseUrl = (process.argv[2] || process.env.API_BASE_URL || '').replace(/\/+$/, '');
const outPath = path.resolve(process.argv[3] || path.join(process.cwd(), 'Vulnerability Test Results', '.scan', 'dast.json'));

const result = {
  executed_at: new Date().toISOString(),
  target_url: baseUrl || null,
  status: 'skipped',
  reason: '',
  checks: [],
};

async function safeFetch(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  if (!baseUrl) {
    result.reason = 'No API_BASE_URL provided; live DAST checks skipped cleanly.';
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
    console.log(result.reason);
    return;
  }

  try {
    const health = await safeFetch(`${baseUrl}/`);
    result.status = 'completed';
    result.checks.push({
      check: 'Healthcheck Reachability',
      endpoint: '/',
      status_code: health.status,
      finding: health.ok ? 'Pass' : 'Unexpected Status',
    });

    // 1. Security headers inspection
    const requiredHeaders = [
      'strict-transport-security',
      'x-content-type-options',
      'x-frame-options',
      'content-security-policy',
      'referrer-policy',
    ];
    const missingHeaders = requiredHeaders.filter((h) => !health.headers.get(h));
    result.checks.push({
      check: 'Security Headers',
      endpoint: '/',
      missing_headers: missingHeaders,
      finding: missingHeaders.length > 0 ? 'Medium - Missing security headers' : 'Pass',
    });

    // 2. CORS arbitrary origin reflection check
    const corsRes = await safeFetch(`${baseUrl}/`, {
      headers: { Origin: 'https://untrusted-origin.example' },
    });
    const acao = corsRes.headers.get('access-control-allow-origin');
    const acac = corsRes.headers.get('access-control-allow-credentials');
    result.checks.push({
      check: 'CORS Origin Policy',
      endpoint: '/',
      acao,
      acac,
      finding: (acao === '*' || acao === 'https://untrusted-origin.example') && acac === 'true'
        ? 'High - Permissive CORS with credentials'
        : 'Pass',
    });

    // 3. Unauthenticated access check on sensitive/admin GET routes (read-only)
    const sensitiveRoutes = [
      '/api/v1/admin/stats',
      '/api/v1/admin/users',
      '/api/v1/farmer/farms',
      '/api/v1/notifications/',
      '/api/v1/settings/security-sessions',
    ];
    for (const route of sensitiveRoutes) {
      const r = await safeFetch(`${baseUrl}${route}`);
      result.checks.push({
        check: 'Unauthenticated Access Enforcement',
        endpoint: route,
        status_code: r.status,
        finding: r.status === 200 ? 'Critical/High - Accessible without authentication' : 'Pass (Auth enforced)',
      });
    }

    // 4. Invalid JWT token rejection check
    const badJwtRes = await safeFetch(`${baseUrl}/api/v1/notifications/`, {
      headers: { Authorization: 'Bearer invalid.malformed.jwt' },
    });
    result.checks.push({
      check: 'Invalid JWT Rejection',
      endpoint: '/api/v1/notifications/',
      status_code: badJwtRes.status,
      finding: badJwtRes.status === 401 ? 'Pass' : 'High - Invalid JWT not rejected with 401',
    });

    // 5. OpenAPI / Swagger exposure check
    const docsRes = await safeFetch(`${baseUrl}/docs`);
    result.checks.push({
      check: 'Swagger / OpenAPI Exposure',
      endpoint: '/docs',
      status_code: docsRes.status,
      finding: docsRes.status === 200 ? 'Medium - Interactive API docs exposed' : 'Pass',
    });

    // 6. Benign rate-limit header presence check (5 quick GETs)
    let rateHeadersPresent = false;
    for (let i = 0; i < 5; i++) {
      const rl = await safeFetch(`${baseUrl}/`);
      if (rl.headers.get('x-ratelimit-limit') || rl.headers.get('retry-after') || rl.status === 429) {
        rateHeadersPresent = true;
      }
    }
    result.checks.push({
      check: 'Rate Limiting Headers',
      endpoint: '/',
      finding: rateHeadersPresent ? 'Pass' : 'Medium - No rate-limit headers observed',
    });
  } catch (err) {
    result.status = 'skipped';
    result.reason = `Target ${baseUrl} unreachable (${err.message}); non-destructive DAST skipped.`;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(`DAST check status: ${result.status}`);
}

run();
