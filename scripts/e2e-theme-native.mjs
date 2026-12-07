import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.switchTab('/pages/profile/index');
await sleep(800);
let page = await mp.currentPage();
let choices = await page.$$('.theme-choice');
await choices[1].tap();
await sleep(800);
await mp.navigateTo('/pages/settings/index');
await sleep(900);
page = await mp.currentPage();
const switches = await page.$$('switch');
if (switches[0]) {
  await switches[0].tap();
  await sleep(400);
}
await shot('theme-clay-settings-enabled');
// Restore the previous disabled state.
await page.callMethod('onToggleNotifications', { detail: { value: false } });
await sleep(300);
await mp.navigateBack();
await sleep(500);
await mp.switchTab('/pages/wellbeing/index');
await sleep(800);
page = await mp.currentPage();
const moods = await page.$$('.mood-card');
await moods[2].tap();
await page.callMethod('onIntensityChange', { detail: { value: 4 } });
await sleep(400);
await shot('theme-clay-wellbeing-intensity');
await mp.switchTab('/pages/profile/index');
await sleep(700);
page = await mp.currentPage();
choices = await page.$$('.theme-choice');
await choices[0].tap();
await sleep(800);
console.log('restored', (await page.data()).theme);
mp.disconnect();
