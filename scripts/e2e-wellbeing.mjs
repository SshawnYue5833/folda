import automator from 'miniprogram-automator';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const logs = [];
const exceptions = [];
mp.on('console', (event) => logs.push(event));
mp.on('exception', (event) => exceptions.push(event));
const shot = async (name) => mp.screenshot({ path: path.join(process.cwd(), 'e2e-shots', `${name}.png`) });

await mp.switchTab('/pages/wellbeing/index');
await sleep(1200);
let page = await mp.currentPage();
let data = await page.data();
console.log('wellbeing start', data.history.length, data.weekRecordText, data.hasDistribution);
await shot('80-wellbeing-start');

const moodCards = await page.$$('.mood-card');
console.log('mood cards', moodCards.length);
await moodCards[1].tap();
await sleep(300);
const slider = await page.$('.intensity-slider');
if (slider && slider.slideTo) {
  await slider.slideTo(4);
  await sleep(300);
}
const note = await page.$('.mood-note');
if (note) await note.input('E2E mood check-in');
await page.$('.checkin-save').then((el) => el.tap());
await sleep(1000);
data = await page.data();
console.log('after check-in', data.history.length, data.history[0], data.weekRecordText);
await shot('81-wellbeing-saved');

const historyItems = await page.$$('.history-item');
await historyItems[0].tap();
await sleep(500);
data = await page.data();
console.log('edit overlay?', data.editMoodVisible, 'editing id', data.editingRecordId, 'mood', data.editMood);
await shot('82-wellbeing-edit');
const editMoodCards = await page.$$('.mood-edit-panel .mood-card');
console.log('edit mood cards', editMoodCards && editMoodCards.length);
if (editMoodCards && editMoodCards.length >= 4) {
  await editMoodCards[3].tap();
  await sleep(300);
}
await page.$('.mood-save').then((el) => el.tap());
await sleep(900);
data = await page.data();
console.log('after edit save', data.editMoodVisible, data.history[0]);
await shot('83-wellbeing-edited');

await page.$('.breathing-button').then((el) => el.tap());
await sleep(1300);
data = await page.data();
console.log('breathing active', data.breathingActive, data.breathingPhase, data.breathingCountdown, data.breathingCyclesLabel);
await shot('84-wellbeing-breathing');
await page.$('.breathing-button').then((el) => el.tap());
await sleep(300);
data = await page.data();
console.log('breathing stopped', data.breathingActive);

await mp.navigateTo('/pages/companion/index');
await sleep(1200);
page = await mp.currentPage();
data = await page.data();
console.log('companion start messages', data.messages.length);
await page.$('.chat-input').then((el) => el.input('I am tired today, but I want to slow down.'));
await page.$('.send-button').then((el) => el.tap());
await sleep(300);
data = await page.data();
console.log('typing?', data.typing, 'messages', data.messages.length);
await shot('85-companion-typing');
await sleep(1200);
data = await page.data();
console.log('after reply typing', data.typing, 'messages', data.messages.length, 'last', data.messages[data.messages.length - 1] && data.messages[data.messages.length - 1].text);
await shot('86-companion-reply');

console.log('console', logs.length);
for (const log of logs.slice(-20)) console.log(JSON.stringify(log).slice(0, 500));
console.log('exceptions', exceptions.length);
for (const error of exceptions.slice(-10)) console.log(JSON.stringify(error).slice(0, 800));
mp.disconnect();
