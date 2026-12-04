import automator from 'miniprogram-automator';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
mp.on('console', (event) => console.log('CONSOLE', JSON.stringify(event).slice(0, 800)));
let page = await mp.currentPage();
if (page.path !== 'pages/editor/index') {
  await mp.navigateTo('/pages/editor/index?date=2026-11-30');
  await sleep(1500);
  page = await mp.currentPage();
}
const assetDir = path.join(process.cwd(), 'miniprogram', 'assets', 'demo');
const paths = await mp.evaluate(function (payload) {
  const fs = wx.getFileSystemManager();
  const result = {};
  payload.forEach(function (item) {
    const target = wx.env.USER_DATA_PATH + '/debug-' + item.name;
    fs.writeFileSync(target, item.data, 'base64');
    result[item.name] = target;
  });
  return result;
}, [{ name: 'photo.jpg', data: readFileSync(path.join(assetDir, 'photo-river.jpg')).toString('base64') }]);
console.log(paths);
await page.callMethod('persistChosenPhotos', [
  { tempFilePath: paths['photo.jpg'], width: 1440, height: 1080, size: 18829 },
]);
await sleep(3200);
const data = await page.data();
console.log('lastMediaError', data.lastMediaError);
console.log('media', data.media.map((m) => m.type));
console.log('prepared', data.preparedMedia.map((m) => m.type));
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '38-media-debug.png') });
mp.disconnect();
