import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

const candidate = await mp.evaluate(function () {
  const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  return entries
    .filter(function (entry) { return !entry.deleted && entry.media && entry.media.length >= 2; })
    .map(function (entry) { return { id: entry.id, title: entry.title, types: entry.media.map(function (m) { return m.type; }), media: entry.media }; })
    .find(function (entry) { return entry.media.some(function (m) { return m.localPath.indexOf('/folda-media/') !== -1; }); });
});
console.log('candidate', candidate && candidate.id, candidate && candidate.title, candidate && candidate.types);
if (!candidate) throw new Error('No persisted-media entry found for the recycle-bin test.');

async function entryState(id) {
  return mp.evaluate(function (entryId) {
    const entries = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
    const entry = entries.find(function (item) { return item.id === entryId; });
    if (!entry) return { exists: false };
    const fs = wx.getFileSystemManager();
    return {
      exists: true,
      deleted: entry.deleted,
      title: entry.title,
      media: entry.media.map(function (media) {
        let exists = false;
        try { fs.accessSync(media.localPath); exists = true; } catch (error) { exists = false; }
        return { type: media.type, exists: exists, path: media.localPath };
      }),
    };
  }, id);
}

console.log('before', JSON.stringify(await entryState(candidate.id), null, 2));
await mp.navigateTo('/pages/detail/index?id=' + candidate.id);
await sleep(1200);
let page = await mp.currentPage();
await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
await page.callMethod('onDelete');
await sleep(1600);
page = await mp.currentPage();
console.log('after soft delete page', page.path);
console.log('after soft delete state', JSON.stringify(await entryState(candidate.id), null, 2));

await mp.navigateTo('/pages/trash/index');
await sleep(1200);
page = await mp.currentPage();
let data = await page.data();
console.log('trash items', data.items.length, data.items.map((item) => item.title));
await shot('70-trash-with-entry');
const targetIndex = data.items.findIndex((item) => item.id === candidate.id);
console.log('target index', targetIndex);
const restoreButtons = await page.$$('.trash-restore');
await restoreButtons[targetIndex].tap();
await sleep(1400);
data = await page.data();
console.log('after restore trash items', data.items.length);
console.log('after restore state', JSON.stringify(await entryState(candidate.id), null, 2));
await shot('71-trash-after-restore');

// Delete again, then permanently remove from the recycle bin.
await mp.navigateTo('/pages/detail/index?id=' + candidate.id);
await sleep(1000);
page = await mp.currentPage();
await page.callMethod('onDelete');
await sleep(1400);
await mp.navigateTo('/pages/trash/index');
await sleep(1000);
page = await mp.currentPage();
data = await page.data();
const index = data.items.findIndex((item) => item.id === candidate.id);
console.log('second trash pass', data.items.length, 'index', index);
const removeButtons = await page.$$('.trash-remove');
await removeButtons[index].tap();
await sleep(1000);
data = await page.data();
console.log('after permanent delete trash items', data.items.length);
console.log('after permanent delete state', JSON.stringify(await entryState(candidate.id), null, 2));
await shot('72-trash-permanent-delete');
await mp.restoreWxMethod('showModal');
console.log('console', logs.length);
for (const log of logs.slice(-20)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
