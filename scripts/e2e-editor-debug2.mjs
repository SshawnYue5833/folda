import automator from 'miniprogram-automator';

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const pages = await mp.pageStack();
console.log('stack', pages.map((item) => item.path));
const page = await mp.currentPage();
const data = await page.data();
console.log('page', page.path, 'formReady', data.formReady, 'isEditing', data.isEditing, 'showCelebration', data.showCelebration);
for (const selector of ['.content-input', '.title-input', '.header-save', '.new-entry-fab', '.recording-mask']) {
  const elements = await page.$$(selector);
  console.log(selector, elements && elements.length);
}
await mp.screenshot({ path: 'D:/Projects_Wechat/folda/e2e-shots/editor-debug-current.png' });
mp.disconnect();
