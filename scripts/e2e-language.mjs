import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));
const shot = async (name) =>
  mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.switchTab('/pages/profile/index');
await sleep(1000);
await mp.navigateTo('/pages/settings/index');
await sleep(1000);
let page = await mp.currentPage();
let data = await page.data();
console.log('languageOptions', JSON.stringify(data.languageOptions));
let rows = await page.$$('.language-row');
console.log('rows', rows && rows.length);
await rows[0].tap();
await sleep(800);
data = await page.data();
console.log('after zh locale', data.locale, JSON.stringify(data.languageOptions));
await shot('11-settings-zh');

await mp.navigateBack();
await sleep(700);
await mp.switchTab('/pages/diary/index');
await sleep(1200);
page = await mp.currentPage();
data = await page.data();
console.log('diary locale', data.locale, 'greeting', data.ui.greeting, 'month', data.monthLabel, 'count', data.entryCountText);
await shot('12-diary-zh');

await mp.navigateTo('/pages/settings/index');
await sleep(800);
page = await mp.currentPage();
rows = await page.$$('.language-row');
await rows[2].tap();
await sleep(800);
data = await page.data();
console.log('after ja locale', data.locale, JSON.stringify(data.languageOptions));
await shot('13-settings-ja');

await mp.navigateBack();
await sleep(700);
await mp.switchTab('/pages/diary/index');
await sleep(1000);
page = await mp.currentPage();
data = await page.data();
console.log('diary ja', data.locale, data.ui.greeting, data.monthLabel, data.entryCountText);
await shot('14-diary-ja');

await mp.navigateTo('/pages/settings/index');
await sleep(800);
page = await mp.currentPage();
rows = await page.$$('.language-row');
await rows[1].tap();
await sleep(800);
data = await page.data();
console.log('back to en', data.locale);
await mp.navigateBack();
await sleep(500);
await mp.switchTab('/pages/diary/index');
await sleep(800);
page = await mp.currentPage();
data = await page.data();
console.log('final locale', data.locale);
console.log('console events', logs.length);
for (const log of logs.slice(-15)) console.log(JSON.stringify(log).slice(0, 300));
mp.disconnect();
