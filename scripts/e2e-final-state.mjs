import automator from 'miniprogram-automator';
import path from 'node:path';

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const page = await mp.currentPage();
const data = await page.data();
const state = await mp.evaluate(function () {
  const journal = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const moods = JSON.parse(wx.getStorageSync('folda.moods.v1') || '[]');
  const settings = JSON.parse(wx.getStorageSync('folda.settings.v1') || '{}');
  return {
    locale: wx.getStorageSync('folda.locale.v1'),
    theme: settings.theme,
    entries: journal.length,
    deleted: journal.filter(function (entry) { return entry.deleted; }).length,
    moods: moods.length,
    draft: Boolean(wx.getStorageSync('folda.draft.v1')),
    testEntries: journal.filter(function (entry) { return /E2E|Celebration test|Draft restoration/.test(entry.title || entry.content || ''); }).length,
  };
});
console.log('page', page.path, 'theme', data.theme, 'accent', data.themeAccentColor, 'state', state);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', 'followup-final-diary.png') });
mp.disconnect();
