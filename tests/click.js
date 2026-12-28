/* node click.js [page.html] mouse|touch|keys [WxH] : real mouse, touch and keys */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, kind = 'mouse', size] = process.argv, [SW, SH] = (size || (kind === 'touch' ? '390x844' : '1440x900')).split('x').map(Number);
  const b = await browser();
  const touch = kind === 'touch', p = await tab(b, { w: SW, h: SH, touch });
  await ready(p, 'still&nointro');
  await p.evaluate(() => {
    S.q = 0;
    glSize(G.w, G.h, 0);
  });

  const hit = async (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y, { delay: 70 });
  let ok = 0, skip = 0, named = 0, bad = [];
  const PLN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const st = () => p.evaluate(() => ({
    sel: S.sel && S.sel.layer + S.sel.p,
    house: S.house,
    nak: S.nak,
    view: S.view,
    mode: S.mode,
    close: S.close,
    play: S.play,
    live: S.live,
    rate: S.rate,
    panel: !document.getElementById('p-info').hidden
  }));

  if (kind !== 'keys') for (const m of 'ngb') {
    for (const v of 'kcs') {
      await p.evaluate(([m, v]) => {
        UI.mode(m);
        UI.view(v);

        if (v === 's' && m !== 'n') UI.jump(Date.UTC(2026, 11, 28, 19, 30));
        App.run(7, 1 / 20);
      }, [m, v]);

      const ids = [
        ...PLN.map(q => ['b', (m === 'n' ? 'natal' : 'tr') + q]),
        ...(m === 'b' ? PLN.map(q => ['b', 'natal' + q]) : []),
        ...Array.from({ length: 12 }, (_, i) => ['h', i + 1]),
        ...(v === 'k' ? [] : Array.from({ length: 27 }, (_, i) => ['q', i + 1]))
      ];

      for (const [k, id] of ids) {
        const q = await p.evaluate(([k, id, tol]) => {
          const free = (x, y) => {
            const e = document.elementFromPoint(x, y);
            return e && e.id === 'cv';
          };

          let z;

          if (k === 'b') {
            const n = id.startsWith('natal'), pl = id.replace(/^natal|^tr/, '');
            z = (n && S.mode === 'b' ? SEAL : POS)[pl];

            if (!z.on || !free(z.sx, z.sy)) return null;
            const a = Labels.at(z.sx, z.sy, 2);

            if (a && /^[tnble]/.test(a) && a !== (n && S.mode === 'b' ? 'n' : 't') + pl) return 'name';

            /* the name of another one is written over it: the written word wins, see names.js */const h = UI.pickAt(z.sx, z.sy, tol);
            return [z.sx, z.sy, h ? h.k + (h.p || h.h) : '-'];
          }

          if (k === 'q') {
            const s = Nak.SEALS[id - 1];

            if (!s.on || !free(s.x, s.y)) return null;
            const h = UI.pickAt(s.x, s.y, tol);

            if (h && h.k !== 'q' || Labels.at(s.x, s.y, Math.max(tol, 2))) return 'name';

            return [s.x, s.y, h ? h.k + h.n : '-'];
          }

          const w = Wheel.house(id);
          z = toScreen(Wheel.at(w.s, .5, S.kk > .5 ? .5 : .8, V3()), {});

          if (!z.front || !free(z.sx, z.sy)) return null;
          const h = UI.pickAt(z.sx, z.sy, tol);

          if (h && h.k !== 'h' && Labels.at(z.sx, z.sy, Math.max(tol, 2)) || h && h.h !== id && Labels.at(z.sx, z.sy, 2))
            return 'name';

          if (S.kk <= .5) {
            /* a nearer part of the ring stands before it */const o = cam.position, p = Wheel.at(w.s, .5, .8, V3()), L = p.clone().sub(o), far = L.length();
            L.normalize();
            const A = L.x * L.x + L.z * L.z, B = o.x * L.x + o.z * L.z, Q = o.x * o.x + o.z * o.z - RR * RR, D = B * B - A * Q;

            if (D > 0) {
              const t = (-B - Math.sqrt(D)) / A;

              if (t > 0 && t < far - 6 && Math.abs(o.y + L.y * t) < HH + 5) return null;
            }
          }

          return h && h.k === 'h' ? [z.sx, z.sy, 'h' + h.h] : null;
        }, [k, id, touch ? 9 : 0]);

        if (q === 'name') {
          named++;
          continue;
        }

        if (!q) {
          skip++;
          continue;
        }

        await hit(q[0], q[1]);
        const r = await st();
        const good = k === 'b' ? r.sel === id && r.panel : k === 'q' ? r.nak === id && r.panel : r.house === id && r.panel;

        if (good)
          ok++;
        else
          bad.push(m + v + ' ' + id + ' got ' + (r.sel || r.house || 'q' + r.nak) + ' (' + q[2] + ')');

        await p.evaluate(() => {
          UI.clear();
          App.run(1.2, 1 / 20);
        });
      }
    }
  } else {
    const key = async (k, f) => {
      await p.keyboard.press(k);
      const r = await st();

      if (f(r)) ok++; else bad.push(k + ' ' + JSON.stringify(r));
    };

    await key('2', r => r.view === 'c');
    await key('3', r => r.view === 's');
    await key('1', r => r.view === 'k');
    await key('g', r => r.mode === 'g' && r.view === 'k');
    await key('d', r => r.mode === 'b');
    await key(']', r => r.sel === 'trSun');
    await key(']', r => r.sel === 'trMoon');
    await key('[', r => r.sel === 'trSun');
    await key('Escape', r => !r.sel);
    await key(' ', r => !r.live && !r.play);
    await key(' ', r => r.play);
    await key('j', r => r.mode === 'n');
    const yaw = () => p.evaluate(() => {
            App.run(1.5, 1 / 20);
            return Math.atan2(cam.position.x, cam.position.z);
          }),
          y0 = await yaw();

    await p.keyboard.press('ArrowLeft');
    Math.abs((await yaw()) - y0) > .01 ? ok++ : bad.push('arrow key does not turn the view');

    /* / opens the search for a place, N the charts; in a field the same letters are only text */
    const left = () => p.evaluate(() => {
      const l = document.getElementById('p-left');

      return [
        l.hidden ? '' : l.querySelector('#lp-i') ? 'place' : l.querySelector('[data-new],.bf') ? 'charts' : 'other',
        document.activeElement.id
      ].join();
    });

    const see = async (what, want) => {
      const l = await left();
      l.split(',')[0] === want ? ok++ : bad.push(what + ' ' + l);
    };

    await p.keyboard.press('/');
    await see('/', 'place');
    (await left()).endsWith(',lp-i') ? ok++ : bad.push('/ does not lead into the field ' + (await left()));
    await p.keyboard.type('/n2');
    (await p.inputValue('#lp-i')) === '/n2' && (await st()).view === 'k' ? ok++ : bad.push('letters in the field ' + (await p.inputValue('#lp-i')));
    await p.keyboard.press('Escape');

    for (let i = 0; i < 2 && (await left())[0] !== ','; i++) await p.keyboard.press('Escape');
    await see('Esc closes the search', '');
    await p.keyboard.press('n');
    await see('N', 'charts');
    await p.keyboard.press('Escape');
    await see('Esc closes the charts', '');
    await p.click('#b-list');

    if (await p.evaluate(() => !document.getElementById('p-left').hidden)) ok++; else bad.push('list');
    await p.click('[data-pick=tMars]');
    let r = await st();
    r.sel === 'natalMars' ? ok++ : bad.push('list pick ' + JSON.stringify(r));
    await p.click('[data-a=near]');
    r = await st();
    r.close ? ok++ : bad.push('near');
    await p.keyboard.press('Escape');
    r = await st();
    !r.close && r.sel ? ok++ : bad.push('near esc');
    const dh = await p.evaluate(() => +document.querySelector('#p-info .dr').dataset.h);
    await p.click('#p-info .dr');
    r = await st();
    r.house === dh && r.panel ? ok++ : bad.push('drishti card ' + JSON.stringify(r) + ' wanted house ' + dh);
    await p.evaluate(() => {
      UI.mode('b');
      UI.view('k');
      UI.pickBody('t', 'Jupiter');
    });

    await p.click('#p-info [data-nak]');
    r = await st();
    const nj = await p.evaluate(() => Math.floor(POS.Jupiter.lon / (40 / 3)) + 1);
    r.nak === nj && r.view === 'c' && !r.sel ? ok++ : bad.push('card of a nakshatra ' + JSON.stringify(r) + ' wanted ' + nj);
    await p.keyboard.press('Escape');
    r = await st();
    !r.nak && !r.panel ? ok++ : bad.push('Esc on a nakshatra');
    await p.click('#b-nat');

    for (let i = 0; i < 10; i++) {
      const f = (i < 7 ? '5.' + i : '6.' + (i - 7));
      await p.click(`[data-f="${f}"]`);
      const g = await p.evaluate(([i]) => ({
        n: S.nf && [...S.nf].length,
        w: [...Array(27)].filter((_, k) => i < 7 ? NKD[k + 1].v === i : NKD[k + 1].g === i - 7).length,
        p: document.querySelectorAll('[data-f][aria-pressed=true]').length,
        f: S.filter
      }), [i]);

      g.n === g.w && g.p === 1 && !g.f ? ok++ : bad.push('group ' + f + JSON.stringify(g));
    }

    await p.click('[data-f="6.2"]');
    (await p.evaluate(() => S.nf === null && !document.querySelector('[data-f][aria-pressed=true]'))) ? ok++ : bad.push('group let go');
    await p.click('#b-nat');
    await p.evaluate(() => UI.mode('n'));
    await p.click('#b-now');
    r = await st();
    r.mode === 'g' && r.live ? ok++ : bad.push('now ' + JSON.stringify(r));
    await p.click('#u-rate [data-v="86400"]');
    r = await st();
    r.rate === 86400 && r.play && !r.live ? ok++ : bad.push('rate ' + JSON.stringify(r));
    await p.click('#b-rev');
    r = await st();
    r.rate === -86400 ? ok++ : bad.push('rev');
    const bx = await p.locator('#life-b').boundingBox();
    await p.mouse.click(bx.x + bx.width * .5, bx.y + 8, { delay: 70 });
    const t = await p.evaluate(() => new Date(S.t).toISOString());
    /* the live sky: the line is one day, its middle is noon */const m = await p.evaluate(() => tzT(S.t, zoneOf(PLACE.w)));
    Math.abs(+m.slice(0, 2) * 60 + +m.slice(3) - 720) < 8 ? ok++ : bad.push('day line ' + m);
    await p.evaluate(() => {
      UI.mode('b');
    });

    await p.mouse.click(bx.x + bx.width * .5, bx.y + 8, { delay: 70 });
    const y = await p.evaluate(() => {
      const Y = 365.25 * 864e5, end = Math.min(C.t + 100 * Y, T_MAX);
      return [(S.t - C.t) / Y, (end - C.t) / 2 / Y];
    });

    Math.abs(y[0] - y[1]) < 1 ? ok++ : bad.push('life line ' + y);
    await p.evaluate(() => UI.setLang('hi'));
    await p.click('#b-tour');

    for (let i = 0; i < 4; i++) {
      await p.evaluate(i => UI.tick(performance.now() + i * 20000), i + 1);
    }

    r = await st();
    r.sel ? ok++ : bad.push('tour ' + JSON.stringify(r));
    await p.click('#b-tour');
  }

  console.log(
    kind,
    'right',
    ok,
    'not in the picture',
    skip,
    'under another name',
    named,
    'wrong',
    bad.length,
    bad.slice(0, 12),
    'errors',
    p.errs.slice(0, 3)
  );

  await b.close();
  process.exitCode = bad.length || p.errs.length ? 1 : 0;
})().catch(fail);
