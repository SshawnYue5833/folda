import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const page = await mp.currentPage();
const toggle = await page.$('.mode-toggle');
if (toggle) {
  await toggle.tap();
  await sleep(700);
}
const data = await page.data();
console.log('view', data.viewMode, 'headers', data.weekdayHeaders);
const headers = await page.$$('.month-weekday');
console.log('header count', headers && headers.length);
if (headers && headers.length) {
  for (const element of headers) {
    console.log('header', await element.text(), await element.style('color'), await element.size());
  }
}
await mp.screenshot({ path: 'D:/Projects_Wechat/folda/e2e-shots/55-month-headers.png' });
mp.disconnect();
