# Android Appium E2E Framework & GitHub Pages Report Hosting

Automated Android mobile end-to-end testing for the **AgriConnect AI** Capacitor Android APK (`ai.agriconnect.app`) using **Appium 2 (UiAutomator2)** + **WebdriverIO** (Page Object Model), with automatic HTML report publishing to **GitHub Pages**.

---

## Folder Structure

```text
appium-tests/
├── config/
│   └── capabilities.js           # UiAutomator2 capabilities, APK path & REPORT_URL builder
├── core/
│   ├── baseScreen.js             # Shared mobile POM interactions
│   ├── driverFactory.js          # WebdriverIO Appium session + NATIVE_APP / WEBVIEW switching
│   └── testRunner.js             # Timing, screenshot capture & execution logs
├── screens/
│   ├── DashboardScreen.js
│   ├── LandingScreen.js
│   ├── LoginScreen.js
│   ├── MarketplaceScreen.js
│   └── ModulesScreen.js
├── suites/
│   ├── 01_app_launch.test.js
│   ├── 02_auth_mobile.test.js
│   ├── 03_marketplace.test.js
│   ├── 04_ai_govt_admin.test.js
│   └── runAll.js
├── reporters/
│   ├── htmlReporter.js           # Test Results/HTML/execution-report.html
│   ├── index.js
│   ├── summaryReporter.js        # Test Results/Summary/summary.md + $GITHUB_STEP_SUMMARY
│   └── xlsxWriter.js             # Test Results/Excel/Automation_Test_Report.xlsx
└── package.json

scripts/ci/
└── prepare_pages_reports.mjs     # Builds reports/latest/ and reports/history/build-XXX/ for Pages

.github/workflows/
├── android-e2e.yml               # Builds APK, boots emulator, runs Appium, uploads artifacts
└── deploy-reports.yml            # Publishes Test Results to GitHub Pages (latest + history)
```

---

## GitHub Pages Report Hosting Structure

Published under `https://<github-username>.github.io/<repository-name>/`:

```text
reports/
├── index.html                    # Build portal linking to latest + history
├── latest/
│   ├── execution-report.html
│   ├── summary.md
│   ├── screenshots/
│   └── logs/
└── history/
    ├── build-001/
    ├── build-002/
    └── build-003/
```

**Live Report URL:**  
`https://<github-username>.github.io/<repository-name>/reports/latest/execution-report.html`

---

## Setup Instructions

### 1. GitHub Repository Settings
1. Enable **Settings -> Pages -> Build and deployment -> Source -> GitHub Actions**.
2. Ensure **Settings -> Actions -> General -> Workflow permissions** permits workflow `GITHUB_TOKEN` (`pages: write`, `id-token: write`, `contents: read`).
3. *(Optional)* Set repository variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

### 2. Local Android + Appium Execution
1. Install Android Studio / SDK Platform Tools (`adb`), Java 17, and Node.js 20+.
2. Build the debug APK:
   ```bash
   cd frontend
   npm install
   npm run build
   npx cap sync android
   cd android
   ./gradlew assembleDebug
   ```
3. Start an Android Emulator (`adb devices` should show the device) and install Appium 2:
   ```bash
   npm install -g appium
   appium driver install uiautomator2
   appium --allow-insecure chromedriver_autodownload
   ```
4. Run the Appium E2E suite:
   ```bash
   cd appium-tests
   npm install
   npm test
   ```
5. To preview the GitHub Pages `reports/` layout locally:
   ```bash
   node scripts/ci/prepare_pages_reports.mjs
   ```
