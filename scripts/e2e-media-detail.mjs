import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));

const entries = await mp.evaluate(function () {
  return JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]').filter(function (entry) {
    return !entry.deleted;
  }).map(function (entry) {
    return { id: entry.id, title: entry.title, types: entry.media.map(function (m) { return m.type; }) };
  });
});
console.log(entries);
const audioEntry = entries.find((entry) => entry.types.includes('audio'));
const photoEntry = entries.find((entry) => entry.types.includes('video'));
console.log('audioEntry', audioEntry, 'photoEntry', photoEntry);
const target = audioEntry || photoEntry;
if (target) {
  await mp.navigateTo('/pages/detail/index?id=' + target.id);
  await sleep(1500);
  const page = await mp.currentPage();
  const data = await page.data();
  console.log('detail', page.path, data.title, data.media.map((m) => m.type), data.missingCount);
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '40-detail-audio-entry.png') });
  await mp.pageScrollTo(600);
  await sleep(700);
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '41-detail-audio-media.png') });
  const playButton = await page.$('.audio-play');
  console.log('audio play button?', Boolean(playButton));
  if (playButton) {
    await playButton.tap();
    await sleep(1300);
    await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '42-detail-audio-playing.png') });
  }
}
console.log('console', logs.length);
for (const log of logs.slice(-10)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
