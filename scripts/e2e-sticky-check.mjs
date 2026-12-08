import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
await mp.switchTab('/pages/diary/index');
await sleep(1400);
const date = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const entry = entries.find(function (item) { return !item.deleted; });
  return entry ? entry.diaryDate : '';
});
if (date) {
  const page = await mp.currentPage();
  await page.callMethod('onSelectDate', { currentTarget: { dataset: { date } } });
  await sleep(1200);
}
await mp.screenshot({ path: 'e2e-shots/diary-sticky.png' });
await mp.evaluate(function () {
  wx.pageScrollTo({ scrollTop: 320, duration: 0 });
});
await new Promise((resolve) => setTimeout(resolve, 600));
await mp.screenshot({ path: 'e2e-shots/diary-sticky-two.png' });
mp.disconnect();
