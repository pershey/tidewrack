// Takes the screenshots listed in shots.json: serves game/, opens each scene in headless Chrome at
// 1280 x 800 and saves what the game drew as a JPEG in screenshots/ (under 250 KB each).
//   node tools/capture.mjs [only-this-name.jpg]
// Standard library only: Node 22's fetch and WebSocket speak the DevTools protocol.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 8173;
const DEBUG = 9373;
const MAX_BYTES = 250 * 1024;
const chromePath = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
if (!chromePath) throw new Error('Chrome not found: set CHROME');

const gameDir = resolve(root, 'game');
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolve(gameDir, '.' + (path.endsWith('/') ? path + 'index.html' : path));
  if (!file.startsWith(gameDir) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': extname(file) === '.html' ? 'text/html' : 'text/javascript' }).end(readFileSync(file));
}).listen(PORT);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'tidewrack-chrome-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, '--window-size=1280,800', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

let pages = null;
for (let i = 0; i < 100 && !pages; i += 1) {
  await sleep(100);
  pages = await fetch(`http://127.0.0.1:${DEBUG}/json`).then((r) => r.json()).catch(() => null);
}
const page = pages.find((p) => p.type === 'page');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => socket.addEventListener('open', r));
let nextId = 1;
const waiting = new Map();
const errors = [];
socket.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const id = nextId++; waiting.set(id, r); socket.send(JSON.stringify({ id, method, params })); });

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
const only = process.argv[2];
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
for (const shot of shots) {
  if (only && shot.name !== only) continue;
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html${shot.query}` });
  let ready = null;
  for (let i = 0; i < 300 && !ready; i += 1) {
    await sleep(100);
    const r = await send('Runtime.evaluate', { expression: 'document.body && document.body.dataset.ready ? document.body.dataset.ready + " " + (document.body.dataset.shotSeed || "") : ""', returnByValue: true });
    ready = r.result?.result?.value || null;
  }
  let quality = 90;
  let bytes = null;
  while (quality >= 40) {
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
    bytes = Buffer.from(r.result.data, 'base64');
    if (bytes.length <= MAX_BYTES) break;
    quality -= 5;
  }
  writeFileSync(join(root, 'screenshots', shot.name), bytes);
  console.log(`${shot.name}: ${ready} · ${bytes.length} bytes at quality ${quality}`);
}
console.log(`page errors: ${errors.length}`);
for (const e of errors) console.log('  ' + e);
socket.close();
chrome.kill();
server.close();
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
