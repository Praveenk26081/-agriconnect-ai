import assert from 'node:assert/strict';
import { DashboardScreen } from '../screens/DashboardScreen.js';
import { MarketplaceScreen } from '../screens/MarketplaceScreen.js';

export async function runMarketplaceMobileSuite(runner, driver) {
  const suite = 'MobileMarketplace';
  const dashboard = new DashboardScreen(driver);
  const market = new MarketplaceScreen(driver);

  await runner.runTest(suite, 'Mobile BottomNav Market tab loads Agri Marketplace catalog', async () => {
    await dashboard.openBottomTab('Market');
    await market.waitLoaded();
    assert.equal(await market.exists(market.tomatoTitle), true);
  });

  await runner.runTest(suite, 'Marketplace search filters organic wheat produce on Android', async () => {
    await market.search('Sharbati');
    assert.equal(await market.exists(market.wheatTitle), true);
  });
}
