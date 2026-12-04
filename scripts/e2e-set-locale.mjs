import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const locale = process.argv[2] || 'en';
const index = locale === 'zh-CN' ? 0 : locale === 'en' ? 1 : 2;
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
await mp.navigateTo('/pages/settings/index');
await sleep(900);
const page = await mp.currentPage();
const rows = await page.$$('.language-row');
await rows[index].tap();
await sleep(700);
const data = await page.data();
console.log('selected locale', data.locale, 'stored', await mp.evaluate(function () { return wx.getStorageSync('folda.locale.v1'); }));
mp.disconnect();
