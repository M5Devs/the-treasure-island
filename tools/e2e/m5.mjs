import { setup } from './lib.mjs';
import { sleep } from './harness.mjs';

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
};

const h = await setup();
const { app, cdp, shot, toScreen, target, targets, state, clickAt, clickTarget, waitTarget, waitSceneIs, enterStage, data } = h;
try {
  // fresh profile
  await cdp.eval("localStorage.clear(); location.reload()");
  await waitSceneIs('MapScene', 20000);
  await sleep(900);

  // --- difficulty: hard changes the number of rounds
  await clickTarget('map:settings');
  check('settings opens', await waitTarget('settings:difficulty:hard', 5000));
  await clickTarget('settings:difficulty:hard');
  await clickTarget('settings:close');
  await sleep(400);
  check('difficulty persisted', (await state()).difficulty === 'hard', JSON.stringify(await cdp.eval("localStorage.getItem('ti.difficulty.v1')")));
  await cdp.eval(`(() => {
    const islands = {};
    for (const id of ['letters','numbers','shapes','words','riddles']) islands[id] = { stages: [{stars:2,plays:1},{stars:2,plays:1},{stars:2,plays:1}] };
    localStorage.setItem('ti.progress.v2', JSON.stringify({ version: 2, islands }));
  })()`);
  await cdp.eval('location.reload()');
  await waitSceneIs('MapScene', 20000);
  await sleep(900);
  await enterStage('letters', 1);
  await sleep(600);
  const hardState = await state();
  check('hard letters stage has 7 rounds', hardState.total === 7, `total=${hardState.total}`);

  // back to easy for the rest
  await cdp.eval("localStorage.setItem('ti.difficulty.v1','easy'); location.reload()");
  await waitSceneIs('MapScene', 20000);
  await sleep(900);
  await enterStage('letters', 1);
  await sleep(600);
  check('easy letters stage has 5 rounds', (await state()).total === 5, `total=${(await state()).total}`);

  // --- hit area corners of an answer card
  const card = (await targets()).find((t) => t.name.startsWith('answer:'));
  check('answer card found', Boolean(card), card?.name);
  const corner = { x: card.x + card.width / 2 - 6, y: card.y - card.height / 2 + 6 };
  const before = await state();
  await clickAt(...toScreen(corner));
  await sleep(900);
  const after = await state();
  check('card corner is clickable', after.round !== before.round || Boolean(await target('celebrate:primary')), `round ${before.round} -> ${after.round}`);
  if (await target('celebrate:primary')) await clickTarget('celebrate:secondary');
  else await clickTarget('hud:back');
  check('back to map from island', await waitSceneIs('MapScene', 15000));
  await sleep(600);

  // --- language switch to EN and words island content
  await clickTarget('toggle:lang');
  await sleep(900);
  check('english selected', (await state()).lang === 'en');
  await shot('m5-map-en.png');
  await enterStage('words', 1);
  await sleep(700);
  const enPieces = JSON.parse(await data('tiPieces'));
  check('english word uses latin letters', enPieces.every((p) => /^[a-z]+$/.test(p)), JSON.stringify(enPieces));
  const texts = await cdp.eval('JSON.stringify(window.__ti.texts())');
  check('english hud text', texts.includes('Words Island') || texts.includes('Stage 1'), texts.slice(0, 160));
  await shot('m5-words-en.png');
  await clickTarget('hud:back');
  await waitSceneIs('MapScene', 15000);
  await sleep(600);
  await clickTarget('toggle:lang');
  await sleep(900);
  check('back to arabic', (await state()).lang === 'ar');

  // --- mute toggle
  const mutedBefore = (await state()).muted;
  await clickTarget('toggle:sound');
  await sleep(300);
  check('mute toggles', (await state()).muted === !mutedBefore);
  check('mute persisted', (await cdp.eval("localStorage.getItem('ti.muted.v1')")) !== null);
  await clickTarget('toggle:sound');
  await sleep(300);

  // --- 4:3 letterboxing
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false });
  await sleep(900);
  const rect = await cdp.eval(`(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
  const ratio = rect.w / rect.h;
  check('canvas keeps 16:9 in a 4:3 window', Math.abs(ratio - 16 / 9) < 0.02, JSON.stringify(rect));
  check('letterboxed vertically', rect.w === 1024 && Math.abs(rect.y - (768 - rect.h) / 2) < 2, JSON.stringify(rect));
  await shot('m5-letterbox.png');
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await sleep(600);

  // --- offline reload through the service worker
  await cdp.send('Network.enable');
  const swReady = await cdp.eval(`navigator.serviceWorker.ready.then(() => true).catch(() => false)`);
  check('service worker active', swReady === true, String(swReady));
  await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await cdp.eval('location.reload()');
  await sleep(1500);
  const offlineOk = await waitSceneIs('MapScene', 25000);
  check('map loads offline', offlineOk);
  await shot('m5-offline.png');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await sleep(500);

  check('no console errors', (await cdp.consoleErrors()).length === 0 && cdp.errors().length === 0, JSON.stringify([...cdp.consoleErrors(), ...cdp.errors()]));
} finally {
  h.app.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
