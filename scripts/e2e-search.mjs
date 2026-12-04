import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.navigateTo('/pages/search/index');
await sleep(1000);
let page = await mp.currentPage();
await page.$('.search-input').then((el) => el.input('rain'));
await sleep(900);
let data = await page.data();
console.log('search rain', data.hasSearched, data.results.length, data.resultCountText, data.results.map((r) => r.title));
await shot('60-search-rain');

await page.$('.filter-button').then((el) => el.tap());
await sleep(500);
data = await page.data();
console.log('filter visible', data.filterVisible, 'mood chips', data.moodChips.length, 'media options', data.mediaOptions.length);
const moodChips = await page.$$('.mood-filter-chip');
// Index 6 is "Tired" in the mood list.
await moodChips[6].tap();
await sleep(300);
await page.$('.filter-apply').then((el) => el.tap());
await sleep(700);
data = await page.data();
console.log('after mood filter', data.appliedMood, data.activeFilterCount, data.results.length, data.resultCountText);
await shot('61-search-filtered');

await page.$('.filter-button').then((el) => el.tap());
await sleep(300);
await page.$('.filter-reset').then((el) => el.tap());
await sleep(200);
await page.$('.filter-apply').then((el) => el.tap());
await sleep(500);
await page.$('.search-input').then((el) => el.input('zzzz-no-results'));
await sleep(700);
data = await page.data();
console.log('no results', data.results.length, data.hasResults, data.resultCountText);
await shot('62-search-empty');

await mp.navigateBack();
await sleep(600);
await mp.navigateTo('/pages/search/index?favorites=1');
await sleep(1000);
page = await mp.currentPage();
data = await page.data();
console.log('favorites search', data.appliedFavorites, data.hasSearched, data.results.length, data.results.map((r) => r.title));
await shot('63-search-favorites');

console.log('console events', logs.length);
for (const log of logs.slice(-12)) console.log(JSON.stringify(log).slice(0, 400));
mp.disconnect();
