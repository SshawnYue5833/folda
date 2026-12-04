/**
 * Small development helper for talking to the locally installed WeChat
 * Developer Tools MCP bridge. This is not used by the Mini Program at runtime.
 *
 * Usage:
 *   node scripts/devtools-mcp.mjs list
 *   node scripts/devtools-mcp.mjs call <tool-name> '<json-arguments>'
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const devToolsDir = 'D:\\Programs\\wechatDevTool';
const profileDefault = join(
  process.env.LOCALAPPDATA || '',
  '微信开发者工具',
  'User Data',
  '89052d6bb6108e3dd85ded55bbf942ce',
  'Default'
);
let token = process.env.WECHAT_DEVTOOLS_MCP_TOKEN || '';
if (!token) {
  try {
    const config = JSON.parse(readFileSync(join(profileDefault, 'mcp.json'), 'utf8'));
    const args = config?.mcpServers?.['wechat-devtools']?.args || [];
    const tokenArg = args.find((item) => String(item).startsWith('--token='));
    if (tokenArg) token = tokenArg.slice('--token='.length);
  } catch (error) {
    // handled below
  }
}
if (!token) {
  console.error('No WeChat DevTools MCP token found.');
  process.exit(1);
}

const command = join(devToolsDir, 'wechatide.cmd');
const child = spawn('cmd.exe', ['/c', command, 'mcp', `--token=${token}`], {
  stdio: ['pipe', 'pipe', 'pipe'],
  windowsHide: true,
});

let buffer = '';
let initialized = false;
let finished = false;
const mode = process.argv[2] || 'list';
const toolName = process.argv[3];
const toolArgs = process.argv[4] ? JSON.parse(process.argv[4]) : {};

function finish(code = 0) {
  if (finished) return;
  finished = true;
  clearTimeout(timer);
  try {
    child.stdin.end();
    child.kill();
  } catch (error) {
    // ignore
  }
  setTimeout(() => process.exit(code), 100);
}

function send(payload) {
  child.stdin.write(`${JSON.stringify(payload)}\n`);
}

function handleMessage(message) {
  if (!message || message.jsonrpc !== '2.0') return;
  if (message.id === 'init') {
    if (message.error) {
      console.error('MCP initialize failed:', message.error);
      finish(1);
      return;
    }
    send({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} });
    initialized = true;
    if (mode === 'call' && toolName) {
      send({
        jsonrpc: '2.0',
        id: 'call',
        method: 'tools/call',
        params: { name: toolName, arguments: toolArgs },
      });
    } else {
      send({ jsonrpc: '2.0', id: 'tools', method: 'tools/list', params: {} });
    }
    return;
  }
  if (message.id === 'tools') {
    const tools = message.result?.tools || [];
    console.log(
      JSON.stringify(
        tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
        null,
        2
      )
    );
    finish(0);
    return;
  }
  if (message.id === 'call') {
    console.log(JSON.stringify(message.result ?? message.error, null, 2));
    finish(message.error ? 1 : 0);
    return;
  }
}

child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('[wechatide]')) continue;
    try {
      handleMessage(JSON.parse(line));
    } catch (error) {
      console.error('Unparseable MCP line:', line.slice(0, 300));
    }
  }
});

child.stderr.setEncoding('utf8');
child.stderr.on('data', (chunk) => {
  process.stderr.write(chunk);
});

child.on('exit', (code) => {
  if (!finished) {
    console.error(`MCP bridge exited early with code ${code}`);
    finish(code || 1);
  }
});

const timer = setTimeout(() => {
  console.error('Timed out waiting for MCP response.');
  finish(1);
}, 30000);

send({
  jsonrpc: '2.0',
  id: 'init',
  method: 'initialize',
  params: {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'folda-dev-helper', version: '1.0.0' },
  },
});
