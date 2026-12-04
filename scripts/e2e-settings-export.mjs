import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.navigateTo('/pages/settings/index');
await sleep(1000);
let page = await mp.currentPage();
let data = await page.data();
console.log('initial settings', data.settings, data.aiLanguageLabel);

await mp.mockWxMethod('showActionSheet', { tapIndex: 1, errMsg: 'showActionSheet:ok' });
await page.callMethod('onSelectAiLanguage');
await sleep(600);
data = await page.data();
console.log('ai language after selection', data.settings.aiLanguage, data.aiLanguageLabel);
await shot('100-settings-ai-language');

await page.callMethod('onToggleNotifications', { detail: { value: true } });
await sleep(400);
data = await page.data();
console.log('notifications after toggle', data.settings.notificationsEnabled, data.settings.morningReminder, data.settings.eveningReminder);
await page.callMethod('onToggleMorning', { detail: { value: true } });
await sleep(300);
data = await page.data();
console.log('morning reminder', data.settings.morningReminder);
await shot('101-settings-notifications');
await mp.restoreWxMethod('showActionSheet');

await mp.navigateBack();
await sleep(500);
await mp.switchTab('/pages/profile/index');
await sleep(800);
page = await mp.currentPage();
await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
let shareMocked = false;
try {
  await mp.mockWxMethod('shareFileMessage', { errMsg: 'shareFileMessage:ok' });
  shareMocked = true;
} catch (error) {
  console.log('shareFileMessage mock unavailable', String(error).slice(0, 200));
}
await page.callMethod('onExport');
await sleep(2200);
console.log('exporting state', (await page.data()).exporting, 'shareMocked', shareMocked);
const exportState = await mp.evaluate(function () {
  const fs = wx.getFileSystemManager();
  const dir = wx.env.USER_DATA_PATH + '/exports';
  let names = [];
  try { names = fs.readdirSync(dir); } catch (error) { names = []; }
  return { names, dir };
});
console.log('exports on device', exportState);
await shot('102-profile-export');
if (shareMocked) await mp.restoreWxMethod('shareFileMessage');
await mp.restoreWxMethod('showModal');
console.log('console', logs.length);
for (const log of logs.slice(-15)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
