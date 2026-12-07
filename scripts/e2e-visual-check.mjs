import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });

await mp.switchTab('/pages/profile/index');
await sleep(1400);
const profile = await mp.currentPage();
const choices = await profile.$$('.theme-choice');
if (choices.length) {
  await choices[0].tap();
  await sleep(1000);
}

for (const [route, name] of [
  ['/pages/diary/index', 'diary'],
  ['/pages/wellbeing/index', 'wellbeing'],
  ['/pages/insights/index', 'insights'],
  ['/pages/profile/index', 'profile'],
]) {
  await mp.switchTab(route);
  await sleep(2400);
  const page = await mp.currentPage();
  if (name === 'diary' && (await page.data()).viewMode === 'month') {
    const toggle = await page.$('.mode-toggle');
    await toggle.tap();
    await sleep(900);
  }
  console.log(name, page && page.path);
  await mp.screenshot({ path: `e2e-shots/theme-refresh-${name}.png` });
}

mp.disconnect();
