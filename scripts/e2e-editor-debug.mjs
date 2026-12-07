import automator from 'miniprogram-automator';

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const page = await mp.currentPage();
console.log('page', page && page.path);
if (page) {
  const data = await page.data();
  console.log(Object.keys(data));
  console.log('formReady', data.formReady, 'isEditing', data.isEditing, 'date', data.dateKey, 'draft', data.draftStatus);
  const inputs = await page.$$('.content-input');
  console.log('content els', inputs && inputs.length);
}
mp.disconnect();
