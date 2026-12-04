/**
 * Development-only helper: fills the WeChat DevTools Import Project form using
 * real keyboard input so the React form state updates, then opens Folda.
 */
const port = process.env.WECHAT_DEVTOOLS_CDP_PORT || '9223';
const projectPath = 'D:\Projects_Wechat\folda';
const projectName = 'Folda';

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = targets.find((item) => item.type === 'page' && item.url.includes('electron-entrance'));
if (!target) throw new Error('DevTools entrance page not found.');
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
};
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const current = ++id;
    pending.set(current, resolve);
    ws.send(JSON.stringify({ id: current, method, params }));
  });
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return result.result?.result?.value;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await evaluate(`(() => { const el = Array.from(document.querySelectorAll('*')).find(e => e.children.length === 0 && e.textContent.trim() === 'Import'); if (el) el.click(); return Boolean(el); })()`);
await sleep(900);
await evaluate(`(() => { const inputs = Array.from(document.querySelectorAll('input.ui-input')); if (!inputs[1]) return false; inputs[1].focus(); inputs[1].select(); return true; })()`);
await send('Input.insertText', { text: projectPath });
await sleep(200);
await evaluate(`(() => { const inputs = Array.from(document.querySelectorAll('input.ui-input')); if (!inputs[0]) return false; inputs[0].focus(); inputs[0].select(); return true; })()`);
await send('Input.insertText', { text: projectName });
await sleep(200);
await evaluate(`(() => { const radios = Array.from(document.querySelectorAll('input[type=radio]')); if (radios[1]) radios[1].click(); return radios.map(r => r.checked); })()`);
await sleep(250);
console.log(
  JSON.stringify(
    await evaluate(`Array.from(document.querySelectorAll('input.ui-input')).map(i => i.value)`)
  )
);
await evaluate(`(() => { const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Create'); if (btn) btn.click(); return Boolean(btn); })()`);
await sleep(8000);
ws.close();
