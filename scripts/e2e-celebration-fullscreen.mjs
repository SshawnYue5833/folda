import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));

await mp.evaluate(function () { wx.removeStorageSync('folda.draft.v1'); });
await mp.switchTab('/pages/diary/index');
await sleep(900);
let page = await mp.currentPage();
let fab = await page.$('.new-entry-fab');
for (let attempt = 0; !fab && attempt < 10; attempt += 1) {
  await sleep(300);
  fab = await page.$('.new-entry-fab');
}
if (!fab) throw new Error('New-entry button did not render');
await fab.tap();
await sleep(1500);
page = await mp.currentPage();
let content = await page.$('.content-input');
for (let attempt = 0; !content && attempt < 6; attempt += 1) {
  await sleep(300);
  content = await page.$('.content-input');
}
if (!content) throw new Error('Editor content input did not render');
const marker = `Fullscreen celebration ${Date.now()}`;
await content.input(marker);
await page.$('.header-save').then((el) => el.tap());
await sleep(550);
page = await mp.currentPage();
let data = await page.data();
console.log('after save', page.path, 'overlay', data.showCelebration, 'pieces', data.celebrationConfetti.length);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', 'celebration-fullscreen.png') });
await sleep(850);
if ((await mp.currentPage()).path === 'pages/editor/index') {
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', 'celebration-fullscreen-later.png') });
}
await sleep(3200);
page = await mp.currentPage();
data = await page.data();
console.log('after animation', page.path, 'overlay', data.showCelebration);

// Remove the test entry through the normal trash flow.
const stored = await mp.evaluate(function (title) {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  return entries.find(function (item) { return item.content === title; }) || null;
}, marker);
console.log('created', stored && stored.id);
if (stored) {
  await mp.navigateTo('/pages/detail/index?id=' + stored.id);
  await sleep(900);
  page = await mp.currentPage();
  await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
  await page.callMethod('onDelete');
  await sleep(1300);
  await mp.navigateTo('/pages/trash/index');
  await sleep(900);
  page = await mp.currentPage();
  data = await page.data();
  const index = data.items.findIndex((item) => item.id === stored.id);
  if (index >= 0) {
    const remove = await page.$$('.trash-remove');
    await remove[index].tap();
    await sleep(900);
  }
  await mp.restoreWxMethod('showModal');
}
await mp.switchTab('/pages/diary/index');
await sleep(700);
console.log('logs', logs.length);
for (const log of logs.slice(-15)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
