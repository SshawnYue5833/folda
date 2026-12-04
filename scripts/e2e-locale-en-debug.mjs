import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
await mp.navigateTo('/pages/settings/index');
await sleep(800);
const page = await mp.currentPage();
console.log('before', (await page.data()).locale, await mp.evaluate(function () { return wx.getStorageSync('folda.locale.v1'); }));
const rows = await page.$$('.language-row');
await rows[1].tap();
await sleep(2000);
console.log('after 2s', (await page.data()).locale, await mp.evaluate(function () { return wx.getStorageSync('folda.locale.v1'); }));
await sleep(3000);
console.log('after 5s', (await page.data()).locale, await mp.evaluate(function () { return wx.getStorageSync('folda.locale.v1'); }));
mp.disconnect();
