import automator from 'miniprogram-automator';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));

let page = await mp.currentPage();
if (page.path !== 'pages/editor/index') {
  if (page.path === 'pages/detail/index') await page.callMethod('onEdit');
  else await mp.navigateTo('/pages/editor/index?date=2026-11-30');
  await sleep(1400);
  page = await mp.currentPage();
}

const assetDir = path.join(process.cwd(), 'miniprogram', 'assets', 'demo');
const paths = await mp.evaluate(function (payload) {
  const fs = wx.getFileSystemManager();
  const result = {};
  payload.forEach(function (item) {
    const target = wx.env.USER_DATA_PATH + '/folda-retry-' + item.name;
    fs.writeFileSync(target, item.data, 'base64');
    result[item.name] = target;
  });
  return result;
}, [
  { name: 'photo.jpg', data: readFileSync(path.join(assetDir, 'photo-river.jpg')).toString('base64') },
  { name: 'video.mp4', data: readFileSync(path.join(assetDir, 'city-evening.mp4')).toString('base64') },
  { name: 'poster.jpg', data: readFileSync(path.join(assetDir, 'city-evening-poster.jpg')).toString('base64') },
]);
console.log(paths);

await page.callMethod('persistChosenPhotos', [
  { tempFilePath: paths['photo.jpg'], width: 1440, height: 1080, size: 18829 },
]);
await sleep(3500);
let data = await page.data();
console.log('after photo media', data.media.map((m) => m.type), 'prepared', data.preparedMedia.map((m) => m.type));
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '34-after-photo-retry.png') });

await page.callMethod('persistChosenVideo', {
  tempFilePath: paths['video.mp4'],
  duration: 5,
  width: 960,
  height: 540,
  size: 84924,
  thumbTempFilePath: paths['poster.jpg'],
});
await sleep(4500);
data = await page.data();
console.log('after video media', data.media.map((m) => m.type), 'prepared', data.preparedMedia.map((m) => m.type));
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '35-after-video-retry.png') });

await page.$('.header-save').then((el) => el.tap());
await sleep(2200);
page = await mp.currentPage();
console.log('after save page', page.path);
if (page.path === 'pages/diary/index') {
  const cards = await page.$$('.entry-card');
  await cards[0].tap();
  await sleep(1500);
  page = await mp.currentPage();
  data = await page.data();
  console.log('detail page', page.path, 'media', data.media.map((m) => m.type), 'missing', data.missingCount);
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '36-detail-media-retry.png') });
  await mp.pageScrollTo(600);
  await sleep(800);
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '37-detail-media-retry-scrolled.png') });
}

const stored = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const target = entries.find(function (entry) {
    return entry.media && entry.media.some(function (media) { return media.localPath && media.localPath.indexOf('/folda-media/') !== -1; });
  });
  if (!target) return { found: false };
  const fs = wx.getFileSystemManager();
  return target.media.map(function (media) {
    let exists = false;
    try { fs.accessSync(media.localPath); exists = true; } catch (error) { exists = false; }
    return { type: media.type, exists: exists, path: media.localPath, thumbPath: media.thumbPath };
  });
});
console.log('stored', JSON.stringify(stored, null, 2));
console.log('console', logs.length);
for (const log of logs.slice(-20)) console.log(JSON.stringify(log).slice(0, 600));
mp.disconnect();
