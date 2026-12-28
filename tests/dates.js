/* node dates.js [page.html] k|c|s n : many moments between 1800 and 2100: no text on text, no broken word, every panel can be written */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, v = 'k', n = 40] = process.argv;
  const b = await browser();
  const p = await tab(b, { w: 1366, h: 768 });
  await ready(p, 'still&nointro');
  const r = await p.evaluate(async ([v, n]) => {
    S.q = 0;
    glSize(G.w, G.h, 0);
    const R = rng(v.charCodeAt(0) * 7), out = [];
    let pics = 0, panels = 0, minL = 99;
    const TX = /undefined|NaN|\[object|null|Infinity/;
    const hit = (a, b) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1;

    for (let i = 0; i < n; i++) {
      const t = T_MIN + R() * (T_MAX - T_MIN), m = 'gb'[i % 2], L = ['hi', 'en', 'gu'][i % 3];

      if (lang !== L) UI.setLang(L);

      if (i % 4 === 0) App.goTo(Places.LIST[Math.floor(R() * Places.LIST.length)]);

      if (i % 4 === 1) {
        const a = Places.LIST[Math.floor(R() * Places.LIST.length)];
        UI.mode('n');
        App.openChart({
          id: 't' + i,
          name: 'x'.repeat(1 + i % 30),
          d: [2000, 1, 1, 0, 0],
          t: T_MIN + R() * (T_MAX - T_MIN),
          at: a
        });
      }

      UI.mode(m);
      UI.view(v);
      UI.jump(t);
      App.run(3.4, 1 / 15);
      const w = new Date(t).toISOString().slice(0, 16) + ' ' + m + v + ' ' + L;
      const chk = x => {
        pics++;
        const els = [...document.querySelectorAll('.lb.on')].map(e => {
          const r = e.getBoundingClientRect();

          return { t: e.innerText.replace(/\n/g, ' '), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
        });

        for (let a = 0; a < els.length; a++) {
          if (TX.test(els[a].t)) out.push(w + x + ' word ' + els[a].t);

          for (let c = a + 1; c < els.length; c++) if (hit(els[a], els[c]))
            out.push(w + x + ' overlap ' + els[a].t + ' × ' + els[c].t);
        }

        if (!x && v !== 's') {
          const miss = PL.filter(q => POS[q].on && !Labels.boxes().some(o => o.id === 't' + q));

          if (miss.length) out.push(w + ' no name for ' + miss.join());
        }
      };

      chk('');
      const q = PL[i % 9];
      UI.pickBody('t', q);
      App.run(1.2, 1 / 15);
      chk(' ' + q);
      panels++;
      const h = document.getElementById('p-info').innerText;

      if (TX.test(h)) out.push(w + ' panel ' + q + ' ' + h.match(TX)[0]);
      const e = Math.abs(AST.w180(POS[q].lon - AST.lon(q, S.t)));

      if (e > 1e-6) out.push(w + ' ' + q + ' stands wrong by ' + e);
      UI.pickHouse(1 + i % 12);
      App.run(.8, 1 / 15);
      chk(' house');
      panels++;
      const k = document.getElementById('p-info').innerText;

      if (TX.test(k)) out.push(w + ' house panel');
      UI.clear();
    }

    return { out, pics, panels };
  }, [v, +n]);

  console.log(v, 'pictures', r.pics, 'panels', r.panels, 'problems', r.out.length, p.errs);
  r.out.slice(0, 12).forEach(x => console.log('  ', x));
  await b.close();
  process.exitCode = r.out.length || p.errs.length ? 1 : 0;
})().catch(fail);
