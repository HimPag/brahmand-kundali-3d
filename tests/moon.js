/* node moon.js [page.html] WxH : the houses counted from the lagna and from the birth Moon.
   Six births with the Moon in six different signs, in the three modes:
   the first house is the right sign, every graha stands in the right field, every number in names and panels fits,
   counted from the lagna everything is as before, and the control obeys mouse, finger and keys */
const { browser, tab, ready, fail } = require('./kit');

const size = process.argv[3] || '1366x768', [w, h] = size.split('x').map(Number);

(async () => {
  const b = await browser(), p = await tab(b, { w, h, touch: w < 600 });
  await ready(p, 'still&nointro');
  const r = await p.evaluate(() => {
    const out = [], TX = /undefined|NaN|\[object|null|Infinity/;
    let n = 0, pics = 0;
    S.q = 0;
    glSize(G.w, G.h, 0);
    const sg = x => Math.floor((((x % 360) + 360) % 360) / 30) + 1,
          H = (l, s) => (s - l + 12) % 12 + 1,
          hit = (a, b) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1,
          ok = (c, t) => {
            n++;

            if (!c) out.push(t);
          },
          ui = () => document.getElementById('ui').innerText,
          wide = innerWidth > 1000;

    const quiet = () => {
      document.querySelector('.toast').classList.remove('on');
      S.walls = null;
    };

    const look = t => {
      pics++;
      document.getAnimations().forEach(a => {
        try {
          a.finish();
        } catch (e) {}
      });

      const L = [...document.querySelectorAll('.lb.on')].map(e => {
              const r = e.getBoundingClientRect();

              return { t: e.innerText.replace(/\n/g, ' '), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
            }),
            W = UI.walls();

      L.forEach((a, i) => {
        for (let j = i + 1; j < L.length; j++) if (hit(a, L[j])) out.push(t + ' overlap ' + a.t + ' × ' + L[j].t);

        if (W.some(u => hit(a, u))) out.push(t + ' under a bar ' + a.t);
      });

      if (TX.test(ui())) out.push(t + ' broken word');
    };

    /* the page's own reckoning is not asked: signs come from the longitudes */
    const right = (t, first) => {
      ok(LAG === first, t + ': first house is sign ' + LAG + ', not ' + first);
      const g = S.mode === 'g', tm = S.mode === 'n' ? C.t : S.t;

      for (let s = 1; s <= 12; s++) ok(Wheel.P[s].h === H(first, s), t + ': sign ' + s + ' in house ' + Wheel.P[s].h);

      for (const q of PL) {
        const s = sg(AST.lon(q, tm)), X = POS[q].w.x / SC + 200, Y = 200 - POS[q].w.y / SC;
        ok(kbDepth(H(first, s), X, Y) > 0, t + ': ' + q + ' is not drawn over house ' + H(first, s));
      }

      if (S.mode === 'b') C.planets.forEach(x => {
        const s = sg(AST.lon(x.p, C.t)), z = SEAL[x.p].w;
        ok(
          kbDepth(H(first, s), z.x / SC + 200, 200 - z.y / SC) > 0,
          t + ': birth ' + x.p + ' is not drawn over house ' + H(first, s)
        );
      });

      /* what is written in the fields */
      for (let s = 1; s <= 12; s++) {
        const z = Labels.I.get('s' + s), x = z && z.el && z.el.classList.contains('on') ? z.el.innerText.match(/भाव (\d+)/) : null;

        if (x) ok(+x[1] === H(first, s), t + ': written house ' + x[1] + ' for sign ' + s);
      }

      if (wide) ok(
        /चन्द्र लग्न/.test(Labels.I.get('s' + first).el.innerText) === (S.from === 'm'),
        t + ': the first field says ' + Labels.I.get('s' + first).el.innerText.replace(/\n/g, ' ')
      );

      /* every drishti: the sign it falls on, and the number of that house */
      const L = Eng.L[S.mode === 'n' ? 'natal' : 'tr'];

      for (const q of PL) {
        const s = sg(AST.lon(q, tm));
        L[q].forEach(d => {
          ok(d.s === (s + d.n - 2) % 12 + 1 && d.h === H(first, d.s), t + ': drishti ' + q + ' ' + d.n + ' on house ' + d.h);
        });
      }
    };

    const at = Places.city('Ujjain'), births = [];

    for (let i = 0, m = 1; i < 6; i++, m += 2) {
      let t = Date.UTC(1955 + i * 11, (i * 5) % 12, 4 + i * 3, i * 4);

      while (sg(AST.lon('Moon', t)) !== m)
        t += 36e5;

      births.push(t);
    }

    births.forEach((t, i) => {
      App.openChart({ id: 't' + i, name: 'T', d: [2000, 1, 1, 0, 0], t, at }, 'n');
      UI.view('k');
      UI.mode('n');
      App.run(3, 1 / 15);
      const moon = sg(AST.lon('Moon', C.t)), lag = sg(AST.asc(C.t, at.lat, at.lon));
      ok(moon === i * 2 + 1, 'birth ' + i + ' has its Moon in sign ' + moon);

      for (const m of 'ngb') {
        UI.mode(m);
        App.run(4, 1 / 15);

        if (m !== 'n') UI.jump(Date.UTC(2026, 2 + i, 9, i * 3));
        App.run(4, 1 / 15);
        quiet();
        App.run(.4, 1 / 15);
        const T = 'birth ' + (i + 1) + ' ' + m, first = m === 'g' ? sg(AST.asc(S.t, PLACE.w.lat, PLACE.w.lon)) : lag;
        ok(S.from === 'l', 'the houses are not counted from the lagna at first');
        right(T + ' by lagna', first);
        const q = PL[(i * 3 + 'ngb'.indexOf(m)) % 9];
        UI.pickBody('t', q);
        App.run(.5, 1 / 10);

        if (m !== 'n') {
          S.play = false;
          S.live = false;
          App.run(.3, 1 / 10);
        }

        const read = () => [...document.querySelectorAll('#p-info h2,#p-info .sub,#p-info .cps,#p-info .dr,#p-info .lead,#p-info .fine')].map(e => e.innerText).join('|'), was = read();
        ok(!/चन्द्र से गिने/.test(was), T + ': the panel speaks of the Moon');
        UI.from('m');
        App.run(4, 1 / 15);
        const s = sg(AST.lon(q, m === 'n' ? C.t : S.t)), now = read();
        ok(
          now.includes('चन्द्र से गिने हैं') && now.includes('यही राशि भाव ' + H(lag, s) + ' है'),
          T + ': the panel of ' + q + ' does not say from where it counts'
        );

        ok(
          document.getElementById('lv-n').textContent.startsWith(houseLbl(H(moon, s))),
          T + ': the panel puts ' + q + ' in ' + document.getElementById('lv-n').textContent
        );

        ok(
          m === 'n' || /गोचर (अनुकूल|प्रतिकूल)/.test(now) && /गोचर प्रतिकूल/.test(now) === !gocharGood(q, H(moon, s)),
          T + ': favourable or not, ' + q
        );

        look(T + ' by Moon ' + q);
        const k = 1 + (i * 5 + 2) % 12;
        UI.pickHouse(k);
        App.run(1.5, 1 / 15);
        const hp = document.getElementById('p-info').innerText, hs = (moon + k - 2) % 12 + 1;
        ok(hp.includes(sName(hs)) && hp.includes('यही राशि भाव ' + H(lag, hs) + ' है'), T + ': the panel of house ' + k);
        look(T + ' by Moon house ' + k);
        UI.clear();
        App.run(3, 1 / 15);
        quiet();
        App.run(.4, 1 / 15);
        right(T + ' by Moon', moon);
        look(T + ' by Moon');

        if (m === 'g') {
          S.play = true;
          UI.jump(S.t + 5 * 36e5);
          App.run(5, 1 / 15);
          quiet();
          App.run(.4, 1 / 15);
          right(T + ' by Moon, five hours later', moon);
        }

        if (innerWidth > 760) {
          UI.left('list');
          App.run(.6, 1 / 10);
          PL.forEach(z => {
            const s = sg(AST.lon(z, m === 'n' ? C.t : S.t));
            ok(
              document.getElementById('gl-s-' + z).textContent.includes(houseLbl(H(moon, s))),
              T + ': the list puts ' + z + ' elsewhere'
            );
          });

          UI.left(null);
        }

        if (m !== 'g') {
          UI.from('l');
          UI.pickBody('t', q);
          App.run(3, 1 / 15);

          if (m === 'n') ok(read() === was, T + ': back at the lagna the panel of ' + q + ' is another one');
          UI.clear();
        }

        UI.from('l');
        App.run(3, 1 / 15);
        quiet();
        App.run(.4, 1 / 15);
        right(T + ' again by lagna', m === 'g' ? sg(AST.asc(S.t, PLACE.w.lat, PLACE.w.lon)) : lag);
        S.play = true;
      }

      UI.now();
    });

    /* the ring: the golden light stands at the Moon */
    UI.mode('b');
    UI.view('c');
    UI.from('m');
    App.run(8, 1 / 15);
    ok(Math.abs(S.gl - planet(C, 'Moon').lon) < 1e-9 && S.g0 > .9, 'the light on the ring is not at the birth Moon');
    look('ring by Moon');
    UI.from('l');
    App.run(6, 1 / 15);
    ok(S.gl === C.lagna.lon && S.g0 > .9, 'the light on the ring is not at the birth lagna');

    return { out, n, pics };
  });

  /* the control itself */
  const st = () => p.evaluate(() => ({
          f: S.from,
          l: LAG,
          m: document.querySelector('#u-from [data-v=m]').getAttribute('aria-checked'),
          L: C.lagna.sign,
          M: C.planets.find(x => x.p === 'Moon').sign
        })),
        say = (c, t) => {
          r.n++;

          if (!c) r.out.push(t);
        };

  await p.evaluate(() => {
    UI.mode('n');
    UI.view('k');
    App.run(4, 1 / 15);
  });

  const press = async v => {
    const q = await p.evaluate(v => {
      const e = document.querySelector('#u-from [data-v=' + v + ']').getBoundingClientRect();
      return [e.left + e.width / 2, e.top + e.height / 2, e.height];
    }, v);

    say(q[2] >= 28, 'the button is only ' + q[2] + ' high');

    if (w < 600) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1], { delay: 70 });
    await p.evaluate(() => App.run(3, 1 / 15));
    return st();
  };

  let z = await press('m');
  say(z.f === 'm' && z.l === z.M && z.m === 'true', 'pressed: ' + JSON.stringify(z));
  z = await press('l');
  say(z.f === 'l' && z.l === z.L && z.m === 'false', 'pressed back: ' + JSON.stringify(z));
  await p.keyboard.press('m');
  z = await st();
  say(z.f === 'm', 'key M');
  await p.keyboard.press('l');
  z = await st();
  say(z.f === 'l', 'key L');
  await p.focus('#u-from [data-v=l]');
  await p.keyboard.press('ArrowRight');
  z = await st();
  say(z.f === 'm', 'arrow key: ' + JSON.stringify(z));

  /* a chart just made is shown from its lagna */
  await p.evaluate(() => {
    const x = People.save({
      id: 'neu',
      name: 'N',
      d: [2001, 3, 4, 5, 6],
      t: Date.UTC(2001, 2, 4, 0, 0),
      at: Places.city('Delhi')
    }, true) || People.find('neu');

    UI.born(x);
    App.run(14, 1 / 15);
  });

  z = await st();
  say(z.f === 'l' && z.l === z.L, 'a new chart: ' + JSON.stringify(z));
  console.log(`moon ${size}: things looked at ${r.n}, pictures ${r.pics}, wrong ${r.out.length}`, p.errs);
  r.out.slice(0, 14).forEach(x => console.log('   ' + x));
  await b.close();
  process.exitCode = r.out.length || p.errs.length ? 1 : 0;
})().catch(fail);
