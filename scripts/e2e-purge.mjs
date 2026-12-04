import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });

const modified = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const entry = entries.find(function (item) { return item.id === 'demo_small-argument'; });
  if (!entry) return false;
  entry.deleted = true;
  entry.deletedAt = new Date(Date.now() - 31 * 86400000).toISOString();
  wx.setStorageSync('folda.journal.v1', JSON.stringify(entries));
  return true;
});
console.log('aged deleted entry?', modified);
await mp.navigateTo('/pages/trash/index');
await sleep(1400);
const remains = await mp.evaluate(function () {
  return JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]').some(function (item) {
    return item.id === 'demo_small-argument';
  });
});
console.log('expired entry purged?', !remains);
const page = await mp.currentPage();
const data = await page.data();
console.log('trash item count after purge', data.items.length, data.items.map((item) => item.title));
await mp.screenshot({ path: 'D:/Projects_Wechat/folda/e2e-shots/160-trash-after-purge.png' });
mp.disconnect();
