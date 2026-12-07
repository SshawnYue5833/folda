import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
await sleep(500);
const page = await mp.currentPage();
console.log('current', page.path);
const entries = await mp.evaluate(function () {
  return JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]')
    .filter(function (entry) { return /Celebration test/.test(entry.content || ''); })
    .map(function (entry) { return { id: entry.id, content: entry.content, deleted: entry.deleted }; });
});
console.log('test entries', entries);
for (const entry of entries) {
  if (entry.deleted) continue;
  await mp.navigateTo('/pages/detail/index?id=' + entry.id);
  await sleep(900);
  const detail = await mp.currentPage();
  await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
  await detail.callMethod('onDelete');
  await sleep(1300);
}
if (entries.length) {
  await mp.navigateTo('/pages/trash/index');
  await sleep(900);
  for (const entry of entries) {
    const trash = await mp.currentPage();
    const data = await trash.data();
    const index = data.items.findIndex((item) => item.id === entry.id);
    if (index >= 0) {
      const remove = await trash.$$('.trash-remove');
      await remove[index].tap();
      await sleep(900);
    }
  }
  await mp.restoreWxMethod('showModal');
}
await mp.switchTab('/pages/profile/index');
await sleep(800);
const profile = await mp.currentPage();
const choices = await profile.$$('.theme-choice');
await choices[0].tap();
await sleep(800);
await mp.evaluate(function () { wx.removeStorageSync('folda.draft.v1'); });
const state = await mp.evaluate(function () {
  const journal = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const settings = JSON.parse(wx.getStorageSync('folda.settings.v1') || '{}');
  return {
    locale: wx.getStorageSync('folda.locale.v1'),
    theme: settings.theme,
    totalEntries: journal.length,
    testEntries: journal.filter(function (entry) { return /Celebration test/.test(entry.content || ''); }).length,
  };
});
console.log('final state', state);
await mp.screenshot({ path: 'D:/Projects_Wechat/folda/e2e-shots/theme-sage-final-profile.png' });
mp.disconnect();
