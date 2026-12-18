import { join } from 'node:path';
import { BASE_URL, SHOTS_DIR, launch, waitScene, sleep } from './harness.mjs';

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
};

for (const mode of ['webgl', 'canvas']) {
  const url = BASE_URL.replace(/renderer=\w+/, `renderer=${mode}`);
  let app = await launch({ url });
  let cdp = app.cdp;
  let ok = await waitScene(cdp, 'MapScene', 30000).then(() => true).catch(() => false);
  if (!ok) {
    // swiftshader occasionally needs a second attempt to create a GL context
    app.close();
    app = await launch({ url });
    cdp = app.cdp;
    ok = await waitScene(cdp, 'MapScene', 30000).then(() => true).catch(() => false);
  }
  try {
    check(`${mode}: map boots`, ok);
    if (ok) {
      const type = await cdp.eval('window.__tiGame.renderer.type');
      check(`${mode}: renderer type`, type === (mode === 'webgl' ? 2 : 1), String(type));
      await cdp.shot(join(SHOTS_DIR, `smoke-${mode}.png`));
      check(`${mode}: no errors`, cdp.errors().length === 0 && cdp.consoleErrors().length === 0, JSON.stringify([...cdp.errors(), ...cdp.consoleErrors()]));
    }
  } finally {
    app.close();
  }
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
