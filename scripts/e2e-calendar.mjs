import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
mp.on('console', (event) => logs.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.switchTab('/pages/diary/index');
await sleep(1200);
let page = await mp.currentPage();
let data = await page.data();
console.log('start view', data.viewMode, data.selectedDate, data.monthLabel, 'week days', data.weekDays.length, 'entries', data.entries.length);
await page.$('.mode-toggle').then((el) => el.tap());
await sleep(700);
data = await page.data();
console.log('month view', data.viewMode, data.selectedDate, data.monthLabel, 'cells', data.monthDays.length, 'in month', data.monthDays.filter((d) => d.inCurrentMonth).length);
await shot('50-calendar-month');

const arrows = await page.$$('.cal-arrow');
await arrows[1].tap();
await sleep(600);
data = await page.data();
console.log('next month', data.viewMode, data.selectedDate, data.monthLabel);
await shot('51-calendar-next-month');

const targetIndex = data.monthDays.findIndex((day) => day.hasEntry && day.inCurrentMonth);
console.log('tapping month cell', targetIndex, data.monthDays[targetIndex] && data.monthDays[targetIndex].dateKey);
if (targetIndex >= 0) {
  const cells = await page.$$('.month-cell');
  await cells[targetIndex].tap();
  await sleep(600);
  data = await page.data();
  console.log('selected after cell tap', data.selectedDate, data.selectedDateLabel, 'entries', data.entries.length);
  await shot('52-calendar-selected-day');
}

const toggle = await page.$('.mode-toggle');
await toggle.tap();
await sleep(700);
data = await page.data();
console.log('back to week', data.viewMode, data.selectedDate, data.weekDays.map((d) => d.dateKey));
await shot('53-calendar-week');

const strip = await page.$('.week-strip');
if (strip) {
  await strip.touchstart({
    touches: [{ identifier: 0, clientX: 300, clientY: 300, pageX: 300, pageY: 300 }],
    changeTouches: [{ identifier: 0, clientX: 300, clientY: 300, pageX: 300, pageY: 300 }],
  });
  await strip.touchend({
    touches: [],
    changeTouches: [{ identifier: 0, clientX: 120, clientY: 300, pageX: 120, pageY: 300 }],
  });
  await sleep(700);
  data = await page.data();
  console.log('after swipe left', data.selectedDate, data.selectedDateLabel);
  await shot('54-calendar-swiped');
}
console.log('console', logs.length);
for (const log of logs.slice(-10)) console.log(JSON.stringify(log).slice(0, 500));
mp.disconnect();
