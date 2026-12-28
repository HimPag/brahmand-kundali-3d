/* node run.js [page.html] time|calm|tour|open|early : the page as it really runs: fast time, backwards, crossing a sign, reduced motion, tour; errors and speed */
const { browser, tab, ready, url, fail } = require('./kit');

(async () => {
  const [,,, kind = 'time'] = process.argv;
  const b = await browser();
  const p = await tab(b, { w: 1280, h: 800, calm: kind === 'calm' }), errs = p.errs;
  const say = (...a) => console.log(kind, ...a);
  const w = ms => p.waitForTimeout(ms);

  if (kind === 'early') {
    /* the window changes its size again and again while the page is still being made (a phone's address bar does this) */let done = false;
    await p.addInitScript(() => {
      window.RZ = 0;
      addEventListener('resize', () => RZ++);
    });

    const go = p.goto(url('nointro'), { waitUntil: 'commit' });
    const loop = (async () => {
      await go;
      const z = [[1000, 700], [390, 844], [844, 390], [1280, 800], [600, 900]];

      for (let i = 0; !done; i++) {
        await p.setViewportSize({ width: z[i % 5][0], height: z[i % 5][1] });
        await w(110);
      }
    })();

    await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
    done = true;
    await loop;
    await p.setViewportSize({ width: 1100, height: 720 });
    await w(900);
    say(await p.evaluate(() => {
      const r = G.r.domElement.getBoundingClientRect(), L = Labels.boxes();
      return 'size changes ' + RZ + ', picture ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' in a window of ' + innerWidth + 'x' + innerHeight + ', names ' + L.length + ', names outside ' + L.filter(q => q.x1 < 0 || q.x0 > innerWidth || q.y1 < 0 || q.y0 > innerHeight).length;
    }));

    say('errors', errs.slice(0, 4));
    await b.close();
    return;
  }

  await ready(p, kind === 'open' ? '' : 'nointro');
  const pos = () => p.evaluate(() => Object.fromEntries(PL.map(q => [q, POS[q].lon])));

  if (kind === 'time') {
    await p.evaluate(() => {
      UI.mode('g');
      window.TO = [];
      const t = document.querySelector('.toast');
      new MutationObserver(() => {
        if (t.classList.contains('on')) TO.push(t.innerText.replace(/\n/g, ' '));
      }).observe(t, { attributes: true });
    });

    await p.waitForFunction(() => !S.trav, null, { timeout: 20000 });

    /* measure only after the flight from birth to today has ended */
    await w(300);

    /* live: one real second = one second in the sky */
    const a = await p.evaluate(() => [Date.now(), S.t, POS.Moon.lon]);
    await w(3000);
    const c = await p.evaluate(() => [Date.now(), S.t, POS.Moon.lon]);
    say(
      'live: clock',
      ((c[1] - a[1]) / 1000).toFixed(2),
      's in',
      ((c[0] - a[0]) / 1000).toFixed(2),
      's; Moon moved',
      ((c[2] - a[2]) * 3600).toFixed(3),
      'arcsec, expected',
      (((c[1] - a[1]) / 864e5) * 14.06 * 3600).toFixed(3)
    );

    await p.evaluate(() => UI.jump(Date.UTC(2026, 11, 29, 15, 55)));
    await w(3200);
    await p.evaluate(() => UI.rate(3600));
    const t0 = await p.evaluate(() => S.t);
    await w(2500);
    const t1 = await p.evaluate(() => S.t);
    say('hour per second: ran', ((t1 - t0) / 36e5).toFixed(2), 'h in 2.5 s; toast:', await p.evaluate(() => TO.slice(-1)[0]));
    await p.evaluate(() => UI.rate(-86400));
    const t2 = await p.evaluate(() => S.t);
    const m0 = await pos();
    await w(2000);
    const t3 = await p.evaluate(() => S.t), m1 = await pos();
    say('back: ', ((t3 - t2) / 864e5).toFixed(2), 'days in 2 s; Sun', (m1.Sun - m0.Sun).toFixed(2), 'deg');
    await p.evaluate(() => UI.rate(86400 * 30));
    await w(2500);
    say('month per second at', await p.evaluate(() => new Date(S.t).toISOString().slice(0, 10)));
    await p.evaluate(() => UI.now());
    await w(3200);
    say('now again, off by', (await p.evaluate(() => Math.round((Date.now() - S.t)))) + ' ms', await p.evaluate(() => S.live));
  } else if (kind === 'calm') {
    await p.evaluate(() => UI.mode('g'));
    await w(300);
    say('view after 0.3 s: kk', await p.evaluate(() => [S.kk, S.gv, calm()]));
    await p.evaluate(() => UI.view('s'));
    await w(400);
    say('sky after 0.4 s', await p.evaluate(() => [S.kk, S.gv]));
    await p.evaluate(() => {
      UI.view('c');
      UI.pickBody('t', 'Saturn');
      App.goNear(true);
    });

    await w(300);
    say('near', await p.evaluate(() => S.cl));
    const y = await p.evaluate(() => cams.c.yaw);
    await p.evaluate(() => {
      App.goNear(false);
      UI.clear();
    });

    await w(2500);
    const y2 = await p.evaluate(() => {
      const a = cams.c.yaw;
      return a;
    });

    await w(1500);
    say('turns by itself (must be 0):', ((await p.evaluate(() => cams.c.yaw)) - y2).toFixed(4));
  } else if (kind === 'tour') {
    await p.evaluate(() => UI.tour());
    const o = [];

    for (let i = 0; i < 7; i++) {
      await w(1900);
      o.push(await p.evaluate(() => (S.sel ? S.sel.p : '-') + (S.close ? ' near' : ' far') + ' cl' + (S.cl || 0).toFixed(2)));
    }

    say(o.join(' | '));
    await p.evaluate(() => UI.tour());
    await w(300);
    say('tour off', await p.evaluate(() => S.tour));
  } else {
    await w(1500);
    say('opening', await p.evaluate(() => [S.mode, S.view, S.intro]));
    await w(8500);
    say('after', await p.evaluate(() => [S.mode, S.view, S.intro, S.kk]));
  }

  say('errors', errs.slice(0, 4));
  await b.close();
  process.exitCode = errs.length ? 1 : 0;
})().catch(fail);
