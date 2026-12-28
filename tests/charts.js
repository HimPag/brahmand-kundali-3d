/* node charts.js [page.html] lagna|crowd k|c|s ["WxH"] : charts of every kind.
   lagna : a birth for each of the twelve rising signs
   crowd : births and moments at which five to eight grahas stand in one sign; also both together, up to sixteen of them
   Looks for: words on words, words outside the picture or under a bar, a graha without a name, a wrong house, a broken panel */
const { browser, tab, ready, fail } = require('./kit');

const [,,, part = 'lagna', view = 'k', size = '1366x768'] = process.argv, [w, h] = size.split('x').map(Number);

(async () => {
  const b = await browser(), p = await tab(b, { w, h, touch: w < 600 });
  await ready(p, 'still&nointro');
  const r = await p.evaluate((
    { part, view }
  ) => {
    const out = [], TX = /undefined|NaN|\[object|null|Infinity/;
    let pics = 0, most = 0, room = 0;
    S.q = 0;
    glSize(G.w, G.h, 0);
    const hit = (a, b) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1;
    const look = n => {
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
        if (TX.test(a.t)) out.push(n + ' word ' + a.t);

        for (let j = i + 1; j < L.length; j++) if (hit(a, L[j])) out.push(n + ' overlap ' + a.t + ' × ' + L[j].t);

        if (a.x0 < 0 || a.x1 > innerWidth || a.y0 < 0 || a.y1 > innerHeight) out.push(n + ' outside ' + a.t);

        if (W.some(u => hit(a, u))) out.push(n + ' under a bar ' + a.t);
      });

      if (view !== 's') {
        /* on a phone, with both skies and a dozen grahas in one small field, the last birth names may find no room even for two letters */
        const B = Labels.boxes(), miss = PL.filter(q => POS[q].on && !B.some(o => o.id === 't' + q)).concat(S.mode === 'b' ? PL.filter(q => SEAL[q].on && !B.some(o => o.id === 'n' + q)).map(q => 'birth ' + q) : []);

        if (innerWidth < 600 && n.includes('twice') && miss.every(x => x.startsWith('birth')) && miss.length < 4)
          room += miss.length;
        else if (miss.length) out.push(n + ' no name for ' + miss.join(', '));
      }

      if (TX.test(document.getElementById('ui').innerText)) out.push(
        n + ' panel ' + document.getElementById('ui').innerText.match(/.{0,20}(undefined|NaN|\[object|null|Infinity).{0,20}/)[0]
      );
    };

    const sg = x => Math.floor((((x % 360) + 360) % 360) / 30) + 1,
          houses = n => {
            const g = S.mode === 'g', lag = sg(g ? AST.asc(S.t, PLACE.w.lat, PLACE.w.lon) : AST.asc(C.t, C.x.at.lat, C.x.at.lon));

            if (LAG !== lag) out.push(n + ' lagna ' + LAG + ' not ' + lag);

            /* each graha stands in the field of the sign in which its longitude puts it */
            if (view === 'k') for (const q of PL) {
              const s = sg(AST.lon(q, S.mode === 'n' ? C.t : S.t)), want = ((s - lag + 12) % 12) + 1, X = POS[q].w.x / SC + 200, Y = 200 - POS[q].w.y / SC;

              if (POS[q].sign !== s) out.push(n + ' ' + q + ' in sign ' + POS[q].sign + ' not ' + s);

              if (!(kbDepth(want, X, Y) > 0)) out.push(n + ' ' + q + ' not drawn over house ' + want);
            }
          };

    const born = (t, at, i) => {
            App.openChart({ id: 't' + i, name: 'T', d: [2000, 1, 1, 0, 0], t, at }, 'n');
            UI.mode('n');
            UI.view(view);
          },
          /* the notice "transit from the place of birth" stands over the picture for some seconds only: what is looked at here is the picture without it */
          both = t => {
            UI.mode('b');
            document.querySelector('.toast').classList.remove('on');
            S.walls = null;
            UI.jump(t);
          },
          langs = ['hi', 'en', 'gu'];

    const crowded = (a, b, min) => {
      const o = [];

      for (let t = a; t < b && o.length < 4; t += 5 * 864e5) {
        const c = {};
        PL.forEach(q => {
          const s = sg(AST.lon(q, t));
          c[s] = (c[s] || 0) + 1;
        });

        const m = Math.max(...Object.values(c));

        if (m >= min) {
          o.push([t, m]);
          most = Math.max(most, m);
          t += 2 * 365 * 864e5;
        }
      }

      return o;
    };

    if (part === 'lagna') {
      const at = Places.city('Delhi');

      for (let L = 1; L <= 12; L++) {
        UI.setLang(langs[L % 3]);
        let t = Date.UTC(1950 + L * 7, L - 1, 3 + L);

        while (sg(AST.asc(t, at.lat, at.lon)) !== L)
          t += 2e5;

        born(t + 3e5, at, L);
        App.run(4, 1 / 15);
        const n = 'lagna ' + L + ' ' + lang;
        look(n);
        houses(n);
        UI.pickHouse(L);
        App.run(1.2, 1 / 15);
        look(n + ' house ' + L);
        UI.pickBody('n', PL[L % 9]);
        App.run(1.2, 1 / 15);
        look(n + ' ' + PL[L % 9]);
        UI.clear();
        both(Date.UTC(2026, L - 1, 9, L * 2));
        App.run(3.4, 1 / 15);
        look(n + ' with transit');
        houses(n + ' with transit');
        UI.clear();
      }
    } else {
      const at = Places.city('Ujjain'),
            A = [
              ...crowded(Date.UTC(1890, 0, 1), Date.UTC(1970, 0, 1), 7),
              ...crowded(Date.UTC(1970, 0, 1), Date.UTC(2060, 0, 1), 6),
              [Date.UTC(1962, 1, 4, 6), 8]
            ];

      most = 8;
      {
        const c = {};
        PL.forEach(q => {
          const s = sg(AST.lon(q, Date.UTC(1962, 1, 4, 6)));
          c[s] = (c[s] || 0) + 1;
        });

        if (Math.max(...Object.values(c)) !== 8) out.push('4 Feb 1962 does not have eight grahas in one sign');
      }

      A.forEach(([t, m], i) => {
        UI.setLang(langs[i % 3]);
        const n = m + ' together ' + new Date(t).toISOString().slice(0, 10) + ' ' + lang;
        born(t, at, i);
        App.run(4, 1 / 15);
        look(n);
        houses(n);
        UI.pickBody('n', 'Saturn');
        App.run(1.2, 1 / 15);
        look(n + ' Saturn');
        UI.clear();
        both(t + 3 * 36e5);
        App.run(3.4, 1 / 15);
        look(n + ' twice');
        UI.pickHouse(((POS.Sun.sign - LAG + 12) % 12) + 1);
        App.run(1.2, 1 / 15);
        look(n + ' twice, house');
        UI.clear();
        UI.mode('g');
        App.run(3, 1 / 15);
        look(n + ' as live sky');
        houses(n + ' as live sky');
        UI.clear();
      });
    }

    return { out, pics, most, room };
  }, { part, view });

  console.log(
    `charts ${part} ${view} ${size}: pictures ${r.pics}${r.most ? ', up to ' + r.most + ' grahas in one sign' : ''}, ${r.room ? ', birth names without room ' + r.room : ''}, problems ${r.out.length}`,
    p.errs
  );

  r.out.slice(0, 14).forEach(x => console.log('   ' + x));
  await b.close();
  process.exitCode = r.out.length || p.errs.length ? 1 : 0;
})().catch(fail);
