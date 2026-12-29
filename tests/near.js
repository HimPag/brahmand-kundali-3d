/* the close look: every graha with his deva, every sign with its sculpture, opened by the panel's own button, closed by Esc.
   node near.js [page.html] view(k|c|s) what(graha|sign|nak) lang size [mode n|g|b]
   Looks for: the deva or sculpture stands free (not under the panel, a bar, a graha), the button's words, no error */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, view = 'c', what = 'graha', lng = 'hi', size = '1440x860', mode = 'g'] = process.argv, [W, H] = size.split('x').map(Number);
  const b = await browser();
  const p = await tab(b, { w: W, h: H }), errs = p.errs;
  await ready(p, 'still&nointro');
  const r = await p.evaluate(async (
    { view, what, lng, mode }
  ) => {
    const bad = [], seen = [], say = (...a) => bad.push(a.join(' '));
    UI.setLang(lng);
    UI.mode(mode);
    UI.view(view);
    App.run(view === 's' ? 6 : 4, .05);
    const key = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })),
          btn = () => [...document.querySelectorAll('#p-info [data-a=near]')][0];

    const at = v => toScreen(v, {}), rows = [];
    const inWall = (x, y) => UI.walls().find(w => x > w.x0 + 4 && x < w.x1 - 4 && y > w.y0 + 4 && y < w.y1 - 4);

    /* every bar and button must be seen by this check (not the title: it is one point small where it has no room) */
    {
      const w = UI.walls().filter(w => w.x1 - w.x0 > 20 && w.y1 - w.y0 > 20);

      if (w.length < 4 || w.some(w => !inWall((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2)))
        say('the check itself does not see the walls');
    }

    const list = what === 'nak' ? Array.from({
      length: 27
    }, (_, i) => ['q', i + 1]) : what === 'sign' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => ['h', h]) : [...PL.map(q => ['t', q]), ...(mode === 'b' ? PL.map(q => ['n', q]) : [])];

    for (const [k, id] of list) {
      const nm = k + id;
      UI.clear();
      App.run(1.4, .05);

      if (k === 'h') UI.pickHouse(id); else if (k === 'q') UI.pickNak(id); else UI.pickBody(k, id);
      App.run(1.2, .05);
      const B = btn();

      if (!B) {
        say(nm, 'no button');
        continue;
      }

      const t0 = B.innerText.trim();
      B.click();
      App.run(view === 's' ? 4.5 : 4, .05);
      const t1 = btn() ? btn().innerText.trim() : '';

      if (!S.close || S.cl < .99) say(nm, 'did not come near', S.cl);

      if (t0 === t1) say(nm, 'button keeps its words:', t0);

      if (k === 'q') {
        const s = Nak.SEALS[id - 1], g = Nak.goal;

        if (inWall(s.x, s.y)) say(nm, 'seal under a wall');

        if ([0, 1, 2].some(j => g[(id - 1) * 4 + j] < .9))
          say(nm, 'not all is written', [0, 1, 2].map(j => g[(id - 1) * 4 + j].toFixed(1)).join('/'));

        for (const j of [0, 1]) {
          const z = Nak.quad(id - 1, toScreen, j);

          if (!z || z.b.x0 < 0 || z.b.x1 > G.w || z.b.y0 < 0 || z.b.y1 > G.h)
            say(nm, j ? 'small letters' : 'name', 'cut');
        }

        if (s.r < 30) say(nm, 'seal small', s.r);
        rows.push([nm, Math.round(s.r * 2)]);
        const t = document.querySelector('#p-info').innerText;

        if (/undefined|NaN|null/.test(t) || t.length < 400) say(nm, 'text', t.slice(0, 80));
      } else if (k === 'h') {
        const a = Figures.A[(LAG + id - 2) % 12 + 1], o = at(a.w), r = a.r * .5 * pxPer(o.z);

        if (!o.front) say(nm, 'behind the eye');

        if (inWall(o.sx, o.sy)) say(nm, 'middle under a wall', Math.round(o.sx), Math.round(o.sy));

        if (a.u.uDis.value > .02 || a.u.uVis.value < .9 || a.u.uB.value > .1)
          say(nm, 'not clear: dis', a.u.uDis.value.toFixed(2), 'vis', a.u.uVis.value.toFixed(2), 'blur', a.u.uB.value.toFixed(2));

        let cov = 0;

        for (const q of PL) {
          const x = POS[q];

          if (x.r < .1) continue;
          const s = at(x.w);

          if (s.front && s.z < o.z - 1 && Math.hypot(s.sx - o.sx, s.sy - o.sy) < x.r * pxPer(s.z) + r * .4) cov++;
        }

        if (cov) say(nm, 'covered by', cov);
        rows.push([nm, Math.round(r * 2)]);
      } else {
        const q = (k === 'n' ? SEAL : POS)[id], o = at(q.w), R = q.r * pxPer(o.z);

        if (!o.front || inWall(o.sx, o.sy)) say(nm, 'graha under a wall');

        if (o.sx - R < -2 || o.sx + R > G.w + 2 || o.sy - R < -2 || o.sy + R > G.h + 2) say(nm, 'graha cut');

        if (Devata.k < .98)
          say(nm, 'no deva', Devata.k);
        else {
          const d = at(DW), h = S.cr * 1.95 * pxPer(d.z), w = h * .62;

          if (!d.front) say(nm, 'deva behind');
          [[0, 0], [-w, 0], [w * .7, 0], [0, -h * .8], [0, h * .75]].forEach(([x, y], i) => {
            const f = inWall(d.sx + x, d.sy + y);

            if (f || d.sx + x < 0 || d.sx + x > G.w || d.sy + y < 0 || d.sy + y > G.h)
              say(nm, 'deva hidden at', ['middle', 'left', 'right', 'top', 'foot'][i], Math.round(d.sx + x), Math.round(d.sy + y));
          });

          if (d.sx + w * .55 > o.sx - R * .9)
            say(nm, 'deva meets his graha', Math.round(d.sx + w * .55), Math.round(o.sx - R));

          for (const z of PL) {
            const x = POS[z];

            if (x === q || x.r < .1) continue;
            const s = at(x.w), rr = x.r * pxPer(s.z);

            if (s.front && s.z < d.z && Math.abs(s.sx - d.sx) < w + rr * .6 && Math.abs(s.sy - d.sy) < h * .8 + rr * .6)
              say(nm, 'deva behind', z);
          }

          if (view === 'c') {
            const w1 = wall(cam.position, DW), w0 = wall(cam.position, q.w);

            if (w0 || w1) say(nm, 'frame of the ring in front:', w0, w1);
          }

          rows.push([nm, Math.round(h * 2)]);
        }

        const dv = document.querySelector('#p-info .dev');

        if (!dv)
          say(nm, 'no text about the deva');
        else {
          const s = dv.innerText;

          if (/undefined|NaN/.test(s) || s.length < 20) say(nm, 'text:', s);
          [...dv.querySelectorAll('*')].concat(dv).forEach(e => {
            if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')
              say(nm, 'text too wide', e.className, e.scrollWidth, e.clientWidth);
          });

          seen.push(s.replace(/\s+/g, ' '));
        }
      }

      key('Escape');
      App.run(2.2, .05);

      if (S.close || S.cl > .01) say(nm, 'Esc leaves it near', S.cl);

      if (!S.sel && !S.house && !S.nak) say(nm, 'Esc closed the panel too');
    }

    return { bad, rows, seen };
  }, { view, what, lng, mode });

  console.log(
    `near ${view} ${what} ${lng} ${size} ${mode}: ${r.rows.length} seen, heights ${Math.min(...r.rows.map(x => x[1]))}…${Math.max(...r.rows.map(x => x[1]))} px, ${r.bad.length} bad${r.bad.length ? '\n   ' + r.bad.join('\n   ') : ''}${errs.length ? '\n   ERRORS ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''}`
  );

  if (process.argv[8] === 'text') console.log(r.seen.join('\n'));
  await b.close();
  process.exitCode = r.bad.length || errs.length ? 1 : 0;
})().catch(fail);
