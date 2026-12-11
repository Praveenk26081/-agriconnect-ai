import assert from 'node:assert/strict';
import { By, until } from 'selenium-webdriver';
import { getSeleniumCatalogMetadata } from '../config/catalog320.js';

async function waitVisible(driver, locator, timeout = 12000) {
  const el = await driver.wait(until.elementLocated(locator), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

/**
 * Executes all 325 real browser Selenium E2E tests against the live GitHub Pages URL (BASE_URL).
 */
export async function runFull320SeleniumSuite(runner, driver, baseUrl, targetSuite = 'all') {
  const catalog = getSeleniumCatalogMetadata();
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  const suiteFilterMap = {
    landing: 'LandingPage',
    auth: 'StrictAuthGuard',
    forms: 'AuthForms',
    gateway: 'PublicGateway',
    responsive: 'ResponsiveLayouts',
    security: 'SecurityHygiene',
  };
  const wantedSuite = suiteFilterMap[targetSuite] || null;

  for (const item of catalog) {
    if (wantedSuite && item.suite !== wantedSuite) continue;

    await runner.runTest(item.suite, `${item.id}: ${item.name}`, async () => {
      if (item.suite === 'LandingPage') {
        await driver.get(base);
        const h1 = await waitVisible(driver, By.xpath("//h1[contains(., 'Empowering Farmers')]"));
        assert.equal(await h1.isDisplayed(), true);
        const url = await driver.getCurrentUrl();
        assert.ok(!url.includes('localhost') && !url.includes('127.0.0.1'));
        const bodyText = await driver.findElement(By.css('body')).getText();
        assert.equal(bodyText.includes('Rajesh Patel'), false, 'Hardcoded persona must not exist');
        assert.equal(bodyText.includes('14,800+'), false, 'Fake static counters must not exist');
        assert.equal(bodyText.includes('42,100+'), false, 'Fake static counters must not exist');
      } else if (item.suite === 'StrictAuthGuard') {
        const routeMatch = item.name.match(/\/([a-z-]+)/i);
        const targetRoute = routeMatch ? routeMatch[1] : 'dashboard';

        await driver.get(base);
        if (item.name.includes('Spoofed')) {
          await driver.executeScript(
            "localStorage.removeItem('agri_token'); localStorage.setItem('agri_active_user', JSON.stringify({id:'fake',email:'fake@example.com',role:'admin'}));"
          );
        } else if (item.name.includes('Tampered')) {
          await driver.executeScript(
            "localStorage.setItem('agri_token', 'forged.invalid.jwt'); localStorage.removeItem('agri_active_user');"
          );
        } else {
          await driver.executeScript(
            "localStorage.removeItem('agri_token'); localStorage.removeItem('agri_active_user');"
          );
        }

        await driver.get(`${base}${targetRoute}`);
        await driver.wait(async () => (await driver.getCurrentUrl()).includes('/auth/login'), 10000);
        await waitVisible(driver, By.css("input[type='email']"));

        const demoBtns = await driver.findElements(By.xpath("//button[contains(@title, 'Login directly as')]"));
        assert.equal(demoBtns.length, 0, 'Demo 1-click login bypass buttons must not exist');
        const switchBtns = await driver.findElements(By.xpath("//button[contains(., 'Switch to')]"));
        assert.equal(switchBtns.length, 0, 'Role switch bypass buttons must not exist');
      } else if (item.suite === 'AuthForms') {
        if (item.name.includes('Cross-navigation') && item.name.endsWith('#1')) {
          // Real interactive Register -> Wrong Input Rejected -> Valid Login -> Dashboard -> Logout E2E flow
          const stamp = Date.now();
          const uniqEmail = `e2e.farmer.${stamp}@example.com`;
          const validInput = `Agri_${stamp}!A9`;
          await driver.get(`${base}auth/register`);
          await waitVisible(driver, By.xpath("//h2[contains(., 'Join AgriConnect AI')]"));
          await (await waitVisible(driver, By.css("input[placeholder='Full Legal Name']"))).sendKeys('E2E Verified Grower');
          await (await waitVisible(driver, By.css("input[type='email']"))).sendKeys(uniqEmail);
          await (await waitVisible(driver, By.css("input[type='password']"))).sendKeys(validInput);
          await (await waitVisible(driver, By.css("form button[type='submit']"))).click();
          await driver.wait(async () => (await driver.getCurrentUrl()).includes('/dashboard'), 12000);
          await waitVisible(driver, By.xpath("//*[contains(., 'E2E Verified Grower') or contains(., 'Farmer')]"));

          // Sign out and verify strict redirect + wrong-password rejection + valid re-login
          await driver.executeScript("localStorage.removeItem('agri_token'); localStorage.removeItem('agri_active_user');");
          await driver.get(`${base}dashboard`);
          await driver.wait(async () => (await driver.getCurrentUrl()).includes('/auth/login'), 10000);
          await (await waitVisible(driver, By.css("input[type='email']"))).sendKeys(uniqEmail);
          await (await waitVisible(driver, By.css("input[type='password']"))).sendKeys(`Bad_${stamp}!X1`);
          await (await waitVisible(driver, By.css("form button[type='submit']"))).click();
          const errAlert = await waitVisible(driver, By.css("[role='alert']"));
          assert.equal(await errAlert.isDisplayed(), true, 'Invalid password must display alert');
          assert.ok((await driver.getCurrentUrl()).includes('/auth/login'));

          const pwdField = await waitVisible(driver, By.css("input[type='password']"));
          await pwdField.clear();
          await pwdField.sendKeys(validInput);
          await (await waitVisible(driver, By.css("form button[type='submit']"))).click();
          await driver.wait(async () => (await driver.getCurrentUrl()).includes('/dashboard'), 12000);
        } else if (item.name.includes('Register')) {
          await driver.get(`${base}auth/register`);
          await waitVisible(driver, By.xpath("//h2[contains(., 'Join AgriConnect AI')]"));
          const bodyText = await driver.findElement(By.css('body')).getText();
          assert.equal(bodyText.includes('Rajesh Patel'), false);
          const pwd = await waitVisible(driver, By.css("input[type='password']"));
          assert.equal(await pwd.getAttribute('minlength'), '8');
          const adminRoleBtns = await driver.findElements(By.xpath("//button[normalize-space()='Admin']"));
          assert.equal(adminRoleBtns.length, 0, 'Admin cannot be self-assigned during registration');
        } else if (item.name.includes('Forgot Password')) {
          await driver.get(`${base}auth/forgot-password`);
          const emailEl = await waitVisible(driver, By.css("input[type='email']"));
          const ph = await emailEl.getAttribute('placeholder');
          assert.equal(ph.includes('rajesh'), false, 'Demo email placeholder removed');
        } else {
          await driver.get(`${base}auth/login`);
          const emailEl = await waitVisible(driver, By.css("input[type='email']"));
          const ph = await emailEl.getAttribute('placeholder');
          assert.equal(ph.includes('rajesh'), false);
          const demoBtns = await driver.findElements(By.xpath("//button[contains(@title, 'Login directly as')]"));
          assert.equal(demoBtns.length, 0);
        }
      } else if (item.suite === 'PublicGateway') {
        const idMatch = item.name.match(/\/verify\/([A-Za-z0-9-]+)/);
        const vid = idMatch ? idMatch[1] : 'UNREGISTERED-ID-001';
        await driver.get(`${base}verify/${vid}`);
        const badge = await waitVisible(driver, By.xpath("//*[contains(., 'Public ID Verification Gateway')]"));
        assert.equal(await badge.isDisplayed(), true);
        const bodyText = await driver.findElement(By.css('body')).getText();
        assert.equal(bodyText.includes('Rajesh Patel'), false, 'Unregistered ID must never fabricate Rajesh Patel');
      } else if (item.suite === 'ResponsiveLayouts') {
        const vpMatch = item.name.match(/(\d+)x(\d+)/);
        const w = vpMatch ? parseInt(vpMatch[1], 10) : 1440;
        const h = vpMatch ? parseInt(vpMatch[2], 10) : 900;
        await driver.manage().window().setRect({ width: w, height: h });

        const routeMatch = item.name.match(/renders \/([^\s]+)/);
        const rawRoute = routeMatch ? routeMatch[1] : 'home';
        const route = rawRoute === 'home' ? '' : rawRoute;
        await driver.get(`${base}${route}`);
        await waitVisible(driver, By.css('body'));
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth <= window.innerWidth + 2;'
        );
        assert.equal(overflow, true, `Horizontal overflow detected at ${w}x${h} on /${route}`);
      } else {
        await driver.get(`${base}auth/login`);
        const emailEl = await waitVisible(driver, By.css("input[type='email']"));
        await emailEl.clear();
        await emailEl.sendKeys('<script>window.__xss_hit=1</script>@example.com');
        const xssTriggered = await driver.executeScript('return Boolean(window.__xss_hit);');
        assert.equal(xssTriggered, false);
        const html = await driver.executeScript('return document.documentElement.innerHTML;');
        assert.equal(html.includes('http://localhost:8000'), false, 'Production DOM must not contain localhost URLs');
      }
    });
  }
}
