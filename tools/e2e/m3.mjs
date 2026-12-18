import { setup } from './lib.mjs';
import { sleep } from './harness.mjs';

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
};

const h = await setup();
const { cdp, shot, target, targets, state, clickTarget, waitTarget, waitSceneIs, enterStage, playRounds } = h;
try {
  const names = (await targets()).map((t) => t.name);
  check('five islands on the map', ['letters','numbers','shapes','words','riddles'].every((id) => names.includes(`island:${id}`)), names.filter((n) => n.startsWith('island:')).join(','));
  check('chest present', names.includes('chest'));
  await shot('m3-map.png');

  await clickTarget('island:numbers');
  await sleep(900);
  check('locked island does not open stages', !(await target('stage:numbers:1')));
  await shot('m3-locked.png');

  await clickTarget('island:letters');
  check('stage selector opens', await waitTarget('stage:letters:1'));
  check('stage 2 card rendered', Boolean(await target('stage:letters:2')));
  await shot('m3-stages.png');
  await clickTarget('stage:letters:2');
  await sleep(900);
  check('locked stage 2 stays closed', (await state()).scene === 'MapScene');
  await clickTarget('stages:close');
  await sleep(400);

  // seed stage 1 stars on every island so stages 2/3 are unlocked
  await cdp.eval(`(() => {
    const islands = {};
    for (const id of ['letters','numbers','shapes','words','riddles']) islands[id] = { stages: [{stars:2,plays:1},{stars:2,plays:1},{stars:0,plays:0}] };
    localStorage.setItem('ti.progress.v2', JSON.stringify({ version: 2, islands }));
  })()`);
  await cdp.eval('location.reload()');
  await waitSceneIs('MapScene', 20000);
  await sleep(900);

  let sceneKey = await enterStage('letters', 2);
  check('letters stage 2 starts', sceneKey === 'LettersIsland', sceneKey);
  check('hud shows stage 2', (await state()).stage === 2, String((await state()).stage));
  let played = await playRounds();
  check('letters stage 2 rounds played', played >= 3, String(played));
  check('letters stage 2 celebration', await waitTarget('celebrate:primary'));
  await shot('m3-letters-s2.png');
  const s1 = await state();
  check('letters stage 2 saved stars', s1.progress.islands.letters.stages[1].stars >= 1, JSON.stringify(s1.progress.islands.letters.stages));
  await clickTarget('celebrate:secondary');
  await waitSceneIs('MapScene', 15000);

  sceneKey = await enterStage('numbers', 2);
  check('numbers stage 2 starts', sceneKey === 'NumbersIsland', sceneKey);
  played = await playRounds();
  check('numbers stage 2 rounds played', played >= 3, String(played));
  check('numbers stage 2 celebration', await waitTarget('celebrate:primary'));
  await shot('m3-numbers-s2.png');
  const s2 = await state();
  check('numbers stage 2 saved stars', s2.progress.islands.numbers.stages[1].stars >= 1, JSON.stringify(s2.progress.islands.numbers.stages));
  await clickTarget('celebrate:secondary');
  await waitSceneIs('MapScene', 15000);

  sceneKey = await enterStage('shapes', 3);
  check('shapes stage 3 starts', sceneKey === 'ShapesIsland', sceneKey);
  played = await playRounds();
  check('shapes stage 3 rounds played', played >= 3, String(played));
  check('shapes stage 3 celebration', await waitTarget('celebrate:primary'));
  await shot('m3-shapes-s3.png');
  const s3 = await state();
  check('shapes stage 3 saved stars', s3.progress.islands.shapes.stages[2].stars >= 1, JSON.stringify(s3.progress.islands.shapes.stages));
  await clickTarget('celebrate:secondary');
  await waitSceneIs('MapScene', 15000);

  await cdp.eval('location.reload()');
  await waitSceneIs('MapScene', 20000);
  await sleep(900);
  const s4 = await state();
  check('progress survives reload', s4.progress.islands.shapes.stages[2].stars >= 1 && s4.progress.islands.letters.stages[1].stars >= 1);
  check('star total counts stages', s4.stars >= 6, String(s4.stars));
  await shot('m3-map-progress.png');

  check('no console errors', (await cdp.consoleErrors()).length === 0 && cdp.errors().length === 0, JSON.stringify([...cdp.consoleErrors(), ...cdp.errors()]));
} finally {
  h.app.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
