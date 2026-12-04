import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));

await mp.switchTab('/pages/profile/index');
await sleep(900);
let page = await mp.currentPage();
const before = await mp.evaluate(function () {
  return JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]').length;
});
await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
await page.callMethod('onLogout');
await sleep(1300);
page = await mp.currentPage();
console.log('after logout page', page.path);
let data = await page.data();
console.log('welcome data', data.title, data.slogan, data.languageName);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '150-welcome.png') });
await page.$('.start-button').then((el) => el.tap());
await sleep(1400);
page = await mp.currentPage();
console.log('after login page', page.path);
const after = await mp.evaluate(function () {
  return JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]').length;
});
console.log('entries preserved across logout/login?', before === after, before, after);
const session = await mp.evaluate(function () {
  return wx.getStorageSync('folda.session.v1');
});
console.log('session restored?', Boolean(session));
await mp.restoreWxMethod('showModal');
console.log('console', logs.length);
for (const log of logs.slice(-12)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
