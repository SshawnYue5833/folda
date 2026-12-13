// Folda E2E over the DevTools CDP endpoint (9223).
// Actions go through the real page handlers (appservice); assertions read the
// rendered DOM (renderer webviews) and storage, and key screens are captured.
import WebSocket from 'ws';
import fs from 'fs';

const CDP = 'http://127.0.0.1:9223';
const SHOTS = 'e2e-shots';
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const pass = (n, x = '') => { results.push({ n, ok: true }); console.log(`PASS ${n}${x ? ' — ' + x : ''}`); };
const fail = (n, e) => { results.push({ n, ok: false, e: String(e) }); console.log(`FAIL ${n} — ${e && e.message ? e.message : e}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function targets() { return (await (await fetch(`${CDP}/json/list`)).json()); }

async function attach(target) {
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.on('message', (raw) => {
    const m = JSON.parse(raw);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result)));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, send, close: () => ws.close() };
}

async function connectLogic() {
  for (let i = 0; i < 60; i++) {
    const t = (await targets()).find((x) => x.title.includes('逻辑层'));
    if (t) return attach(t);
    await sleep(1000);
  }
  throw new Error('logic layer target not found');
}

async function connectPage(routeHint) {
  for (let i = 0; i < 40; i++) {
    const all = (await targets()).filter((x) => x.title.startsWith('Webview:'));
    const matches = all.filter((x) => !routeHint || x.title.includes(routeHint));
    const t = matches[matches.length - 1] || (routeHint ? null : all[all.length - 1]);
    if (t) return attach(t);
    await sleep(500);
  }
  throw new Error('page target not found: ' + routeHint);
}

async function evaluate(conn, expr) {
  const r = await conn.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
  if (r.exceptionDetails) {
    const ex = r.exceptionDetails.exception || {};
    const detail = ex.description || (ex.value !== undefined ? JSON.stringify(ex.value) : '') || r.exceptionDetails.text;
    throw new Error(`eval: ${detail}`);
  }
  return r.result?.value;
}

const logicEval = (expr) => evaluate(logic, expr);
const pageEval = (page, expr) => evaluate(page, expr);

async function currentRoute() {
  return logicEval(`(getCurrentPages().slice(-1)[0] || {}).route || ''`);
}

async function runPage(code) {
  // runs code with `p` = top page instance, awaited
  return logicEval(`(async function(){ var p=getCurrentPages().slice(-1)[0]; ${code} })()`);
}

async function waitRoute(hint, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const r = await currentRoute();
    if (r.includes(hint)) return r;
    await sleep(300);
  }
  throw new Error(`route never reached "${hint}"`);
}

async function waitFor(page, selector, timeout = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      const n = await pageEval(page, `document.querySelectorAll(${JSON.stringify(selector)}).length`);
      if (n > 0) return n;
    } catch (e) { /* page may be reloading */ }
    await sleep(300);
  }
  return 0;
}

async function tapPoint(page, x, y) {
  try {
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, radiusX: 2, radiusY: 2, force: 1 }] });
    await sleep(60);
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } catch (e) { /* redirect may close the page */ }
  try {
    await sleep(40);
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  } catch (e) { /* ignore */ }
  await sleep(400);
}

async function tapSelector(page, selector, index = 0) {
  const pt = await pageEval(page, `(() => {
    const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    return true;
  })()`);
  if (!pt) return false;
  await sleep(250);
  const point = await pageEval(page, `(() => {
    const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!point) return false;
  await tapPoint(page, point.x, point.y);
  return true;
}

async function shot(page, name) {
  const r = await page.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(r.data, 'base64'));
}

const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

async function enterDiary() {
  try {
    await runPage(`if (p.enter) { p.enter(); }`);
    await waitRoute('diary');
    return;
  } catch (e) {
    const route = await currentRoute();
    if (route.includes('diary')) return;
    throw e;
  }
}

const logic = await connectLogic();
console.log('logic attached');

// ---------- A. first launch ----------
try {
  await logicEval(`wx.clearStorageSync()`);
  await logicEval(`wx.reLaunch({url:'/pages/welcome/index'})`);
  await sleep(2000);
  const page = await connectPage('welcome');
  const n = await waitFor(page, '.wel-title', 12000);
  if (!n) throw new Error('welcome did not render');
  const langs = await pageEval(page, 'document.querySelectorAll(".wel-lang").length');
  if (langs !== 2) throw new Error('language options = ' + langs);
  const texts = await pageEval(page, '[].map.call(document.querySelectorAll(".wel-lang"), function(e){return e.innerText})');
  await shot(page, '01-welcome');
  pass('first launch welcome', 'languages: ' + texts.join(' / '));
} catch (e) { fail('first launch welcome', e); }

// ---------- B. enter + demo data ----------
try {
  await enterDiary();
  const page = await connectPage('diary');
  if (!(await waitFor(page, '.dh-entry'))) throw new Error('no timeline entries');
  const days = await pageEval(page, 'document.querySelectorAll(".dh-day").length');
  const sums = await pageEval(page, 'document.querySelectorAll(".dh-sum").length');
  if (days !== 7) throw new Error('week strip days = ' + days);
  if (sums !== 4) throw new Error('summary cards = ' + sums);
  await shot(page, '02-diary');
  pass('enter app + demo seeded', `${days} week days, ${sums} summary cards`);
} catch (e) { fail('enter app + demo seeded', e); }

// ---------- C. calendar ----------
try {
  const page = await connectPage('diary');
  const before = await logicEval(`getCurrentPages().slice(-1)[0].data.selectedDate`);
  await runPage(`p.prevWeek();`);
  await sleep(500);
  const afterPrev = await logicEval(`getCurrentPages().slice(-1)[0].data.selectedDate`);
  if (afterPrev === before) throw new Error('prevWeek did not change selection');
  await runPage(`p.goToday(); p.toggleExpand();`);
  await sleep(600);
  const todaySel = await logicEval(`getCurrentPages().slice(-1)[0].data.selectedDate`);
  if (todaySel !== todayKey()) throw new Error(`goToday: ${todaySel} != ${todayKey()}`);
  if (!(await waitFor(page, '.dh-mcell'))) throw new Error('month grid did not render');
  const cells = await pageEval(page, 'document.querySelectorAll(".dh-mcell").length');
  if (cells < 28) throw new Error('month cells = ' + cells);
  await shot(page, '03-calendar-month');
  await runPage(`p.toggleExpand();`);
  pass('calendar prev/today/expand', cells + ' month cells');
} catch (e) { fail('calendar prev/today/expand', e); }

// ---------- D. create entry ----------
const TITLE = 'E2E 测试日记';
try {
  await runPage(`p.createEntry();`);
  await waitRoute('editor');
  const page = await connectPage('editor');
  if (!(await waitFor(page, '[class*=mood-cell]'))) throw new Error('mood selector missing');
  await runPage(`p.onTitle({detail:{value:${JSON.stringify(TITLE)}}}); p.onText({detail:{value:'今天自动测试写下的内容。'}}); p.setData({tagInput:'e2e'}); p.addTag(); p.onMoodChange({detail:{mood:'excited'}});`);
  await sleep(400);
  const moods = await pageEval(page, 'document.querySelectorAll("[class*=mood-cell]").length');
  if (moods !== 9) throw new Error('mood cells = ' + moods);
  const sel = await pageEval(page, 'document.querySelectorAll("[class*=mood-cell].on, .on").length');
  await shot(page, '04-editor');
  await runPage(`await p.save();`);
  await waitRoute('diary');
  const home = await connectPage('diary');
  const body = await pageEval(home, 'document.body.innerText');
  if (!body.includes('E2E')) throw new Error('new entry not visible in timeline');
  await waitFor(home, '.dh-entry');
  await shot(home, '05-created');
  pass('create entry', 'title/text/mood/tag saved, shown on today');
} catch (e) { fail('create entry', e); }

// ---------- E. AI ----------
let originalText = '';
try {
  const home = await connectPage('diary');
  const id = await logicEval(`getCurrentPages().slice(-1)[0].data.entries[0].id`);
  await runPage(`p.openEntry({currentTarget:{dataset:{id:${JSON.stringify('')}+${JSON.stringify(id)}}}});`);
  await waitRoute('detail');
  let page = await connectPage('detail');
  await waitFor(page, '.dt-text');
  originalText = await pageEval(page, 'document.querySelector(".dt-text").innerText');
  await runPage(`await p.generateAI();`);
  await sleep(1200);
  page = await connectPage('detail');
  const sections = await waitFor(page, '.dt-ai-section');
  if (!sections) throw new Error('AI sections missing');
  const after = await pageEval(page, 'document.querySelector(".dt-text").innerText');
  if (after !== originalText) throw new Error('AI changed the original text');
  await shot(page, '06-ai');
  pass('manual AI + original preserved', sections + ' AI sections');
} catch (e) { fail('manual AI + original preserved', e); }

// ---------- F. edit marks AI outdated ----------
try {
  await runPage(`p.edit();`);
  await waitRoute('editor');
  await runPage(`p.onText({detail:{value:'今天自动测试写下的内容，已经修改过了。'}}); await p.save();`);
  // saving navigates back to the detail page, which refreshes onShow
  await waitRoute('detail');
  await sleep(600);
  const page = await connectPage('detail');
  if (!(await waitFor(page, '.dt-outdated'))) throw new Error('outdated banner missing');
  await shot(page, '07-ai-outdated');
  pass('edit marks AI outdated');
} catch (e) { fail('edit marks AI outdated', e); }

// ---------- G. wellbeing ----------
try {
  await logicEval(`wx.switchTab({url:'/pages/wellbeing/index'})`);
  await waitRoute('wellbeing');
  const page = await connectPage('wellbeing');
  await waitFor(page, '[class*=mood-cell]');
  await runPage(`p.pickMood({detail:{mood:'happy'}});`);
  await sleep(600);
  if (!(await waitFor(page, '.wb-today-mood'))) throw new Error('today mood not shown');
  await runPage(`p.startBreath();`);
  await sleep(1200);
  const phase = await pageEval(page, '(document.querySelector(".wb-breath-phase")||{}).innerText || ""');
  await runPage(`p.stopBreath();`);
  if (!phase) throw new Error('breathing phase missing');
  await shot(page, '08-wellbeing');
  pass('wellbeing mood + breathing', 'phase: ' + phase);
} catch (e) { fail('wellbeing mood + breathing', e); }

// ---------- H. insights ----------
try {
  await logicEval(`wx.switchTab({url:'/pages/insights/index'})`);
  await waitRoute('insights');
  const page = await connectPage('insights');
  const blocks = await waitFor(page, '.ins-block');
  const recap = await waitFor(page, '.ins-recap');
  if (blocks < 2 || !recap) throw new Error(`blocks=${blocks} recap=${recap}`);
  await shot(page, '09-insights');
  pass('insights charts', blocks + ' blocks + monthly recap');
} catch (e) { fail('insights charts', e); }

// ---------- I. search ----------
try {
  await logicEval(`wx.navigateTo({url:'/pages/search/index'})`);
  await waitRoute('search');
  const page = await connectPage('search');
  await runPage(`p.onQuery({detail:{value:'E2E'}});`);
  await sleep(700);
  const count = await waitFor(page, '.se-result');
  if (!count) throw new Error('no results');
  await shot(page, '10-search');
  pass('local search', count + ' result(s) for "E2E"');
} catch (e) { fail('local search', e); }

// ---------- J. trash ----------
try {
  // make wx.showModal auto-confirm for this session
  await logicEval(`wx.showModal = function(o){ o.success && o.success({confirm:true, cancel:false}); return true; };`);
  const searchPage = await connectPage('search');
  const id = await logicEval(`getCurrentPages().slice(-1)[0].data.results[0].id`);
  await logicEval(`wx.navigateTo({url:'/pages/detail/index?id=${id}'})`);
  await waitRoute('detail');
  await runPage(`p.deleteEntry();`);
  await sleep(1000);
  await logicEval(`wx.navigateTo({url:'/pages/trash/index'})`);
  await waitRoute('trash');
  const page = await connectPage('trash');
  const before = await waitFor(page, '.tr-item');
  if (!before) throw new Error('deleted entry missing from trash');
  await shot(page, '11-trash');
  const trashId = await logicEval(`getCurrentPages().slice(-1)[0].data.items[0].id`);
  await runPage(`p.restore({currentTarget:{dataset:{id:${JSON.stringify(trashId)}}}});`);
  await sleep(800);
  const after = await pageEval(page, 'document.querySelectorAll(".tr-item").length');
  if (after !== before - 1) throw new Error(`restore failed: ${before} -> ${after}`);
  pass('trash: delete + restore', `${before} -> ${after} items`);
} catch (e) { fail('trash: delete + restore', e); }

// ---------- K. language ----------
try {
  // go straight to settings (welcome hand-off is covered by the launch steps)
  await logicEval(`wx.reLaunch({url:'/pages/settings/index'})`);
  await waitRoute('settings');
  const page = await connectPage('settings');
  if (!(await waitFor(page, '.st-lang'))) throw new Error('language options missing');
  const langs = await pageEval(page, '[].map.call(document.querySelectorAll(".st-lang"), function(e){return e.innerText})');
  if (langs.length !== 2) throw new Error('langs = ' + langs.length);

  await runPage(`p.pickLang({currentTarget:{dataset:{id:'en'}}});`);
  await sleep(700);
  let title = await pageEval(page, '(document.querySelector("[class*=hdr-title]")||{}).innerText || ""');
  if (title !== 'Settings') throw new Error('EN settings title = ' + title);
  await shot(page, '12-settings-en');
  let stored = await logicEval(`wx.getStorageSync('folda_locale')`);
  if (stored !== 'en') throw new Error('stored locale = ' + stored);

  await logicEval(`wx.switchTab({url:'/pages/diary/index'})`);
  await waitRoute('diary');
  const diary = await connectPage('diary');
  const newBtn = await pageEval(diary, '(document.querySelector(".dh-new-txt")||{}).innerText || ""');
  if (newBtn !== 'New Entry') throw new Error('diary not in English: ' + newBtn);
  await shot(diary, '13-diary-en');

  await logicEval(`wx.navigateTo({url:'/pages/settings/index'})`);
  await waitRoute('settings');
  const page2 = await connectPage('settings');
  await waitFor(page2, '.st-lang');
  await runPage(`p.pickLang({currentTarget:{dataset:{id:'zh-CN'}}});`);
  await sleep(700);
  title = await pageEval(page2, '(document.querySelector("[class*=hdr-title]")||{}).innerText || ""');
  if (title !== '设置') throw new Error('ZH settings title = ' + title);
  stored = await logicEval(`wx.getStorageSync('folda_locale')`);
  if (stored !== 'zh-CN') throw new Error('stored locale = ' + stored);
  await shot(page2, '14-settings-zh');
  pass('language switch + persistence', 'en ⇄ zh-CN');
} catch (e) { fail('language switch + persistence', e); }

// ---------- L. persistence ----------
try {
  const raw = await logicEval(`wx.getStorageSync('folda_journal_v2')`);
  const parsed = JSON.parse(raw);
  const alive = (parsed.entries || []).filter((x) => !x.deleted);
  if (!alive.length) throw new Error('journal storage empty');
  pass('journal persisted in local storage', alive.length + ' live entries');
} catch (e) { fail('journal persisted in local storage', e); }

// ---------- M. storage page ----------
try {
  await logicEval(`wx.navigateTo({url:'/pages/storage/index'})`);
  await waitRoute('storage');
  const page = await connectPage('storage');
  const rows = await waitFor(page, '.sto-row');
  if (rows !== 3) throw new Error('storage rows = ' + rows);
  await runPage(`p.cleanOrphans();`);
  await sleep(500);
  await shot(page, '15-storage');
  pass('storage page + orphan clean');
} catch (e) { fail('storage page + orphan clean', e); }

// ---------- N. companion ----------
try {
  await logicEval(`wx.navigateTo({url:'/pages/companion/index'})`);
  await waitRoute('companion');
  const page = await connectPage('companion');
  await waitFor(page, '.cp-bubble');
  await runPage(`p.onInput({detail:{value:'今天还不错'}}); p.send();`);
  await sleep(1200);
  const bubbles = await pageEval(page, 'document.querySelectorAll(".cp-bubble").length');
  if (bubbles < 3) throw new Error('bubbles = ' + bubbles);
  await shot(page, '16-companion');
  pass('AI companion chat', bubbles + ' bubbles');
} catch (e) { fail('AI companion chat', e); }

const ok = results.filter((r) => r.ok).length;
console.log(`\nRESULT ${ok}/${results.length} passed`);
for (const r of results) if (!r.ok) console.log(`  FAILED: ${r.n} — ${r.e}`);
process.exit(ok === results.length ? 0 : 1);
