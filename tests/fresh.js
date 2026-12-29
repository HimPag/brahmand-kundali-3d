/* node fresh.js [page.html] run|step|stay|press : the open panel must say what a newly written panel would say (up to three parts side by side)
   run   · time really runs (day, month a second), then stops: the panel against the same panel written afresh
   step  · one step over sign changes, stations and combustion while a graha or a house stays open
   stay  · the chosen graha must stay in the picture while time runs; the Moon at a month a second passes by and the camera stands still
   press · real mouse and keyboard on the panel's buttons while the panel is being rewritten in fast time */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const part = process.argv[3];
  const b = await browser();
  const p = await tab(b, { w: 1280, h: 800 }), errs = p.errs;
  await ready(p, 'nointro');

  if (part === 'press') {
    let ok = 0, n = 0, foc = 0, fn = 0;
    await p.evaluate(() => {
      UI.mode('g');
      S.trav = null;
      UI.view('c');
    });

    await p.waitForTimeout(2700);

    for (const [q, s] of [['Moon', 2592000], ['Sun', 2592000], ['Mercury', 86400]]) {
      await p.evaluate(([q, s]) => {
        UI.clear();
        UI.pickBody('t', q);
        UI.rate(s);
        window.W0 = 0;
        new MutationObserver(() => W0++).observe(document.getElementById('p-info'), { childList: true });
      }, [q, s]);

      await p.waitForTimeout(400);

      for (let i = 0; i < 6; i++) {
        const was = await p.evaluate(() => S.close),
              r = await p.evaluate(() => {
                const r = document.querySelector('#p-info [data-a=near]').getBoundingClientRect();
                return [r.left + r.width / 2, r.top + r.height / 2];
              });

        await p.mouse.move(...r);
        await p.mouse.down();
        await p.waitForTimeout(60 + i * 35);
        await p.mouse.up();
        await p.waitForTimeout(150);
        n++;

        if ((await p.evaluate(() => S.close)) !== was) ok++;
      }

      await p.evaluate(() => document.querySelector('#p-info [data-a=near]').focus());

      for (let i = 0; i < 4; i++) {
        await p.waitForTimeout(220);
        fn++;

        if (await p.evaluate(() => document.activeElement && document.activeElement.dataset.a === 'near')) foc++;
      }

      console.log('  ', q, s, 'panel written again', await p.evaluate(() => W0), 'times');
    }

    /* the names in the picture, whose words change at every moment while time runs; a name may have flown on under the finger once, not twice */
    let lo = 0, ln = 0;
    const miss = [];
    await p.evaluate(() => {
      UI.clear();
      UI.rate(86400);
    });

    await p.waitForTimeout(500);

    for (const q of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Moon']) for (let again = 0; again < 2; again++) {
      const r = await p.evaluate(q => {
        UI.clear();
        const e = [...document.querySelectorAll('.lb.on')].find(x => x.innerText.split('\n')[0].includes(pName(q)));

        if (!e) return null;
        const r = e.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      }, q);

      if (!r) break;

      if (!again) ln++;
      await p.mouse.move(...r);
      await p.mouse.down();
      await p.waitForTimeout(80);
      await p.mouse.up();
      await p.waitForTimeout(120);
      const g = await p.evaluate(() => S.sel && S.sel.p);

      if (g === q) lo++; else miss.push(q + '→' + g);
      await p.evaluate(() => UI.clear());
      await p.waitForTimeout(500);

      if (g === q) break;
    }

    console.log('press names in the picture that answered at a day a second', lo, 'of', ln, miss.join(', '));
    console.log('press buttons that answered', ok, 'of', n, '| keyboard focus kept', foc, 'of', fn, '| errors', errs);
    await b.close();
    process.exitCode = ok < n || foc < fn || lo < ln || ln < 6 || errs.length ? 1 : 0;
    return;
  }

  const r = await p.evaluate(async part => {
    const W = ms => new Promise(r => setTimeout(r, ms)), P = () => document.getElementById('p-info'), out = [];
    let n = 0;

    /* the words of the panel without the fields that count on every tenth of a second */
    const txt = () => {
      const c = P().cloneNode(true);
      c.querySelectorAll('[id^=lv-],#st-u').forEach(e => e.remove());
      return c.textContent.replace(/\s+/g, ' ').trim();
    };

    const both = tag => {
      const a = txt();
      UI.sync(true);
      const c = txt();
      n++;

      if (a !== c) {
        let i = 0;

        while (a[i] === c[i])
          i++;

        out.push([tag, 'was:   ' + a.slice(Math.max(0, i - 25), i + 60), 'fresh: ' + c.slice(Math.max(0, i - 25), i + 60)]);
      }
    };

    UI.mode('g');
    S.trav = null;
    UI.view('c');
    await W(2700);

    if (part === 'run') {
      for (const [k, s] of [
        ['Moon', 86400],
        ['Moon', 2592000],
        ['Mercury', 2592000],
        ['Mars', 2592000],
        ['Sun', 2592000],
        [5, 86400],
        [9, 2592000],
        [12, 2592000]
      ]) {
        typeof k === 'string' ? UI.pickBody('t', k) : UI.pickHouse(k);
        UI.rate(s);
        await W(1500 + Math.random() * 700);
        document.getElementById('b-play').click();
        S.trav = null;
        await W(560);
        both(k + ' at ' + s);
        UI.now();
        S.trav = null;
        UI.clear();
      }
    }

    if (part === 'step') {
      const ev = [];

      for (const q of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
        let v0 = null;

        for (let t = Date.UTC(2026, 11, 28), i = 0, k = 0; i < 800 && k < 2; i++, t += 864e5) {
          const v = AST.speed(q, t);

          if (v0 !== null && v0 * v < 0) {
            k++;
            ev.push([q, t - 2 * 864e5, t + 864e5, 'station']);
          }

          v0 = v;
        }
      }

      for (const q of ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
        let c0 = null;

        for (let t = Date.UTC(2026, 11, 28), i = 0, k = 0; i < 800 && k < 2; i++, t += 864e5) {
          const c = isCombust(q, AST.lon(q, t), AST.speed(q, t) < 0, AST.lon('Sun', t));

          if (c0 !== null && c0 !== c) {
            k++;
            ev.push([q, t - 864e5, t, 'combust ' + c]);
          }

          c0 = c;
        }
      }

      for (const q of ['Moon', 'Sun', 'Mercury', 'Venus']) {
        let s0 = null, k = 0;

        for (let t = Date.UTC(2027, 0, 2), i = 0; i < 900 && k < (q === 'Moon' ? 4 : 2); i++, t += 6 * 36e5) {
          const s = Math.floor(AST.lon(q, t) / 30) + 1;

          if (s0 !== null && s0 !== s) {
            k++;
            ev.push([hFrom(LAG, s), t - 6 * 36e5, t, q + ' enters']);
            ev.push([hFrom(LAG, s0), t - 6 * 36e5, t, q + ' leaves']);
          }

          s0 = s;
        }
      }

      for (const [k, a, c, w] of ev) {
        UI.clear();
        UI.jump(a);
        S.trav = null;
        typeof k === 'string' ? UI.pickBody('t', k) : UI.pickHouse(k);
        await W(120);
        S.clock = c;
        await W(1000);
        both(k + ' ' + w + ' ' + new Date(c).toISOString().slice(0, 10));
      }
    }

    if (part === 'stay') {
      let FR = 0;
      (function f() {
        FR++;
        requestAnimationFrame(f);
      })();

      for (const [q, v, s] of [
        ['Moon', 's', 3600],
        ['Moon', 's', 86400],
        ['Moon', 's', 2592000],
        ['Mercury', 's', 2592000],
        ['Sun', 's', 2592000],
        ['Moon', 'near', 86400],
        ['Moon', 'near', 2592000],
        ['Mercury', 'near', 2592000]
      ]) for (let again = 0; again < 3; again++) {
        UI.now();
        S.trav = null;
        UI.clear();

        if ((S.view === 's') !== (v === 's')) {
          UI.view(v === 's' ? 's' : 'c');
          await W(2800);
        }

        UI.pickBody('t', q);

        if (v === 'near') App.goNear(true);
        await W(2100);
        UI.rate(s);
        await W(v === 's' && s > 1e6 ? 1500 : 600);
        const x = [], y = [], d0 = cam.getWorldDirection(new THREE.Vector3()), f0 = FR;
        let off = 0, turn = 0;

        for (let i = 0; i < 24; i++) {
          await W(83);
          const m = POS[q].w.clone().project(cam);

          if (m.z < 1) {
            x.push(m.x);
            y.push(m.y);
          }

          if (m.z > 1 || Math.abs(m.x) > .95 || Math.abs(m.y) > .95) off++;
          turn = Math.max(turn, cam.getWorldDirection(new THREE.Vector3()).angleTo(d0) * 57.3);
        }

        if (FR - f0 < 12 && again < 2) {
          out.push(['ok ' + q + ' ' + v + ' ' + s + ': the page drew only ' + (FR - f0) + ' pictures in 2 s, asked again']);
          continue;
        }

        n++;
        const t = q + ' ' + v + ' ' + s + ': ' + (FR - f0) + ' pictures, x ' + Math.min(...x).toFixed(2) + '..' + Math.max(...x).toFixed(2) + ' y ' + Math.min(...y).toFixed(2) + '..' + Math.max(...y).toFixed(2) + ', off the picture ' + off + '/24, camera turned ' + turn.toFixed(1) + '°';
        const fly = q === 'Moon' && v === 's' && s > 1e6;
        out.push([(fly ? turn < 4 && off < 24 : !off) ? 'ok ' + t : t]);
        break;
      }
    }

    return { n, out };
  }, part);

  const bad = r.out.filter(x => !/^ok /.test(x[0]));
  console.log(part, 'checked', r.n, 'wrong', bad.length, '| errors', errs);
  (part === 'stay' ? r.out : bad).slice(0, 14).forEach(x => console.log('  ', x.join('\n      ')));
  await b.close();
  process.exitCode = bad.length || errs.length ? 1 : 0;
})().catch(fail);
