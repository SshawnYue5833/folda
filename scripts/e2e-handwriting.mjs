import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.navigateTo('/pages/editor/index?date=2026-11-30');
await sleep(1200);
let page = await mp.currentPage();
console.log('editor', page.path);
await page.callMethod('openHandwriting');
await sleep(1200);
page = await mp.currentPage();
console.log('handwriting page', page.path);
let data = await page.data();
console.log('canvas', data.canvasWidth, data.canvasHeight, 'saving', data.saving);
await shot('120-handwriting-empty');

const canvas = await page.$('.handwriting-canvas');
console.log('canvas element?', Boolean(canvas));
async function stroke(points) {
  const first = points[0];
  await canvas.touchstart({
    touches: [{ identifier: 0, x: first.x, y: first.y, pageX: first.x, pageY: first.y, clientX: first.x, clientY: first.y }],
    changeTouches: [{ identifier: 0, x: first.x, y: first.y, pageX: first.x, pageY: first.y, clientX: first.x, clientY: first.y }],
  });
  for (const point of points.slice(1)) {
    await canvas.touchmove({
      touches: [{ identifier: 0, x: point.x, y: point.y, pageX: point.x, pageY: point.y, clientX: point.x, clientY: point.y }],
      changeTouches: [{ identifier: 0, x: point.x, y: point.y, pageX: point.x, pageY: point.y, clientX: point.x, clientY: point.y }],
    });
  }
  const last = points[points.length - 1];
  await canvas.touchend({
    touches: [],
    changeTouches: [{ identifier: 0, x: last.x, y: last.y, pageX: last.x, pageY: last.y, clientX: last.x, clientY: last.y }],
  });
}
await stroke([{ x: 50, y: 110 }, { x: 80, y: 80 }, { x: 110, y: 120 }, { x: 145, y: 70 }, { x: 180, y: 100 }]);
await stroke([{ x: 70, y: 180 }, { x: 100, y: 210 }, { x: 140, y: 190 }, { x: 180, y: 220 }]);
await sleep(500);
data = await page.data();
console.log('has strokes?', data.hasStrokes, 'canUndo', data.canUndo);
await shot('121-handwriting-drawn');
await page.$('.header-save').then((el) => el.tap());
await sleep(1600);
page = await mp.currentPage();
console.log('after handwriting save page', page.path);
data = await page.data();
console.log('editor media', data.media && data.media.map((media) => media.type));
await shot('122-editor-handwriting-added');

if (page.path === 'pages/editor/index') {
  await page.$('.content-input').then((el) => el.input('Handwriting from the simulator test.'));
  await page.$('.header-save').then((el) => el.tap());
  await sleep(1700);
  page = await mp.currentPage();
  console.log('after entry save', page.path);
}
console.log('console', logs.length);
for (const log of logs.slice(-15)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
