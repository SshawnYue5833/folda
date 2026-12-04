import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));

await sleep(800);
let page = await mp.currentPage();
let data = await page.data();
console.log('start', page.path, data.locale, data.selectedDate, data.entries.length);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '190-final-compiled-diary.png') });

const tabResults = [];
for (const route of ['/pages/wellbeing/index', '/pages/insights/index', '/pages/profile/index']) {
  await mp.switchTab(route);
  await sleep(900);
  page = await mp.currentPage();
  data = await page.data();
  tabResults.push({ route, path: page.path, locale: data.locale, keys: Object.keys(data).length });
}
console.log('tabs', tabResults);

await mp.navigateTo('/pages/settings/index');
await sleep(700);
page = await mp.currentPage();
data = await page.data();
console.log('language order', data.languageOptions.map((option) => `${option.id}:${option.nativeName}`));
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '191-final-settings.png') });
await mp.navigateBack();
await sleep(400);

const finalState = await mp.evaluate(function () {
  const journal = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const moods = JSON.parse(wx.getStorageSync('folda.moods.v1') || '[]');
  const fs = wx.getFileSystemManager();
  const walk = function (dir, out) {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (error) { return out; }
    names.forEach(function (name) {
      const full = dir + '/' + name;
      try {
        const stat = fs.statSync(full);
        if (stat.isDirectory()) walk(full, out);
        else out.push(full);
      } catch (error) { /* ignore */ }
    });
    return out;
  };
  return {
    locale: wx.getStorageSync('folda.locale.v1'),
    totalEntries: journal.length,
    deletedEntries: journal.filter(function (entry) { return entry.deleted; }).length,
    moods: moods.length,
    mediaFiles: walk(wx.env.USER_DATA_PATH + '/folda-media', []).length,
    hasDraft: Boolean(wx.getStorageSync('folda.draft.v1')),
    testTitles: journal.filter(function (entry) { return /E2E|Draft restoration/.test(entry.title); }).length,
  };
});
console.log('final state', finalState);
await mp.switchTab('/pages/diary/index');
await sleep(800);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '192-final-compiled-diary-2.png') });
console.log('console', logs.length);
for (const log of logs) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
