import automator from 'miniprogram-automator';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));
const shot = async (name) =>
  mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

let page = await mp.currentPage();
console.log('start page', page.path);
if (page.path !== 'pages/editor/index') {
  if (page.path === 'pages/detail/index') {
    await page.callMethod('onEdit');
  } else {
    await mp.navigateTo('/pages/editor/index?date=' + new Date().toISOString().slice(0, 10));
  }
  await sleep(1300);
  page = await mp.currentPage();
}
console.log('editor page', page.path);

const assetDir = path.join(process.cwd(), 'miniprogram', 'assets', 'demo');
const files = [
  { name: 'folda-e2e-photo.jpg', data: readFileSync(path.join(assetDir, 'photo-river.jpg')).toString('base64') },
  { name: 'folda-e2e-audio.mp3', data: readFileSync(path.join(assetDir, 'rain.mp3')).toString('base64') },
  { name: 'folda-e2e-video.mp4', data: readFileSync(path.join(assetDir, 'city-evening.mp4')).toString('base64') },
  { name: 'folda-e2e-poster.jpg', data: readFileSync(path.join(assetDir, 'city-evening-poster.jpg')).toString('base64') },
  { name: 'folda-e2e-handwriting.png', data: readFileSync(path.join(assetDir, 'handwriting.png')).toString('base64') },
];

const paths = await mp.evaluate(function (payload) {
  const fs = wx.getFileSystemManager();
  const result = {};
  payload.forEach(function (item) {
    const target = wx.env.USER_DATA_PATH + '/folda-e2e-' + item.name;
    fs.writeFileSync(target, item.data, 'base64');
    result[item.name] = target;
  });
  return result;
}, files);
console.log('temp paths', paths);

await page.callMethod('persistChosenPhotos', [
  { tempFilePath: paths['folda-e2e-photo.jpg'], width: 1440, height: 1080, size: 18829 },
]);
await sleep(2200);
await page.callMethod('persistChosenVideo', {
  tempFilePath: paths['folda-e2e-video.mp4'],
  duration: 5,
  width: 960,
  height: 540,
  size: 84924,
  thumbTempFilePath: paths['folda-e2e-poster.jpg'],
});
await sleep(2200);
await page.callMethod('addRecordedAudio', paths['folda-e2e-audio.mp3'], 8);
await sleep(2200);
await page.callMethod('persistHandwriting', paths['folda-e2e-handwriting.png']);
await sleep(2200);

let data = await page.data();
console.log('media count', data.media && data.media.length);
console.log('prepared', JSON.stringify((data.preparedMedia || []).map((m) => ({ type: m.type, path: m.localPath, display: m.displayPath, duration: m.durationSeconds }))));
await shot('30-editor-media');
await page.$('.header-save').then((el) => el.tap());
await sleep(2200);
page = await mp.currentPage();
console.log('after save', page.path);
data = await page.data();
console.log('diary entries', data.entries && data.entries.length);
await shot('31-diary-with-media');

if (page.path === 'pages/diary/index') {
  const cards = await page.$$('.entry-card');
  await cards[0].tap();
  await sleep(1400);
  page = await mp.currentPage();
  data = await page.data();
  console.log('detail media count', data.media && data.media.length, 'missing', data.missingCount);
  console.log('media types', (data.media || []).map((m) => ({ type: m.type, missing: m.missing, path: m.localPath })));
  await shot('32-detail-media-top');
  await mp.pageScrollTo(560);
  await sleep(900);
  await shot('33-detail-media-scrolled');
}

const stored = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const target = entries.find(function (entry) {
    return entry.media && entry.media.some(function (media) { return media.localPath && media.localPath.indexOf('/folda-media/') !== -1; });
  });
  if (!target) return { found: false };
  const fs = wx.getFileSystemManager();
  return {
    found: true,
    id: target.id,
    title: target.title,
    media: target.media.map(function (media) {
      let exists = false;
      try { fs.accessSync(media.localPath); exists = true; } catch (error) { exists = false; }
      let thumbExists = null;
      if (media.thumbPath) {
        try { fs.accessSync(media.thumbPath); thumbExists = true; } catch (error) { thumbExists = false; }
      }
      return { type: media.type, localPath: media.localPath, exists: exists, thumbPath: media.thumbPath, thumbExists: thumbExists };
    }),
  };
});
console.log('stored media verification', JSON.stringify(stored, null, 2));

console.log('console events', logs.length);
for (const log of logs.slice(-20)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
