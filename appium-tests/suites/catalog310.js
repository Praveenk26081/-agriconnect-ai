import assert from 'node:assert/strict';
import { getAppiumCatalogMetadata } from '../config/catalog310.js';
import { switchToNative, switchToWebView } from '../core/driverFactory.js';

async function waitDisplayed(driver, selector, timeout = 12000) {
  const el = await driver.$(selector);
  await el.waitForDisplayed({ timeout });
  return el;
}

/**
 * Executes all 310 Appium Android E2E test cases inside the real APK (ai.agriconnect.app)
 * running on Android Emulator API 33 via Appium UiAutomator2.
 */
export async function runFull310AppiumSuite(runner, driver) {
  const catalog = getAppiumCatalogMetadata();
  let webBaseUrl = '';
  let cachedState = {};

  async function ensureWebView() {
    const ctx = await driver.getContext();
    if (!String(ctx).startsWith('WEBVIEW')) {
      await switchToWebView(driver);
    }
    if (!webBaseUrl) {
      const url = await driver.getUrl();
      const parsed = new URL(url);
      webBaseUrl = `${parsed.protocol}//${parsed.host}`;
    }
    return webBaseUrl;
  }

  for (const item of catalog) {
    await runner.runTest(item.suite, `${item.id}: ${item.name}`, async () => {
      if (item.suite === 'AndroidAppLaunch') {
        if (item.name.includes('MainActivity')) {
          await switchToNative(driver);
          const pkg = await driver.getCurrentPackage();
          assert.equal(pkg, 'ai.agriconnect.app');
          const act = await driver.getCurrentActivity();
          assert.match(act, /MainActivity/);
        } else {
          const base = await ensureWebView();
          if (cachedState.lastRoute !== 'home') {
            await driver.url(`${base}/`);
            await waitDisplayed(driver, "//h1[contains(., 'Empowering Farmers')]");
            cachedState.lastRoute = 'home';
            cachedState.homeText = await (await driver.$('body')).getText();
            cachedState.homeHtml = await driver.execute(() => document.documentElement.innerHTML);
          }
          assert.match(cachedState.homeText, /Empowering Farmers/i);
          assert.equal(cachedState.homeText.includes('Rajesh Patel'), false);
          assert.equal(cachedState.homeText.includes('14,800+'), false);
          assert.equal(cachedState.homeText.includes('42,100+'), false);
          assert.equal(cachedState.homeHtml.includes('http://localhost:8000'), false);
        }
      } else if (item.suite === 'MobileRouteGuards') {
        const base = await ensureWebView();
        const routeMatch = item.name.match(/\/([a-z-]+)/i);
        const route = routeMatch ? routeMatch[1] : 'dashboard';
        const mode = item.name.includes('Spoofed')
          ? 'spoof'
          : item.name.includes('Tampered')
            ? 'tamper'
            : 'clean';

        if (cachedState.guardKey !== `${route}:${mode}`) {
          if (mode === 'spoof') {
            await driver.execute(() => {
              localStorage.removeItem('agri_token');
              localStorage.setItem('agri_active_user', JSON.stringify({ id: 'fake', email: 'f@e.com', role: 'admin' }));
            });
          } else if (mode === 'tamper') {
            await driver.execute(() => {
              localStorage.setItem('agri_token', 'forged.invalid.jwt');
              localStorage.removeItem('agri_active_user');
            });
          } else {
            await driver.execute(() => {
              localStorage.removeItem('agri_token');
              localStorage.removeItem('agri_active_user');
            });
          }
          await driver.url(`${base}/${route}`);
          await waitDisplayed(driver, "input[type='email']");
          cachedState.guardKey = `${route}:${mode}`;
          cachedState.lastRoute = 'auth/login';
          cachedState.guardUrl = await driver.getUrl();
          cachedState.demoCount = (await driver.$$("//button[contains(@title, 'Login directly as')]")).length;
          cachedState.switchCount = (await driver.$$("//button[contains(., 'Switch to')]")).length;
        }
        assert.match(cachedState.guardUrl, /\/auth\/login/);
        assert.equal(cachedState.demoCount, 0, 'Demo 1-click login buttons must not exist');
        assert.equal(cachedState.switchCount, 0, 'Role switch bypass buttons must not exist');
      } else if (item.suite === 'MobileAuthForms') {
        const base = await ensureWebView();
        if (item.name.includes('Register -> Sign Out')) {
          const stamp = Date.now();
          const uniqEmail = `appium.farmer.${stamp}@example.com`;
          const validInput = `Mob_${stamp}!A9`;

          await driver.url(`${base}/auth/register`);
          await waitDisplayed(driver, "//h2[contains(., 'Join AgriConnect AI')]");
          const nameInput = await waitDisplayed(driver, "input[placeholder='Full Legal Name']");
          await nameInput.scrollIntoView({ block: 'center' }).catch(() => {});
          await nameInput.setValue('Appium Verified Grower');

          const emailReg = await waitDisplayed(driver, "input[type='email']");
          await emailReg.scrollIntoView({ block: 'center' }).catch(() => {});
          await emailReg.setValue(uniqEmail);

          const pwdReg = await waitDisplayed(driver, "input[type='password']");
          await pwdReg.scrollIntoView({ block: 'center' }).catch(() => {});
          await pwdReg.setValue(validInput);

          await driver.hideKeyboard().catch(() => {});
          const regSubmit = await waitDisplayed(driver, "form button[type='submit']");
          await regSubmit.scrollIntoView({ block: 'center' }).catch(() => {});
          await driver.execute((el) => el.click(), regSubmit);

          await driver.waitUntil(async () => (await driver.getUrl()).includes('/dashboard'), { timeout: 20000 });
          await waitDisplayed(driver, "//*[contains(., 'Appium Verified Grower') or contains(., 'Parcels Mapped')]");

          await driver.execute(() => {
            localStorage.removeItem('agri_token');
            localStorage.removeItem('agri_active_user');
          });
          await driver.url(`${base}/dashboard`);
          await driver.waitUntil(async () => (await driver.getUrl()).includes('/auth/login'), { timeout: 12000 });

          const emailLog = await waitDisplayed(driver, "input[type='email']");
          await emailLog.setValue(uniqEmail);
          const pwdBad = await waitDisplayed(driver, "input[type='password']");
          await pwdBad.setValue(`Wrong_${stamp}!X1`);
          await driver.hideKeyboard().catch(() => {});
          const badBtn = await waitDisplayed(driver, "form button[type='submit']");
          await badBtn.scrollIntoView({ block: 'center' }).catch(() => {});
          await driver.execute((el) => el.click(), badBtn);
          const alertEl = await waitDisplayed(driver, "[role='alert']");
          assert.equal(await alertEl.isDisplayed(), true);

          const pwdEl = await waitDisplayed(driver, "input[type='password']");
          await pwdEl.clearValue();
          await pwdEl.setValue(validInput);
          await driver.hideKeyboard().catch(() => {});
          const okBtn = await waitDisplayed(driver, "form button[type='submit']");
          await okBtn.scrollIntoView({ block: 'center' }).catch(() => {});
          await driver.execute((el) => el.click(), okBtn);
          await driver.waitUntil(async () => (await driver.getUrl()).includes('/dashboard'), { timeout: 20000 });
          cachedState.lastRoute = 'dashboard';
        } else if (item.name.includes('Register')) {
          if (cachedState.lastRoute !== 'auth/register') {
            await driver.url(`${base}/auth/register`);
            await waitDisplayed(driver, "//h2[contains(., 'Join AgriConnect AI')]");
            cachedState.lastRoute = 'auth/register';
            cachedState.regText = await (await driver.$('body')).getText();
            cachedState.adminBtnCount = (await driver.$$("//button[normalize-space()='Admin']")).length;
          }
          assert.equal(cachedState.regText.includes('Rajesh Patel'), false);
          assert.equal(cachedState.adminBtnCount, 0);
        } else if (item.name.includes('Forgot Password')) {
          if (cachedState.lastRoute !== 'auth/forgot-password') {
            await driver.url(`${base}/auth/forgot-password`);
            await waitDisplayed(driver, "input[type='email']");
            cachedState.lastRoute = 'auth/forgot-password';
          }
          const ph = await (await driver.$("input[type='email']")).getAttribute('placeholder');
          assert.equal(String(ph || '').includes('rajesh'), false);
        } else {
          if (cachedState.lastRoute !== 'auth/login') {
            await driver.url(`${base}/auth/login`);
            await waitDisplayed(driver, "input[type='email']");
            cachedState.lastRoute = 'auth/login';
          }
          const minLen = await (await driver.$("input[type='password']")).getAttribute('minlength');
          assert.equal(minLen, '8');
        }
      } else {
        const base = await ensureWebView();
        if (item.name.includes('/verify/')) {
          const m = item.name.match(/\/verify\/([A-Za-z0-9-]+)/);
          const vid = m ? m[1] : 'AC-FAR-ERD-000001';
          if (cachedState.lastRoute !== `verify/${vid}`) {
            await driver.url(`${base}/verify/${vid}`);
            await waitDisplayed(driver, "//*[contains(., 'Public ID Verification Gateway')]");
            cachedState.lastRoute = `verify/${vid}`;
            cachedState.verifyText = await (await driver.$('body')).getText();
          }
          assert.equal(cachedState.verifyText.includes('Rajesh Patel'), false);
        } else if (item.name.includes('XSS')) {
          if (cachedState.lastRoute !== 'auth/login') {
            await driver.url(`${base}/auth/login`);
            await waitDisplayed(driver, "input[type='email']");
            cachedState.lastRoute = 'auth/login';
          }
          const emailEl = await driver.$("input[type='email']");
          await emailEl.clearValue();
          await emailEl.setValue('<script>window.__mob_xss=1</script>@example.com');
          const hit = await driver.execute(() => Boolean(window.__mob_xss));
          assert.equal(hit, false);
        } else {
          const routeMatch = item.name.match(/on \/([^\s]+)/);
          const rawRoute = routeMatch ? routeMatch[1] : 'home';
          const r = rawRoute === 'home' ? '' : rawRoute;
          if (cachedState.lastRoute !== `vp:${r}`) {
            await driver.url(`${base}/${r}`);
            await waitDisplayed(driver, 'body');
            cachedState.lastRoute = `vp:${r}`;
            cachedState.overflowOk = await driver.execute(() => document.documentElement.scrollWidth <= window.innerWidth + 2);
            cachedState.domHtml = await driver.execute(() => document.documentElement.innerHTML);
          }
          assert.equal(cachedState.overflowOk, true);
          assert.equal(cachedState.domHtml.includes('http://localhost:8000'), false);
        }
      }
    });
  }
}
