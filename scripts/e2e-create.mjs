import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));
const shot = async (name) =>
  mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.switchTab('/pages/diary/index');
await sleep(1000);
let page = await mp.currentPage();
let before = await page.data();
console.log('before entries on selected day', before.entries.length, 'date', before.selectedDate);
await shot('20-diary-before-create');

await page.$('.new-entry-fab').then((el) => el.tap());
await sleep(1200);
page = await mp.currentPage();
console.log('current page', page.path);
let data = await page.data();
console.log('editor new?', !data.isEditing, 'locale', data.locale);

const title = `E2E Quiet Harbor ${Date.now()}`;
const content = 'A small test by the water. I watched the light on the river and felt calm. The air smelled of rain, and I stayed a little longer than I planned.';
await page.$('.title-input').then((el) => el.input(title));
await page.$('.content-input').then((el) => el.input(content));
await sleep(800);
await shot('21-editor-filled');

const moodCards = await page.$$('.mood-card');
console.log('mood cards found', moodCards && moodCards.length);
if (moodCards && moodCards.length) await moodCards[0].tap();
await sleep(400);
data = await page.data();
console.log('editor mood', data.mood, 'dirty', data.isDirty, 'draft status', data.draftStatus);

const draftRaw = await mp.evaluate(function () {
  return wx.getStorageSync('folda.draft.v1');
});
console.log('draft stored?', Boolean(draftRaw), String(draftRaw).slice(0, 160));

const headerSave = await page.$('.header-save');
await headerSave.tap();
await sleep(1800);
page = await mp.currentPage();
console.log('after save page', page.path);
data = await page.data();
console.log('selected date', data.selectedDate, 'entries', data.entries && data.entries.length);
const created = data.entries && data.entries.find((entry) => entry.title === title);
console.log('created card found?', Boolean(created), created && created.id);
await shot('22-diary-after-create');

const draftAfter = await mp.evaluate(function () {
  return wx.getStorageSync('folda.draft.v1');
});
console.log('draft cleared?', !draftAfter);

if (created) {
  await page.$('.entry-card').then((el) => el.tap());
  await sleep(1200);
  page = await mp.currentPage();
  data = await page.data();
  console.log('detail page', page.path, 'title', data.title, 'content unchanged?', data.content === content, 'mood', data.mood, 'aiStatus', data.aiStatus);
  await shot('23-detail-created');

  const original = data.content;
  const aiButton = await page.$('.ai-primary-button');
  if (aiButton) {
    await aiButton.tap();
    await sleep(2200);
    data = await page.data();
    console.log('AI status', data.aiStatus, 'summary length', (data.aiSummary || '').length, 'content preserved?', data.content === original, 'suggested mood', data.aiSuggestedMood, 'topics', data.aiTopics);
    await shot('24-detail-ai');
  } else {
    console.log('AI generate button not found');
  }

  const compareButton = await page.$('.ai-tail-actions .ai-secondary-button');
  if (compareButton) {
    await compareButton.tap();
    await sleep(500);
    data = await page.data();
    console.log('compare open?', data.compareVisible, 'original matches?', data.compareOriginal === original, 'improved length', (data.compareImproved || '').length);
    await shot('25-detail-compare');
    await page.callMethod('closeCompare');
    await sleep(400);
  }

  await page.callMethod('onEdit');
  await sleep(1200);
  page = await mp.currentPage();
  console.log('edit page', page.path);
  data = await page.data();
  console.log('editing?', data.isEditing, 'existing content?', data.content === original);
  const editedTitle = `${title} edited`;
  await page.$('.title-input').then((el) => el.input(editedTitle));
  await page.$('.header-save').then((el) => el.tap());
  await sleep(1800);
  page = await mp.currentPage();
  data = await page.data();
  console.log('detail after edit', page.path, 'title', data.title, 'aiOutdated', data.aiOutdated, 'content', data.content.slice(0, 30));
  await shot('26-detail-edited-outdated');

  // Toggle favourite through the visible heart control.
  const favorite = await page.$('.favorite-button');
  if (favorite) {
    await favorite.tap();
    await sleep(500);
    data = await page.data();
    console.log('favorite state', data.favorite);
  }
}

console.log('\nconsole events', logs.length);
for (const log of logs.slice(-20)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
