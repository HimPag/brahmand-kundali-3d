/* node follow.js [page.html] moon|sky|mercury|sun|hint : the really running page, one part per call (run up to three side by side).
   1 · fast time: the panel is written ten times a second, the picture sixty times; so the sign, house and label written must be true for a moment at most 0.13 s ago, never older
   2 · after a stop everything written must be exactly equal to the formula: sign, degree, house
   3 · the hint "touch any planet" must be gone in the tour and in the close view */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const b = await browser();
  const p = await tab(b, { w: 1280, h: 800 }), errs = p.errs;
  await ready(p, 'nointro');
  const part = process.argv[3];
  const r = await p.evaluate(async part => {
    const W = ms => new Promise(r => setTimeout(r, ms)), bad = [], stop = [];
    let n = 0, ch = 0, ns = 0, late = 0, nl = 0;
    const sg = (q, t) => Math.floor(AST.lon(q, t) / 30) + 1, hs = s => houseLbl(hFrom(LAG, s));
    UI.mode('g');

    for (let i = 0; i < 80 && (S.trav || i < 4); i++) await W(100);
    const txt = q => ({
      s: document.getElementById('lv-sg').textContent,
      h: document.getElementById('lv-n').textContent.split(' (')[0],
      d: document.getElementById('lv-d').textContent,
      l: ([...document.querySelectorAll('.lb.on')].map(x => x.innerText).find(x => x.split('\n')[0].includes(pName(q))) || '').replace(/\n/g, ' ')
    });

    for (const [q, v] of ({
      moon: [['Moon', 'c']],
      sky: [['Moon', 's']],
      mercury: [['Mercury', 'c']],
      sun: [['Sun', 'k']]
    })[part] || []) {
      UI.view(v);
      UI.pickBody('t', q);
      await W(500);

      for (const s of [3600, 86400, 2592000]) {
        UI.rate(s);
        await W(260);
        let last = null;

        for (let i = 0; i < 16; i++) {
          await W(97);
          const x = txt(q), t = S.t;
          n++;

          if (last !== null && last !== x.s) ch++;
          last = x.s;
          const can = new Set();

          for (let k = 0; k <= 130; k += 1) can.add(sg(q, t - k * s));
          const N = [...can];

          if (x.s !== sName(sg(q, t))) late++;

          if (!N.some(k => sName(k) === x.s && hs(k) === x.h))
            bad.push([q, v, s, x.s, x.h, 'now ' + sName(sg(q, t))]);

          /* the label: its sign where one is written, and always its degree and minute, must be true for a moment in the same 0.13 s */
          const g = /(\d+)°(\d+)′/.exec(x.l);

          if (g) {
            nl++;
            const L = +g[1] * 60 + +g[2], named = [...Array(12)].some((_, i) => x.l.includes(sName(i + 1)));
            let ok = false;

            for (let k = 0; k <= 130 && !ok; k += .25) {
              const a = AST.lon(q, t - k * s), d = a % 30 * 60;
              ok = Math.abs(d - L) <= 1.01 + Math.abs(AST.speed(q, t)) * 60 * s / 86400 * .00026 && (!named || x.l.includes(sName(Math.floor(a / 30) + 1)));
            }

            if (!ok)
              bad.push([q, v, s, 'label', x.l, 'now ' + sName(sg(q, t)) + ' ' + (AST.lon(q, t) % 30).toFixed(2)]);
          }
        }

        document.getElementById('b-play').click();
        await W(420);
        const x = txt(q), t = S.t, k = sg(q, t);
        ns++;

        if (S.play || x.s !== sName(k) || x.h !== hs(k) || Math.abs(parseInt(x.d) - Math.floor(AST.lon(q, t) % 30)) > 0)
          stop.push([q, v, s, x, sName(k), hs(k), (AST.lon(q, t) % 30).toFixed(3)]);

        UI.now();

        for (let i = 0; i < 60 && (S.trav || i < 2); i++) await W(100);
      }

      UI.clear();
      await W(200);
    }

    const cap = () => {
      const c = document.querySelector('.cap');
      return !c || c.hidden || !c.classList.contains('on') ? '' : c.innerText.replace(/\n/g, ' ');
    };

    const H = /छूएँ/;
    const hint = [];

    if (part !== 'hint') return { n, ch, late, bad, ns, stop, hint, nl };
    UI.view('c');
    await W(1200);
    UI.tour();

    for (let i = 0; i < 24; i++) {
      await W(250);
      const t = cap();

      if (H.test(t)) hint.push(['tour', i, t]);
    }

    UI.stopTour && UI.stopTour();
    UI.clear();
    await W(500);
    UI.pickBody('t', 'Mars');
    App.goNear(true);

    for (let i = 0; i < 8; i++) {
      await W(250);
      const t = cap();

      if (H.test(t)) hint.push(['near', i, t]);
    }

    return { n, ch, late, bad, ns, stop, hint, nl };
  }, part);

  console.log(
    part.padEnd(8),
    part === 'hint' ? '' : 'running: compared ' + r.n + ' times, labels ' + r.nl + ', sign changed ' + r.ch + ', a moment behind ' + r.late + ', more than 0.13 s behind ' + r.bad.length + ' | after a stop: compared ' + r.ns + ' wrong ' + r.stop.length,
    part === 'hint' ? 'hint seen in tour or close view ' + r.hint.length : '',
    '| errors',
    errs
  );

  [...r.bad.slice(0, 6), ...r.stop.slice(0, 6), ...r.hint.slice(0, 3)].forEach(x => console.log('  ', JSON.stringify(x)));
  await b.close();
  process.exitCode = r.bad.length || r.stop.length || r.hint.length || errs.length ? 1 : 0;
})().catch(fail);
