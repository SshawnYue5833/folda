import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

// Return settings to the shipped defaults while keeping the demo data intact.
await mp.navigateTo('/pages/settings/index');
await sleep(900);
let page = await mp.currentPage();
let rows = await page.$$('.language-row');
await rows[1].tap();
await sleep(500);
await mp.mockWxMethod('showActionSheet', { tapIndex: 0, errMsg: 'showActionSheet:ok' });
await page.callMethod('onSelectAiLanguage');
await sleep(400);
let data = await page.data();
if (data.settings.notificationsEnabled) {
  await page.callMethod('onToggleNotifications', { detail: { value: false } });
  await sleep(300);
}
data = await page.data();
console.log('settings before reset', data.locale, data.settings, data.aiLanguageLabel);
await mp.restoreWxMethod('showActionSheet');
await mp.navigateBack();
await sleep(500);

// Reset the demo space, which also removes all test entries and local test media.
await mp.switchTab('/pages/profile/index');
await sleep(800);
page = await mp.currentPage();
await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
await page.callMethod('onResetDemo');
await sleep(2800);
await page.data();
const state = await mp.evaluate(function () {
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
  const mediaFiles = walk(wx.env.USER_DATA_PATH + '/folda-media', []);
  const drafts = wx.getStorageSync('folda.draft.v1');
  const companion = wx.getStorageSync('folda.companion.v1');
  return {
    locale: wx.getStorageSync('folda.locale.v1'),
    entries: journal.length,
    deleted: journal.filter(function (entry) { return entry.deleted; }).length,
    moods: moods.length,
    mediaFiles: mediaFiles.length,
    hasDraft: Boolean(drafts),
    hasCompanion: Boolean(companion),
    titles: journal.slice(0, 3).map(function (entry) { return entry.title; }),
  };
});
console.log('after reset', state);
await page.data();
await mp.restoreWxMethod('showModal');
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '180-profile-after-reset.png') });
await mp.switchTab('/pages/diary/index');
await sleep(1000);
page = await mp.currentPage();
data = await page.data();
console.log('final diary', data.locale, data.selectedDate, data.entries.length, data.entryCountText, data.entries.map((e) => e.title));
await shot('181-final-diary-en');
await mp.switchTab('/pages/wellbeing/index');
await sleep(900);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '182-final-wellbeing-en.png') });
await mp.switchTab('/pages/insights/index');
await sleep(900);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '183-final-insights-en.png') });
console.log('console events', logs.length);
for (const log of logs.slice(-10)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
