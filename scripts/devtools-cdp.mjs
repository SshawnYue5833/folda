/**
 * Development-only UI automation helper for the locally running WeChat
 * Developer Tools window. The normal DevTools UI is driven over its Electron
 * debugging protocol so the Mini Program can be opened, compiled, and inspected.
 */
const expression = process.argv[2] || 'document.body.innerText.slice(0, 2000)';
const port = process.env.WECHAT_DEVTOOLS_CDP_PORT || '9223';

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = targets.find((item) => item.type === 'page');
if (!target) {
  console.error('No DevTools page target found.');
  process.exit(1);
}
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
const result = await send('Runtime.evaluate', {
  expression,
  returnByValue: true,
  awaitPromise: true,
});
console.log(JSON.stringify(result.result?.result?.value ?? result, null, 2));
ws.close();
