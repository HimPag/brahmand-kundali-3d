/* node run.js [page.html] time|calm|tour|open|early : the page as it really runs: fast time, backwards, crossing a sign, reduced motion, tour, opening, a window that changes its size while the page is being made */
const { browser, tab, ready, url, fail } = require('./kit');

(async () => {
  const [,,, kind = 'time'] = process.argv;
  const b = await browser();
  const p = await tab(b, { w: 1280, h: 800, calm: kind === 'calm' }), errs = p.errs, bad = [];
  const say = (...a) => console.log(kind, ...a),
        w = ms => p.waitForTimeout(ms),
        must = (ok, what) => {
          if (!ok) bad.push(what);
        },
        within = (x, a, z) => x >= a && x <= z;

  const end = async () => {
    say('wrong', bad.length, bad.join(' | '), 'errors', errs.slice(0, 4));
    await b.close();
    process.exitCode = bad.length || errs.length ? 1 : 0;
  };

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
    const r = await p.evaluate(() => {
      const r = G.r.domElement.getBoundingClientRect(), L = Labels.boxes();

      return {
        rz: RZ,
        w: Math.round(r.width),
        h: Math.round(r.height),
        W: innerWidth,
        H: innerHeight,
        n: L.length,
        out: L.filter(q => q.x1 < 0 || q.x0 > innerWidth || q.y1 < 0 || q.y0 > innerHeight).length
      };
    });

    say(
      'size changes',
      r.rz + ', picture',
      r.w + 'x' + r.h,
      'in a window of',
      r.W + 'x' + r.H + ', names',
      r.n + ', names outside',
      r.out
    );

    must(r.rz > 3, 'the window did not change while the page was made');
    must(r.w === r.W && r.h === r.H, 'the picture does not fill the window');
    must(r.n > 8 && !r.out, 'names missing or outside');
    return end();
  }

  await ready(p, kind === 'open' ? '' : 'nointro');

  /* how fast time ran: 1 = exactly. The page never goes on by more than 1/20 s from one picture to the next, so on a busy computer time runs slower; the same steps are added up here */
  await p.evaluate(() => {
    window.STEPS = 0;
    let l = 0;
    (function f(n) {
      if (l) STEPS += Math.max(1, Math.min(50, n - l));
      l = n;
      requestAnimationFrame(f);
    })(performance.now());
  });

  const pos = () => p.evaluate(() => [S.t, STEPS, POS.Sun.lon]), pace = (a, z, rate) => (z[0] - a[0]) / ((z[1] - a[1]) * rate), steady = x => within(x, .97, 1.03);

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

    /* live: one real second = one second in the sky; the Moon runs 11.8 to 15.4 degrees a day */
    const now = () => p.evaluate(() => [Date.now(), S.t, POS.Moon.lon]), a = await now();
    await w(3000);
    const c = await now(), ran = (c[1] - a[1]) / 1000, real = (c[0] - a[0]) / 1000, moon = (c[2] - a[2] + 360) % 360 * 3600, speed = moon / 3600 / (ran / 86400);
    say(
      'live: clock',
      ran.toFixed(2),
      's in',
      real.toFixed(2),
      's; Moon moved',
      moon.toFixed(3),
      'arcsec, that is',
      speed.toFixed(1),
      'degrees a day'
    );

    must(Math.abs(ran - real) < .25, 'the live clock does not keep time');
    must(within(speed, 11.5, 15.7), 'the Moon does not run at her speed');
    await p.evaluate(() => UI.jump(Date.UTC(2026, 11, 29, 15, 55)));
    await w(3200);
    await p.evaluate(() => {
      TO.length = 0;
      UI.rate(3600);
    });

    const h0 = await pos();
    await w(2500);
    const h1 = await pos(), [toast, moonName] = await p.evaluate(() => [TO.slice(-1)[0] || '', pName('Moon')]);
    say(
      'hour per second: ran',
      ((h1[0] - h0[0]) / 36e5).toFixed(2),
      'h in',
      ((h1[1] - h0[1]) / 1000).toFixed(2),
      's; toast:',
      toast
    );

    must(steady(pace(h0, h1, 3600)), 'an hour a second runs at another speed');
    must(toast.includes(moonName), 'nothing said when the Moon entered a sign');
    await p.evaluate(() => UI.rate(-86400));
    const m0 = await pos();
    await w(2000);
    const m1 = await pos(), d = (m1[0] - m0[0]) / 864e5, sun = (m1[2] - m0[2] + 540) % 360 - 180;
    say('back:', d.toFixed(2), 'days in', ((m1[1] - m0[1]) / 1000).toFixed(2), 's; Sun', sun.toFixed(2), 'deg');
    must(steady(pace(m0, m1, -86400)), 'backwards runs at another speed');
    must(within(sun / d, .95, 1.03), 'the Sun does not go back with the days');
    await p.evaluate(() => UI.rate(86400 * 30));
    const t1 = await pos();
    await w(2500);
    const t2 = await pos();
    say(
      'month per second:',
      ((t2[0] - t1[0]) / 864e5).toFixed(1),
      'days in',
      ((t2[1] - t1[1]) / 1000).toFixed(2),
      's, now at',
      new Date(t2[0]).toISOString().slice(0, 10)
    );

    must(steady(pace(t1, t2, 86400 * 30)), 'a month a second runs at another speed');
    await p.evaluate(() => UI.now());
    await w(3200);
    const [off, live] = await p.evaluate(() => [Math.round(Date.now() - S.t), S.live]);
    say('now again, off by', off, 'ms', live);
    must(live && Math.abs(off) < 400, 'Now does not lead back to now');
  } else if (kind === 'calm') {
    await p.evaluate(() => UI.mode('g'));
    await w(300);
    const v = await p.evaluate(() => [S.kk, S.gv, calm()]);
    say('view after 0.3 s: kk', v);
    must(v[0] === 1 && v[1] === 0 && v[2], 'the chart is not there at once');
    await p.evaluate(() => UI.view('s'));
    await w(400);
    const s = await p.evaluate(() => [S.kk, S.gv]);
    say('sky after 0.4 s', s);
    must(s[0] === 0 && s[1] === 1, 'the sky is not there at once');
    await p.evaluate(() => {
      UI.view('c');
      UI.pickBody('t', 'Saturn');
      App.goNear(true);
    });

    await w(300);
    const cl = await p.evaluate(() => S.cl);
    say('near', cl);
    must(cl > .99, 'the close look is not there at once');
    await p.evaluate(() => {
      App.goNear(false);
      UI.clear();
    });

    await w(2500);
    const yaw = () => p.evaluate(() => cams.c.yaw), y = await yaw();
    await w(1500);
    const turned = (await yaw()) - y;
    say('turns by itself (must be 0):', turned.toFixed(4));
    must(Math.abs(turned) < 1e-4, 'the picture turns by itself');
  } else if (kind === 'tour') {
    /* the button starts the tour and stops it; one graha after the other, near and far */
    const press = () => p.click('#b-tour');
    await press();
    const o = [];

    for (let i = 0; i < 7; i++) {
      await w(1900);
      o.push(await p.evaluate(() => (S.sel ? S.sel.p : '-') + (S.close ? ' near' : ' far') + ' cl' + (S.cl || 0).toFixed(2)));
    }

    say(o.join(' | '));
    const at = (x, from) => o.findIndex((q, i) => i >= from && q.startsWith(x)), i = at('Sun near', 0), j = at('Sun far', i + 1), k = at('Moon near', j + 1);
    must(i === 0 && j > i && k > j, 'the tour does not go from the Sun to the Moon');
    await press();
    await w(300);
    const off = await p.evaluate(() => S.tour);
    await w(1600);
    say('tour off', off);
    must(off === null && (await p.evaluate(() => S.tour)) === null, 'the tour does not stop');
  } else {
    await w(1500);
    const a = await p.evaluate(() => [S.mode, S.view, S.intro]);
    say('opening', a);
    must(a[1] === 'c' && a[2], 'the page does not open with the flight');
    await w(8500);
    const z = await p.evaluate(() => [S.mode, S.view, S.intro, S.kk]);
    say('after', z);
    must(z[0] === 'n' && z[1] === 'k' && !z[2] && z[3] === 1, 'the flight does not end in the birth chart');
  }

  await end();
})().catch(fail);
