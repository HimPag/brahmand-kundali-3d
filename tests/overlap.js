/* node overlap.js [page.html] [hi|en|gu] ["WxH,WxH"] — every view and mode: does any text lie on another one, is any word broken? */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, lang = 'hi', sizes = '1440x900,390x844'] = process.argv;
  const b = await browser();
  let bad = 0, n = 0;
  const errs = new Set();

  for (const z of sizes.split(',')) {
    const [w, h] = z.split('x').map(Number);
    const p = await tab(b, { w, h, lang });
    await ready(p, 'still&nointro');
    const r = await p.evaluate(() => {
      const out = [];
      let n = 0, NP = 0;
      S.q = 0;
      glSize(G.w, G.h, 0);
      const TX = /undefined|NaN|\[object|null|Infinity/;

      /* on a phone the form lies over everything */
      const ASK = () => !!document.querySelector('.pan.ask:not([hidden])') && matchMedia('(max-width:760px) and (max-aspect-ratio:5/4)').matches;
      const hit = (a, b, m = 0) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m;
      const look = name => {
        n++;
        document.getAnimations().forEach(a => {
          try {
            a.finish();
          } catch (e) {}
        });

        const B = Labels.boxes(),
              els = [...document.querySelectorAll('.lb.on')].map(e => {
                const r = e.getBoundingClientRect();

                return { t: e.innerText.replace(/\n/g, ' '), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
              });

        for (let i = 0; i < els.length; i++) {
          const a = els[i];

          if (TX.test(a.t)) out.push(name + ' word: ' + a.t);

          for (let j = i + 1; j < els.length; j++) if (hit(a, els[j], 1))
            out.push(name + ' overlap: ' + a.t + ' × ' + els[j].t);

          if (a.x0 < 0 || a.x1 > innerWidth || a.y0 < 0 || a.y1 > innerHeight) out.push(name + ' outside: ' + a.t);
        }

        const ui = [
          '.top h1',
          '#b-me',
          '#b-place',
          '#u-mode',
          '#u-from',
          '.tools',
          '.leg',
          '#cta',
          '#u-view',
          '#clock',
          '#speed',
          '#life-b',
          '#life-t',
          '#p-info',
          '#p-left',
          '#cap[data-on]',
          '.toast.on'
        ].map(k => {
          const e = document.querySelector(k);

          if (!e || e.hidden) return null;
          const r = e.getBoundingClientRect();

          return r.width && r.height ? { t: k, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom } : null;
        }).filter(Boolean);

        if (Nak.g.visible && S.kk < .3) {
          const P = [],
                circ = (q, l, k = 1) => Math.hypot(clamp(q.x, l.x0, l.x1) - q.x, clamp(q.y, l.y0, l.y1) - q.y) < q.r * k,
                small = b => ({ x0: b.x0 + 2, x1: b.x1 - 2, y0: b.y0 + 1, y1: b.y1 - 1 });

          for (let i = 0; i < 27; i++) for (let j = 0; j < 3; j++) if (Nak.goal[i * 4 + j] > .05) {
            const t = ['name ', 'small letters ', 'seal '][j] + nkName(i + 1);

            if (j === 2) P.push({ i, j, s: Nak.SEALS[i], t, d: Nak.SEALS[i].z });
            else {
              const z = Nak.quad(i, toScreen, j);

              if (z) P.push({ i, j, z, t, d: z.d });
            }
          }

          NP += P.length;

          for (const a of P) {
            for (const l of els) if (a.j < 2 ? Nak.cross(a.z, l) : circ(a.s, l, .98))
              out.push(name + ' label on ' + a.t + ': ' + l.t);

            for (const u of ui) if (a.j < 2 && Nak.cross(a.z, u)) out.push(name + ' ' + a.t + ' under ' + u.t);

            if (a.j < 2 && S.gv < .5 && S.cl < .4) for (const q of PL) {
              const d = POS[q], k = d.sr * .8;

              if (d.on && Nak.cross(a.z, { x0: d.sx - k, x1: d.sx + k, y0: d.sy - k * .7, y1: d.sy + k * .7 }))
                out.push(name + ' ' + a.t + ' cut by ' + q);
            }

            for (const b of P) if (b.i !== a.i && b.d < a.d - 25 && (b.j < 2 ? (a.j < 2 ? Nak.cross(a.z, small(b.z.b)) : circ(a.s, small(b.z.b), .9)) : (a.j < 2 && Nak.cross(a.z, {
              x0: b.s.x - b.s.r * .7,
              x1: b.s.x + b.s.r * .7,
              y0: b.s.y - b.s.r * .7,
              y1: b.s.y + b.s.r * .7
            }))))
              out.push(name + ' ' + b.t + ' before ' + a.t);

            if (a.j === 2) for (const b of P) if (b.i === a.i && b.j < 2 && Nak.cross(b.z, {
              x0: a.s.x - a.s.r * .68,
              x1: a.s.x + a.s.r * .68,
              y0: a.s.y - a.s.r * .68,
              y1: a.s.y + a.s.r * .68
            }))
              out.push(name + ' own seal on ' + b.t);
          }
        }

        for (let i = 0; i < ui.length; i++) {
          for (let j = i + 1; j < ui.length; j++) if (hit(ui[i], ui[j], 1) && !(ui[i].t == '#cap[data-on]' || ui[j].t == '#cap[data-on]') && !(ASK() && (ui[i].t === '#p-left' || ui[j].t === '#p-left')))
            out.push(name + ' ui: ' + ui[i].t + ' × ' + ui[j].t);

          for (const a of els) if (hit(a, ui[i], 1) && !(ASK() && ui[i].t === '#p-left'))
            out.push(name + ' label on ui: ' + a.t + ' × ' + ui[i].t);

          if (ui[i].x0 < -1 || ui[i].x1 > innerWidth + 1 || ui[i].y0 < -1 || ui[i].y1 > innerHeight + 1)
            out.push(name + ' ui outside: ' + ui[i].t);
        }

        document.querySelectorAll('#ui button,#ui h2,#ui dd,#ui dt,#ui .cp').forEach(e => {
          if (e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')
            out.push(name + ' cut: ' + e.innerText.slice(0, 40));
        });

        const t = document.getElementById('ui').innerText;

        if (TX.test(t))
          out.push(name + ' ui word: ' + t.match(/.{0,30}(undefined|NaN|\[object|null|Infinity).{0,20}/)[0]);
      };

      const D = [Date.now(), Date.UTC(2027, 1, 6, 16, 0), Date.UTC(2031, 6, 9, 2, 0)];

      for (const m of 'ngb') {
        UI.mode(m);

        for (const v of 'kcs') {
          UI.view(v);

          if (m !== 'n') UI.jump(D['kcs'.indexOf(v)]);
          App.run(7, 1 / 20);
          look(m + v);
          UI.pickBody('t', PL[(n * 2) % 9]);
          App.run(3, 1 / 20);
          look(m + v + ' ' + S.sel.p);

          if (m === 'b') {
            UI.pickBody('n', PL[(n * 5) % 9]);
            App.run(3, 1 / 20);
            look(m + v + ' birth ' + S.sel.p);
          }

          UI.pickHouse(1 + n % 12);
          App.run(3, 1 / 20);
          look(m + v + ' house ' + S.house);

          if (v !== 'k') {
            UI.pickNak(1 + (n * 7) % 27);
            App.run(3, 1 / 20);
            look(m + v + ' nakshatra ' + S.nak);
          }

          UI.clear();
        }
      }

      UI.from('m');

      for (const [m, v] of ['nk', 'gk', 'bk', 'bc']) {
        UI.mode(m);
        UI.view(v);
        App.run(7, 1 / 20);
        look('by Moon ' + m + v);
        UI.pickBody('t', PL[(n * 2) % 9]);
        App.run(3, 1 / 20);
        look('by Moon ' + m + v + ' ' + S.sel.p);
        UI.pickHouse(1 + n % 12);
        App.run(3, 1 / 20);
        look('by Moon ' + m + v + ' house ' + S.house);
        UI.clear();
      }

      UI.from('l');
      UI.mode('g');
      UI.view('c');
      UI.now();

      for (const t of [.30, .18, .08, 0, -.15, -.4]) {
        App.aim.c.pit = t;
        App.run(4, 1 / 20);
        look('ring from ' + t);
        App.aim.c.yaw += 1.1;
        App.run(3, 1 / 20);
        look('ring turned, from ' + t);
      }

      App.aim.c.pit = .46;

      for (const z of [.7, .45, .28]) {
        App.aim.c.z = z;
        App.aim.c.tx = -40;
        App.aim.c.ty = 12;
        App.run(3, 1 / 20);
        look('ring from near ' + z);
      }

      UI.view('k');
      App.run(6, 1 / 20);

      for (const z of [.7, .5, .35]) {
        App.aim.k.z = z;
        App.run(3, 1 / 20);
        look('chart from near ' + z);
      }

      UI.view('c');
      App.aim.c.z = 1;
      App.aim.c.tx = 0;
      App.aim.c.ty = -5;
      App.run(6, 1 / 20);

      for (const k of ['list', 'nat', 'set', 'place', 'me']) {
        UI.left(k);
        App.run(2, 1 / 20);
        look('left ' + k);
      }

      UI.left(null);
      UI.cta(true);
      App.run(2, 1 / 20);
      look('first card');
      UI.cta(false);

      for (const v of 'csk') {
        UI.view(v);
        App.run(7, 1 / 20);
        UI.crossed('Venus', 8);
        App.run(1, 1 / 20);
        look('toast ' + v);
        UI.pickBody('t', 'Mars');
        App.run(3, 1 / 20);
        look('toast ' + v + ' Mars');
        UI.clear();
      }

      People.save({
        id: 'long',
        name: 'Venkatalakshminarayana Iyer',
        d: [1990, 8, 14, 6, 30],
        t: Date.UTC(1990, 7, 14, 1, 0),
        at: {
          lat: 13.27,
          lon: 79.58,
          n: 'Venkatanarasimharajuvaripeta',
          st: 'Andhra Pradesh',
          cc: 'IN',
          z: 'Asia/Kolkata'
        }
      }, true);

      UI.openOne('long');

      for (const [m, v] of ['nk', 'gk', 'nc', 'bc', 'ns', 'gs']) {
        UI.mode(m);
        UI.view(v);
        App.run(6, 1 / 20);
        look('long names ' + m + v);
        UI.left('place');
        App.run(2, 1 / 20);
        look('long names, place panel ' + m + v);
        UI.left(null);
      }

      UI.view('k');
      UI.toPlace({
        lat: 19.8876,
        lon: 86.0945,
        n: 'Konark Sun Temple, the place of the great chariot',
        st: 'Odisha',
        cc: 'IN',
        z: 'Asia/Kolkata'
      });

      App.run(5, 1 / 20);
      look('another place, long name');

      return { out, n, NP };
    });

    n += r.n;
    bad += r.out.length;
    const u = [...new Set(r.out)];
    console.log(lang, z, 'pictures', r.n, 'nakshatra marks', r.NP, 'problems', r.out.length);
    u.slice(0, 14).forEach(x => console.log('   ', x));
    p.errs.forEach(e => errs.add(e));
    await p.close();
  }

  console.log('errors:', [...errs]);
  await b.close();
  process.exitCode = bad || errs.size ? 1 : 0;
})().catch(fail);
