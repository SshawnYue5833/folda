import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));

await mp.evaluate(function () {
  wx.removeStorageSync('folda.draft.v1');
});
await mp.switchTab('/pages/diary/index');
await sleep(700);
await mp.navigateTo('/pages/editor/index?date=2026-11-30');
await sleep(1000);
let page = await mp.currentPage();
const title = 'Draft restoration test';
const content = 'This line should be recovered from the local draft after leaving the editor.';
await page.$('.title-input').then((el) => el.input(title));
await page.$('.content-input').then((el) => el.input(content));
const detailInputs = await page.$$('.detail-input');
await detailInputs[0].input('draft, test');
await detailInputs[1].input('Riverside');
await page.callMethod('onMoodChange', { detail: { mood: 'calm' } });
await sleep(900);
let storedDraft = await mp.evaluate(function () {
  return wx.getStorageSync('folda.draft.v1');
});
console.log('draft saved before leaving?', Boolean(storedDraft), String(storedDraft).slice(0, 220));
await mp.navigateBack();
await sleep(600);
await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
await mp.navigateTo('/pages/editor/index?date=2026-11-30');
await sleep(1400);
page = await mp.currentPage();
let data = await page.data();
console.log('restored title?', data.title === title, 'content?', data.content === content, 'mood', data.mood, 'tags', data.tagsInput, 'location', data.location);
console.log('draftStatus', data.draftStatus);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '140-draft-restored.png') });
await page.$('.header-save').then((el) => el.tap());
await sleep(1800);
page = await mp.currentPage();
console.log('after save page', page.path);
storedDraft = await mp.evaluate(function () {
  return wx.getStorageSync('folda.draft.v1');
});
console.log('draft cleared after save?', !storedDraft);
const saved = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const entry = entries.find(function (item) { return item.title === 'Draft restoration test'; });
  return entry ? { title: entry.title, tags: entry.tags, location: entry.location, mood: entry.mood } : null;
});
console.log('saved entry fields', saved);
await mp.restoreWxMethod('showModal');
console.log('console', logs.length);
for (const log of logs.slice(-12)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
