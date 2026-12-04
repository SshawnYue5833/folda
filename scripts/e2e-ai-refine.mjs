import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));

await mp.navigateTo('/pages/detail/index?id=demo_slow-morning');
await sleep(1300);
let page = await mp.currentPage();
let data = await page.data();
const original = data.content;
console.log('entry', data.title, 'ai', data.aiStatus, 'refined', data.aiHasRefined, 'outdated', data.aiOutdated);
console.log('original length', original.length);

await mp.mockWxMethod('showModal', { confirm: true, cancel: false, errMsg: 'showModal:ok' });
await page.callMethod('onApplyRefined');
await sleep(1000);
data = await page.data();
console.log('after apply content changed?', data.content !== original, 'canRevert', data.aiCanRevert, 'content length', data.content.length);
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '110-ai-refined-applied.png') });

await page.callMethod('onRevertRefined');
await sleep(900);
data = await page.data();
console.log('after revert content restored?', data.content === original, 'canRevert', data.aiCanRevert);
await mp.restoreWxMethod('showModal');
await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', '111-ai-refined-reverted.png') });
console.log('console', logs.length);
for (const log of logs.slice(-10)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
