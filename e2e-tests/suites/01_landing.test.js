import assert from 'node:assert/strict';
import { LandingPage } from '../pages/LandingPage.js';

export async function runLandingSuite(runner, driver, baseUrl) {
  const suite = 'LandingPage';
  const landing = new LandingPage(driver, baseUrl);

  await runner.runTest(suite, 'Live GitHub Pages URL loads with AgriConnect title', async () => {
    await landing.openHome();
    const title = await landing.getTitle();
    assert.match(title, /AgriConnect AI/i, `Unexpected page title: ${title}`);
    const currentUrl = await landing.getCurrentUrl();
    assert.ok(!currentUrl.includes('localhost'), `URL must not be localhost: ${currentUrl}`);
  });

  await runner.runTest(suite, 'Hero headline and live metrics render cleanly', async () => {
    await landing.openHome();
    const hero = await landing.getHeroText();
    assert.match(hero, /Empowering Farmers/i);
    assert.equal(await landing.exists(landing.exploreDashboardLink), true);
    assert.equal(await landing.exists(landing.tryAiVisionLink), true);
  });

  await runner.runTest(suite, 'Stakeholder ecosystem roles section and footer are visible', async () => {
    await landing.openHome();
    assert.equal(await landing.exists(landing.rolesSectionHeading), true);
    assert.equal(await landing.exists(landing.footer), true);
  });

  await runner.runTest(suite, 'Header Sign In link navigates to /auth/login', async () => {
    await landing.openHome();
    await landing.goToSignIn();
    const url = await landing.getCurrentUrl();
    assert.match(url, /\/auth\/login/);
  });
}
