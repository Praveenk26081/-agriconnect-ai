# Automated Backend Security Assessment Toolkit

This directory provides a framework-agnostic, zero-dependency Node.js security automation suite alongside GitHub Actions integration ([`.github/workflows/security-review.yml`](../../.github/workflows/security-review.yml)).

## Included Scripts

| Script | Purpose |
| :--- | :--- |
| `detect_stack.mjs` | Automatically detects backend languages, frameworks (FastAPI, Django, Flask, Express, NestJS, Spring Boot, Go, .NET, Laravel, Rails), databases, and manifests. |
| `discover_endpoints.mjs` | Extracts REST API endpoints, HTTP methods, auth dependencies, expected roles, and controller file locations. |
| `dependency_scan.mjs` | Audits package manifests (`requirements.txt`, `Dockerfile`) for unpinned constraints and known CVEs, and merges CI outputs from `Trivy` and `pip-audit`. |
| `sast_scan.mjs` | Scans source code, `.env` files, CORS, auth/RBAC, file uploads, RLS policies, and containers, and merges CI outputs from `Semgrep` and `Gitleaks`. |
| `dast_check.mjs` | Runs detection-only, non-destructive HTTP security checks (missing auth, invalid JWT rejection, CORS reflection, security headers, Swagger exposure, rate-limit headers) when `API_BASE_URL` is provided. |
| `generate_reports.mjs` | Generates Markdown reports and 4-sheet `.xlsx` workbooks inside `Vulnerability Test Results/` and writes `$GITHUB_STEP_SUMMARY`. |
| `lib/xlsx_writer.mjs` | Zero-dependency OOXML `.xlsx` writer for Node.js. |

---

## Local Usage (Windows / macOS / Linux)

**Prerequisites:** Node.js 20+ (no external `npm install` required).

```bash
# 1. Run full static assessment & report generation
node scripts/security/detect_stack.mjs
node scripts/security/discover_endpoints.mjs
node scripts/security/dependency_scan.mjs
node scripts/security/sast_scan.mjs
node scripts/security/dast_check.mjs
node scripts/security/generate_reports.mjs
```

### Optional: Run Non-Destructive Live DAST Against a Local Server

Start the backend server locally, then pass the base URL to `dast_check.mjs`:

```bash
node scripts/security/dast_check.mjs http://127.0.0.1:8000
node scripts/security/generate_reports.mjs
```

### Optional: Enforce Critical Gate Locally

```bash
node scripts/security/generate_reports.mjs . --fail-on-critical
```

---

## Generated Deliverables

All reports are written to `Vulnerability Test Results/`:

- `security-review.md` — Full 8-phase technical security assessment
- `executive-summary.md` — Executive risk score, severity breakdown, and prioritized roadmap
- `dependency-report.md` — Package inventory, CVE analysis, and upgrade guidance
- `findings.xlsx` — 4-sheet Excel workbook (`Security Findings`, `Endpoint Inventory`, `Dependency Vulnerabilities`, `Risk Summary`)
- `endpoint-inventory.xlsx` — 4-sheet Excel workbook (`Security Findings`, `Endpoint Inventory`, `Dependency Vulnerabilities`, `Risk Summary`)

---

## GitHub Actions Setup

1. Commit `.github/workflows/security-review.yml` and `scripts/security/`.
2. (Optional) Configure repository variable `API_BASE_URL` under **Settings -> Secrets and variables -> Actions -> Variables** if you want the workflow to run non-destructive live DAST checks against a staging server.
3. The workflow runs automatically on `push`, `pull_request`, or manual **Run workflow**, publishes a summary to the GitHub Actions run page, uploads `security-review-reports` artifacts, and **fails only if Critical vulnerabilities are detected**.
