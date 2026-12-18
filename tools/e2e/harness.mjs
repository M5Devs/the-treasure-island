import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        this.pending.get(msg.id)(msg);
        this.pending.delete(msg.id);
      } else if (msg.method) {
        this.events.push(msg);
      }
    };
  }
  send(method, params = {}) {
    return new Promise((resolve) => {
      const id = ++this.id;
      this.pending.set(id, resolve);
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text + ' ' + JSON.stringify(r.result.exceptionDetails.exception?.description ?? ''));
    return r.result?.result?.value;
  }
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(60);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(120);
  }
  async shot(path) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path, Buffer.from(r.result.data, 'base64'));
  }
  errors() {
    return this.events
      .filter((e) => e.method === 'Runtime.exceptionThrown')
      .map((e) => e.params.exceptionDetails.exception?.description ?? e.params.exceptionDetails.text);
  }
  consoleErrors() {
    return this.events
      .filter((e) => e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error')
      .map((e) => e.params.args.map((a) => a.value ?? a.description).join(' '));
  }
}

export const SHOTS_DIR = process.env.TI_SHOTS ?? '.e2e-shots';
export const BASE_URL = process.env.TI_URL ?? 'http://localhost:4173/?renderer=canvas';

export async function launch({ url = BASE_URL, port = 9300 + Math.floor(Math.random() * 500), width = 1280, height = 760 } = {}) {
  const profile = join(tmpdir(), `ti-e2e-${Date.now()}-${process.pid}`);
  rmSync(profile, { recursive: true, force: true });
  mkdirSync(SHOTS_DIR, { recursive: true });
  const proc = spawn(
    'chromium',
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=swiftshader',
      '--enable-unsafe-swiftshader',
      '--hide-scrollbars',
      '--mute-audio',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      `--remote-debugging-port=${port}`,
      url,
    ],
    { stdio: 'ignore' },
  );
  let target = null;
  for (let i = 0; i < 80; i += 1) {
    await sleep(250);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find((p) => p.type === 'page' && p.url.startsWith('http'));
      if (target) break;
    } catch {
      /* not up yet */
    }
  }
  if (!target) throw new Error('chromium did not expose a page target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  const cdp = new Cdp(ws);
  await cdp.send('Page.enable');
  try { await cdp.send('Page.bringToFront'); } catch {}
  try { await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }); } catch {}
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  for (let i = 0; i < 60; i += 1) {
    try {
      const ready = await cdp.eval('document.readyState');
      if (ready === 'complete') break;
    } catch {
      /* still loading */
    }
    await sleep(250);
  }
  const close = () => {
    try { ws.close(); } catch {}
    try { execSync(`pkill -f -- "--user-data-dir=${profile}"`, { stdio: 'ignore' }); } catch {}
    try { proc.kill('SIGKILL'); } catch {}
    rmSync(profile, { recursive: true, force: true });
  };
  return { proc, cdp, close };
}

export async function waitScene(cdp, key, timeout = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    let scene = null;
    try {
      scene = await cdp.eval('window.__ti ? window.__ti.state().scene : null');
    } catch {
      /* page mid-navigation */
    }
    if (scene === key) return true;
    await sleep(150);
  }
  let info = '';
  try {
    info = await cdp.eval("JSON.stringify({ url: location.href, ready: document.readyState, hasTi: typeof window.__ti, body: document.body ? document.body.innerText.slice(0, 120) : null })");
  } catch {
    info = 'page unreachable';
  }
  throw new Error(`timeout waiting for scene ${key} (${info})`);
}

export { sleep };
