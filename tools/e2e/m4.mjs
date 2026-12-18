import { setup } from './lib.mjs';
import { sleep } from './harness.mjs';

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
};

const h = await setup();
const { cdp, shot, toScreen, target, targets, state, clickTarget, waitTarget, waitSceneIs, enterStage, data, clickMatch, drag } = h;
try {
  console.log('fps:', await cdp.eval('window.__tiGame.loop.actualFps'));
  await cdp.eval(`(() => {
    const islands = {};
    for (const id of ['letters','numbers','shapes','words','riddles']) islands[id] = { stages: [{stars:2,plays:1},{stars:2,plays:1},{stars:0,plays:0}] };
    localStorage.setItem('ti.progress.v2', JSON.stringify({ version: 2, islands }));
  })()`);
  await cdp.eval('location.reload()');
  await waitSceneIs('MapScene', 20000);
  await sleep(900);
  await shot('m4-map.png');

  // ---- Words island stage 1: scramble letters
  let sceneKey = await enterStage('words', 1);
  check('words stage 1 starts', sceneKey === 'WordsIsland', sceneKey);
  let rounds = 0;
  for (let round = 0; round < 3; round += 1) {
    if (await target('celebrate:primary')) break;
    const pieces = JSON.parse(await data('tiPieces'));
    const used = new Set();
    for (const piece of pieces) {
      await clickMatch((name) => name.startsWith('tile:') && name.endsWith(`:${piece}`), used);
      await sleep(120);
    }
    rounds += 1;
    const start = Date.now();
    let advanced = false;
    while (Date.now() - start < 20000) {
      if (await target('celebrate:primary')) { advanced = true; break; }
      if ((await state()).round >= rounds) { advanced = true; break; }
      await sleep(150);
    }
    if (!advanced) {
      console.log('  round stuck:', await data('tiBuilt'), 'vs', await data('tiAnswer'), JSON.stringify(pieces), (await targets()).map((t) => t.name).join(','));
    }
  }
  check('words stage 1 solved all rounds', rounds === 3, String(rounds));
  check('words stage 1 celebration', await waitTarget('celebrate:primary', 20000));
  await shot('m4-words-s1.png');
  const w1 = await state();
  check('words stage 1 stars saved', w1.progress.islands.words.stages[0].stars >= 1, JSON.stringify(w1.progress.islands.words.stages));
  await clickTarget('celebrate:secondary');
  if (!(await waitSceneIs('MapScene', 6000))) {
    // last stage replays the stage instead of leaving, so exit from the HUD
    await clickTarget('hud:back');
    await waitSceneIs('MapScene', 15000);
  }

  // ---- Words island stage 2: chunk tiles
  sceneKey = await enterStage('words', 2);
  check('words stage 2 starts', sceneKey === 'WordsIsland', sceneKey);
  rounds = 0;
  for (let round = 0; round < 3; round += 1) {
    if (await target('celebrate:primary')) break;
    const pieces = JSON.parse(await data('tiPieces'));
    const used = new Set();
    for (const piece of pieces) {
      await clickMatch((name) => name.startsWith('tile:') && name.endsWith(`:${piece}`), used);
      await sleep(120);
    }
    rounds += 1;
    const start = Date.now();
    while (Date.now() - start < 20000) {
      if (await target('celebrate:primary')) break;
      if ((await state()).round >= rounds) break;
      await sleep(150);
    }
  }
  check('words stage 2 solved all rounds', rounds === 3, String(rounds));
  check('words stage 2 celebration', await waitTarget('celebrate:primary', 20000));
  await shot('m4-words-s2.png');
  const w2 = await state();
  check('words stage 2 stars saved', w2.progress.islands.words.stages[1].stars >= 1, JSON.stringify(w2.progress.islands.words.stages));
  await clickTarget('celebrate:secondary');
  if (!(await waitSceneIs('MapScene', 6000))) {
    // last stage replays the stage instead of leaving, so exit from the HUD
    await clickTarget('hud:back');
    await waitSceneIs('MapScene', 15000);
  }

  // ---- Words island stage 3: word search
  sceneKey = await enterStage('words', 3);
  check('words stage 3 starts', sceneKey === 'WordsIsland', sceneKey);
  const grid = JSON.parse(await data('tiGrid'));
  check('word search grid built', grid && grid.placements.length >= 4, `${grid?.size}x${grid?.size}, ${grid?.placements?.length} words`);
  for (const placement of grid.placements) {
    const first = placement.cells[0];
    const last = placement.cells[placement.cells.length - 1];
    const [x1, y1] = toScreen({ x: grid.x + first[1] * grid.cell + grid.cell / 2, y: grid.y + first[0] * grid.cell + grid.cell / 2 });
    const [x2, y2] = toScreen({ x: grid.x + last[1] * grid.cell + grid.cell / 2, y: grid.y + last[0] * grid.cell + grid.cell / 2 });
    await drag(x1, y1, x2, y2);
    await sleep(250);
  }
  check('word search celebration', await waitTarget('celebrate:primary', 20000));
  await shot('m4-words-s3.png');
  const w3 = await state();
  check('words stage 3 stars saved', w3.progress.islands.words.stages[2].stars >= 1, JSON.stringify(w3.progress.islands.words.stages));
  await clickTarget('celebrate:secondary');
  if (!(await waitSceneIs('MapScene', 6000))) {
    // last stage replays the stage instead of leaving, so exit from the HUD
    await clickTarget('hud:back');
    await waitSceneIs('MapScene', 15000);
  }

  // ---- Riddles island stage 1: shared chunk pool
  sceneKey = await enterStage('riddles', 1);
  check('riddles stage 1 starts', sceneKey === 'RiddlesIsland', sceneKey);
  let solvedClues = 0;
  for (let clueIndex = 0; clueIndex < 3; clueIndex += 1) {
    if (await target('celebrate:primary')) break;
    await clickTarget(`riddle:clue:${clueIndex}`);
    await sleep(400);
    const chunks = JSON.parse(await data('tiChunks'));
    console.log('  log', JSON.stringify(await data('tiLog')));
    console.log('  clue', clueIndex, 'board', await data('tiBoardId'), 'answer', await data('tiAnswer'), 'chunks', JSON.stringify(chunks), 'pool', (await targets()).filter((t) => t.name.startsWith('chunk:')).map((t) => t.name).join('|'));
    for (const chunk of chunks) {
      await clickMatch((name) => name.startsWith('chunk:') && name.endsWith(`:${chunk}`));
      await sleep(180);
    }
    solvedClues += 1;
    await sleep(600);
  }
  check('riddles clues solved', solvedClues === 3, String(solvedClues));
  check('riddles celebration', await waitTarget('celebrate:primary', 20000));
  await shot('m4-riddles-s1.png');
  const r1 = await state();
  check('riddles stage 1 stars saved', r1.progress.islands.riddles.stages[0].stars >= 1, JSON.stringify(r1.progress.islands.riddles.stages));
  await clickTarget('celebrate:secondary');
  if (!(await waitSceneIs('MapScene', 6000))) {
    // last stage replays the stage instead of leaving, so exit from the HUD
    await clickTarget('hud:back');
    await waitSceneIs('MapScene', 15000);
  }

  check('no console errors', (await cdp.consoleErrors()).length === 0 && cdp.errors().length === 0, JSON.stringify([...cdp.consoleErrors(), ...cdp.errors()]));
} finally {
  h.app.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
