# Live GitHub Pages Deployment & Selenium E2E Testing Guide

This directory implements a Page Object Model (POM) Selenium WebDriver test suite in Node.js that runs **exclusively against the live deployed GitHub Pages URL** (localhost URLs are explicitly rejected).

---

## Folder Structure

```text
e2e-tests/
├── config/
│   └── env.js                     # Enforces non-localhost BASE_URL and headless Chrome config
├── core/
│   ├── basePage.js                # Shared Page Object interactions & screenshot capture
│   ├── driverFactory.js           # Headless ChromeDriver + browser log capture
│   └── testRunner.js              # Suite runner, failure screenshots, execution log writer
├── pages/
│   ├── AIPage.js
│   ├── AdminPage.js
│   ├── DashboardPage.js
│   ├── GovtPage.js
│   ├── LandingPage.js
│   ├── LoginPage.js
│   ├── MarketplacePage.js
│   └── RegisterPage.js
├── reporters/
│   ├── htmlReporter.js            # Generates Test Results/HTML/execution-report.html
│   ├── index.js                   # Orchestrates Excel, HTML & Markdown generation
│   ├── summaryReporter.js         # Generates Test Results/Summary/summary.md + Step Summary
│   └── xlsxWriter.js              # Generates Test Results/Excel/Automation_Test_Report.xlsx
├── suites/
│   ├── 01_landing.test.js
│   ├── 02_auth_rbac.test.js
│   ├── 03_dashboard_nav.test.js
│   ├── 04_marketplace.test.js
│   ├── 05_ai_govt_admin.test.js
│   └── runAll.js
└── package.json
```

---

## Required GitHub Repository Settings

1. **Enable GitHub Pages with GitHub Actions:**
   - Go to **Repository Settings -> Pages -> Build and deployment -> Source**
   - Select **GitHub Actions** (not "Deploy from a branch").
2. **Workflow Permissions:**
   - Go to **Settings -> Actions -> General -> Workflow permissions**
   - Ensure **Read and write permissions** (or `pages: write`, `id-token: write`, `contents: read` as declared in `.github/workflows/deploy-and-test.yml`) is allowed.
3. **Optional Repository Variables (`Settings -> Secrets and variables -> Actions -> Variables`):**
   - `VITE_SUPABASE_URL` — Public Supabase project URL for the deployed frontend
   - `VITE_SUPABASE_ANON_KEY` — Public Supabase anon/publishable key
   - `VITE_API_URL` — Deployed backend API URL (optional; frontend demo flows work standalone on GitHub Pages)
   - *No extra secrets are required for GitHub Pages deployment—the workflow uses GitHub's built-in `GITHUB_TOKEN` OIDC token (`id-token: write`).*

---

## Local Execution Guide (Against Live GitHub Pages URL)

> **Important:** `BASE_URL` must point to your live deployed GitHub Pages URL (`https://<github-username>.github.io/<repository-name>/`). Passing `localhost` or `127.0.0.1` will throw an error.

1. **Install E2E Dependencies:**
   ```bash
   cd e2e-tests
   npm install
   ```
2. **Run All Suites Headlessly Against Live GitHub Pages:**
   - **PowerShell (Windows):**
     ```powershell
     $env:BASE_URL="https://<github-username>.github.io/<repository-name>/"
     $env:HEADLESS="true"
     npm test
     ```
   - **Bash (macOS / Linux):**
     ```bash
     BASE_URL="https://<github-username>.github.io/<repository-name>/" HEADLESS=true npm test
     ```
3. **Run a Single Suite (Optional):**
   ```bash
   BASE_URL="https://<github-username>.github.io/<repository-name>/" npm run test:auth
   ```
4. **Inspect Generated Outputs under `Test Results/`:**
   - `Test Results/Excel/Automation_Test_Report.xlsx`
   - `Test Results/HTML/execution-report.html`
   - `Test Results/Summary/summary.md`
   - `Test Results/Screenshots/`
   - `Test Results/Logs/e2e-execution.log`

---

## CI/CD Execution Guide

1. Push to `main` or `master` (or trigger manually via **Actions -> Deploy to GitHub Pages and Run Live Selenium E2E -> Run workflow**).
2. The `deploy` job builds `frontend/` with `VITE_BASE_PATH="/<repository-name>/"`, copies `index.html` to `404.html` for SPA routing, and deploys to GitHub Pages.
3. The `e2e-test` job waits until the live GitHub Pages URL returns HTTP `200`, launches headless Chrome via Selenium WebDriver against that live URL, generates all reports, uploads `live-github-pages-e2e-reports` artifacts (`if: always()`), and publishes the summary to the GitHub Actions run page.
4. On `pull_request`, the workflow skips deployment and runs Selenium only if the live GitHub Pages URL already returns HTTP `200`.
