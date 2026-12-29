/* node names.js [page.html] mouse|touch [WxH] : every name in the picture is pressed in its middle, in all views and modes; the graha, house, belt or Earth it names must answer.
   With touch also 6 px below a graha's name, where nothing else is nearer. */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, kind = 'mouse', size] = process.argv, touch = kind === 'touch', [SW, SH] = (size || (touch ? '390x844' : '1366x768')).split('x').map(Number);
  const b = await browser();
  const p = await tab(b, { w: SW, h: SH, touch }), c = p.context();
  await ready(p, 'still&nointro');
  const cnt = {}, bad = [];
  const press = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y, { delay: 60 });
  const scene = async (name, js) => {
    const L = await p.evaluate(js => {
      (0, eval)(js);
      window.KEEP = S.sel ? { sel: {...S.sel } } : { house: S.house };
      const pan = [...document.querySelectorAll('.pan,.dock,.pl,.tools,#u-mode,#u-from,.cap')].filter(e => !e.hidden && e.offsetParent !== null).map(e => e.getBoundingClientRect());

      return Labels.boxes().map(q => {
        const x = (q.x0 + q.x1) / 2, y = (q.y0 + q.y1) / 2, a = q.id[0], r = q.id.slice(1);
        let w = null;

        if (a === 't' || a === 'n') w = { sel: (a === 'n' || S.mode === 'n' ? 'natal' : 'tr') + r };
        else if (a === 's') {
          const on = PL.find(z => POS[z].on && Math.hypot(POS[z].sx - x, POS[z].sy - y) <= POS[z].sr), gem = S.mode === 'b' && PL.find(z => SEAL[z].on && Math.hypot(SEAL[z].sx - x, SEAL[z].sy - y) <= SEAL[z].sr);

          if (on || gem) return null;

          /* the middle of the word lies on a graha itself */w = { house: hFrom(LAG, +r) };
        } else if (q.id === 'e') w = { view: 's' };
        else if (a === 'b') {
          const z = Belts.B[r].x;
          w = S.house ? { sel: (z.layer === 'natal' ? 'natal' : 'tr') + z.d.p } : { house: z.d.h };
        } else if (a === 'l') w = { sel: 'tr' + Links.B[r].x.p };

        const free = (X, Y) => !pan.some(e => X > e.left && X < e.right && Y > e.top && Y < e.bottom);
        const lo = y => PL.every(z => !POS[z].on || Math.hypot(POS[z].sx - x, POS[z].sy - y) > Math.max(POS[z].sr, 13) + 7) && (S.mode !== 'b' || PL.every(z => !SEAL[z].on || Math.hypot(SEAL[z].sx - x, SEAL[z].sy - y) > Math.max(SEAL[z].sr, 13) + 7));

        return w && free(x, y) ? {
          id: q.id,
          x,
          y,
          w,
          under: a === 't' && free(x, q.y1 + 6) && lo(q.y1 + 6) && Labels.at(x, q.y1 + 6, 9) === q.id && !Nak.at(x, q.y1 + 6) && !(S.eS && Math.hypot(S.eS.x - x, S.eS.y - q.y1 - 6) < S.eS.r + 6) ? q.y1 + 6 : 0
        } : null;
      }).filter(Boolean).sort((a, b) => (a.id === 'e') - (b.id === 'e'));/* the Earth last: it leads to another view */
    }, js);

    for (const q of L) {
      for (const y of touch && q.under ? [q.y, q.under] : [q.y]) {
        await p.evaluate(() => {
          UI.clear();

          if (KEEP.sel)
            UI.pickBody(KEEP.sel.layer === 'natal' ? 'n' : 't', KEEP.sel.p);
          else if (KEEP.house) UI.pickHouse(KEEP.house);
        });

        const was = await p.evaluate(() => ({ v: S.view, s: S.sel && S.sel.layer + S.sel.p, h: S.house }));
        await press(q.x, y);
        const g = await p.evaluate(() => ({ view: S.view, sel: S.sel && S.sel.layer + S.sel.p, house: S.house }));
        const k = Object.keys(q.w)[0];

        /* the chosen one pressed again lets go */
        const again = k === 'sel' ? was.s === q.w.sel : k === 'house' && was.h === q.w.house, ok = again ? !g[k] : g[k] === q.w[k];
        const t = (y === q.y ? '' : 'under ') + q.id[0];
        cnt[t] = (cnt[t] || 0) + 1;

        if (!ok) bad.push('[' + (await p.evaluate(([x, y]) => {
          const e = document.elementFromPoint(x, y);
          return e ? (e.id || e.className || e.tagName) + ' in ' + ((e.closest('[id]') || {}).id || '') : '-';
        }, [q.x, y])) + ' at ' + Math.round(q.x) + ',' + Math.round(y) + '] ' + name + ' ' + (y === q.y ? '' : 'under ') + q.id + ' wanted ' + JSON.stringify(q.w) + ' got ' + JSON.stringify(g));

        if (g.view !== was.v) await p.evaluate(v => {
          UI.view(v);
          S.gv = v === 's' ? 1 : 0;
          App.run(.1);
        }, was.v);
      }
    }
  };

  for (const m of ['n', 'g', 'b']) for (const v of ['k', 'c', 's'])
    await scene(m + v, `UI.clear();UI.mode('${m}');UI.view('${v}');App.run(6.5,1/15)`);

  await scene('belts of Saturn', `UI.clear();UI.mode('g');UI.view('c');App.run(5,1/15);UI.pickBody('t','Saturn');App.run(4,1/15)`);
  await scene('belts of birth Mars', `UI.clear();UI.mode('b');UI.view('k');App.run(6,1/15);UI.pickBody('n','Mars');App.run(4,1/15)`);
  await scene('belts to house 7', `UI.clear();UI.mode('g');UI.view('c');App.run(6,1/15);UI.pickHouse(7);App.run(4,1/15)`);
  await scene('belts to house 1, birth', `UI.clear();UI.mode('n');UI.view('k');App.run(6,1/15);UI.pickHouse(6);App.run(4,1/15)`);

  if (touch) {
    /* a trembling finger still chooses; a drag and two fingers choose nothing */
    const cdp = await c.newCDPSession(p),
          T = (type, pts) => cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: pts.map(([x, y], id) => ({ x, y, id }))
          });

    const L = await p.evaluate(() => {
      UI.clear();
      UI.mode('g');
      UI.view('c');
      App.run(6, 1 / 15);

      return Labels.boxes().filter(q => q.id[0] === 't').map(q => [q.id.slice(1), (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2]).filter(q => {
        const e = document.elementFromPoint(q[1], q[2]);
        return e && e.id === 'cv';
      });
    });

    for (const [q, x, y] of L) {
      await p.evaluate(() => UI.clear());
      await T('touchStart', [[x, y]]);

      for (const [a, b] of [[2, 1], [-2, 2], [3, -1], [-1, -3], [2, 2]]) await T('touchMove', [[x + a, y + b]]);
      await T('touchEnd', []);
      await p.waitForTimeout(60);
      const g = await p.evaluate(() => S.sel && S.sel.p);
      cnt.shaky = (cnt.shaky || 0) + 1;

      if (g !== q) bad.push('shaky finger on ' + q + ' got ' + g);
      await p.evaluate(() => UI.clear());
      const yaw = await p.evaluate(() => aim.c.yaw);
      await T('touchStart', [[x, y]]);

      for (let i = 1; i <= 6; i++) await T('touchMove', [[x - i * 12, y]]);
      await T('touchEnd', []);
      await p.waitForTimeout(420);
      const r = await p.evaluate(() => [S.sel, S.house, aim.c.yaw]);
      cnt.drag = (cnt.drag || 0) + 1;

      if (r[0] || r[1] || Math.abs(r[2] - yaw) < .05)
        bad.push('drag from ' + q + ' got ' + JSON.stringify(r) + ' yaw before ' + yaw);

      await p.evaluate(v => {
        aim.c.yaw = v;
      }, yaw);
    }

    const [, x, y] = L[0], z = await p.evaluate(() => aim.c.z);
    await T('touchStart', [[x, y]]);
    await T('touchStart', [[x, y], [x + 60, y + 40]]);

    for (let i = 1; i <= 5; i++) await T('touchMove', [[x - i * 3, y - i * 2], [x + 60 + i * 3, y + 40 + i * 2]]);
    await T('touchEnd', []);
    await p.waitForTimeout(420);
    const r = await p.evaluate(() => [S.sel, S.house, aim.c.z]);
    cnt.pinch = 1;

    if (r[0] || r[1] || !(r[2] < z)) bad.push('two fingers got ' + JSON.stringify(r) + ' z before ' + z);
  }

  console.log(
    'names',
    kind,
    'pressed',
    Object.values(cnt).reduce((a, b) => a + b, 0),
    JSON.stringify(cnt),
    'wrong',
    bad.length,
    '| errors',
    p.errs
  );

  bad.slice(0, 14).forEach(x => console.log('  ', x));
  await b.close();
  process.exitCode = bad.length || p.errs.length ? 1 : 0;
})().catch(fail);
