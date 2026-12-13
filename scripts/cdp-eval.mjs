// CDP helper: evaluate an expression in a DevTools target (logic or render layer)
// Usage: node scripts/cdp-eval.mjs <logic|page|render> "<expression>"
import WebSocket from 'ws';

const [, , which = 'logic', expr = '1+1'] = process.argv;

const list = await (await fetch('http://127.0.0.1:9223/json/list')).json();
const pick = (t) => (which === 'logic'
  ? t.title.includes('逻辑层')
  : which === 'page'
    ? t.title.startsWith('Webview:')
    : t.title.includes('渲染层'));
const target = list.find(pick);
if (!target) {
  console.error('target not found for', which, '| available:', list.map((t) => t.title).join(' ; '));
  process.exit(1);
}

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

ws.on('message', (raw) => {
  const msg = JSON.parse(raw);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
});
await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });

const result = await send('Runtime.evaluate', {
  expression: expr,
  returnByValue: true,
  awaitPromise: true,
  userGesture: true,
});
if (result.exceptionDetails) {
  console.error('EXCEPTION:', JSON.stringify(result.exceptionDetails).slice(0, 800));
  process.exit(2);
}
console.log(JSON.stringify(result.result?.value ?? result, null, 2));
ws.close();
