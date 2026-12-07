import automator from 'miniprogram-automator';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });

for (const [route, name] of [
  ['/pages/diary/index', 'diary'],
  ['/pages/wellbeing/index', 'wellbeing'],
  ['/pages/insights/index', 'insights'],
  ['/pages/profile/index', 'profile'],
]) {
  await mp.switchTab(route);
  await sleep(1600);
  const page = await mp.currentPage();
  console.log(name, page && page.path);
  await mp.screenshot({ path: `e2e-shots/theme-refresh-${name}.png` });
}

mp.disconnect();
