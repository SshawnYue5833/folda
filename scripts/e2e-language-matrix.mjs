import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));

const locales = [
  { id: 'zh-CN', index: 0, expected: 'zh-CN' },
  { id: 'en', index: 1, expected: 'en' },
  { id: 'ja', index: 2, expected: 'ja' },
];

function flattenUi(value, out = []) {
  if (!value || typeof value !== 'object') return out;
  Object.values(value).forEach((item) => {
    if (typeof item === 'string') out.push(item);
    else if (item && typeof item === 'object') flattenUi(item, out);
  });
  return out;
}

const report = [];

for (const locale of locales) {
  await mp.reLaunch('/pages/settings/index');
  await sleep(800);
  let page = await mp.currentPage();
  let rows = await page.$$('.language-row');
  await rows[locale.index].tap();
  await sleep(700);
  let data = await page.data();
  report.push({ locale: locale.id, page: 'settings', ok: data.locale === locale.expected, title: data.ui.title });

  await mp.switchTab('/pages/diary/index');
  await sleep(900);
  page = await mp.currentPage();
  data = await page.data();
  report.push({
    locale: locale.id,
    page: 'diary',
    ok: data.locale === locale.expected && Boolean(data.ui.greeting) && Boolean(data.monthLabel),
    sample: `${data.ui.greeting} | ${data.monthLabel} | ${data.entryCountText}`,
  });

  for (const [route, name] of [
    ['/pages/wellbeing/index', 'wellbeing'],
    ['/pages/insights/index', 'insights'],
    ['/pages/profile/index', 'profile'],
  ]) {
    await mp.switchTab(route);
    await sleep(900);
    page = await mp.currentPage();
    data = await page.data();
    const strings = flattenUi(data.ui);
    const rawKeys = strings.filter((text) => /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)+$/.test(text));
    report.push({
      locale: locale.id,
      page: name,
      ok: data.locale === locale.expected && strings.length > 0 && rawKeys.length === 0,
      sample: strings.slice(0, 3).join(' | '),
      rawKeys,
    });
  }

  for (const [route, name, query] of [
    ['/pages/search/index', 'search', ''],
    ['/pages/trash/index', 'trash', ''],
    ['/pages/storage/index', 'storage', ''],
    ['/pages/privacy/index', 'privacy', ''],
    ['/pages/companion/index', 'companion', ''],
    ['/pages/detail/index', 'detail', '?id=demo_slow-morning'],
    ['/pages/editor/index', 'editor', '?date=2026-11-30'],
    ['/pages/handwriting/index', 'handwriting', ''],
  ]) {
    await mp.navigateTo(route + query);
    await sleep(900);
    page = await mp.currentPage();
    data = await page.data();
    const strings = flattenUi(data.ui);
    const rawKeys = strings.filter((text) => /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)+$/.test(text));
    report.push({
      locale: locale.id,
      page: name,
      ok: data.locale === locale.expected && (strings.length > 0 || name === 'privacy'),
      sample: strings.slice(0, 3).join(' | ') || data.title || '',
      rawKeys,
    });
    await mp.navigateBack();
    await sleep(500);
  }
  await mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `200-language-matrix-${locale.id}.png`) });
}

// Restore the seeded English state.
await mp.reLaunch('/pages/settings/index');
await sleep(800);
let page = await mp.currentPage();
let rows = await page.$$('.language-row');
await rows[1].tap();
await sleep(600);
await mp.switchTab('/pages/diary/index');
await sleep(700);
page = await mp.currentPage();
console.log('restored locale', (await page.data()).locale);
console.log(JSON.stringify(report, null, 2));
const failures = report.filter((item) => !item.ok || (item.rawKeys && item.rawKeys.length));
console.log('failures', failures.length);
if (failures.length) console.log(JSON.stringify(failures, null, 2));
console.log('console', logs.length);
for (const log of logs.slice(-10)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
