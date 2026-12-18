import { join } from 'node:path';
import { BASE_URL, SHOTS_DIR, launch, waitScene, sleep } from './harness.mjs';

export async function setup() {
  const app = await launch();
  const { cdp } = app;
  await waitScene(cdp, 'MapScene', 25000);
  await sleep(800);
  const rect = await cdp.eval(`(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })()`);
  const toScreen = (t) => [rect.x + t.x * (rect.w / 1280), rect.y + t.y * (rect.h / 720)];
  const shot = (name) => cdp.shot(join(SHOTS_DIR, name));
  const targets = async () => JSON.parse(await cdp.eval('JSON.stringify(window.__ti.targets())'));
  const target = async (name) => (await targets()).find((t) => t.name === name);
  const state = async () => {
    const raw = await cdp.eval('window.__ti ? JSON.stringify(window.__ti.state()) : null');
    return raw ? JSON.parse(raw) : { scene: null, stage: 0, round: 0, progress: null };
  };
  const clickAt = async (x, y) => {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
    await sleep(50);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(90);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(140);
  };
  const clickTarget = async (name) => {
    const t = await target(name);
    if (!t) throw new Error(`target ${name} not found: ${(await targets()).map((x) => x.name).join(',')}`);
    await clickAt(...toScreen(t));
  };
  const waitTarget = async (name, timeout = 6000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (await target(name)) return true;
      await sleep(120);
    }
    return false;
  };
  const waitSceneNot = async (key, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const s = await state();
      if (s.scene !== key) return s.scene;
      await sleep(120);
    }
    return (await state()).scene;
  };
  const waitSceneIs = async (key, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const s = await state();
      if (s.scene === key) return true;
      await sleep(120);
    }
    return false;
  };

  /** Opens the island's stage selector and starts the requested stage. */
  const enterStage = async (island, stage) => {
    await clickTarget(`island:${island}`);
    const opened = await waitTarget(`stage:${island}:1`, 6000);
    if (!opened) throw new Error(`stage selector did not open for ${island}`);
    await clickTarget(`stage:${island}:${stage}`);
    const sceneKey = await waitSceneNot('MapScene', 12000);
    return sceneKey;
  };

  /** Plays a round-based stage by clicking the card named after __ti.answer(). */
  const playRounds = async (maxRounds = 12) => {
    let played = 0;
    for (let i = 0; i < maxRounds; i += 1) {
      if (await target('celebrate:primary')) break;
      const before = await state();
      const answer = await cdp.eval('window.__ti.answer()');
      const card = await target(`answer:${answer}`);
      if (!card) throw new Error(`no answer card for ${answer}: ${(await targets()).map((x) => x.name).join(',')}`);
      await clickAt(...toScreen(card));
      played += 1;
      const start = Date.now();
      while (Date.now() - start < 8000) {
        if (await target('celebrate:primary')) break;
        const now = await state();
        if (now.round !== before.round) break;
        await sleep(140);
      }
    }
    return played;
  };

  const data = async (key) => {
    const raw = await cdp.eval(`window.__ti ? window.__ti.data(${JSON.stringify(key)}) : null`);
    return raw;
  };
  const clickMatch = async (predicate, used = new Set()) => {
    const list = await targets();
    const found = list.find((t) => predicate(t.name) && !used.has(t.name));
    if (!found) throw new Error(`no target matching: ${list.map((t) => t.name).join(',')}`);
    used.add(found.name);
    await clickAt(...toScreen(found));
    return found.name;
  };
  const drag = async (x1, y1, x2, y2) => {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', buttons: 1, clickCount: 1 });
    await sleep(80);
    for (let i = 1; i <= 6; i += 1) {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1 + ((x2 - x1) * i) / 6, y: y1 + ((y2 - y1) * i) / 6, button: 'left', buttons: 1 });
      await sleep(50);
    }
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(250);
  };
  return { app, cdp, rect, shot, toScreen, targets, target, state, clickAt, clickTarget, waitTarget, waitSceneNot, waitSceneIs, enterStage, playRounds, data, clickMatch, drag };
}
