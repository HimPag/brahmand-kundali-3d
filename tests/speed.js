/* node speed.js [page.html] [WxH] [sharpness of the screen] : how long the page needs to start, and how evenly it runs in every view */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, size = '1440x900', dpr = '1'] = process.argv, [w, h] = size.split('x').map(Number), b = await browser(), start = [];

  for (let i = 0; i < 3; i++) {
    const p = await tab(b, { w, h });
    await ready(p, 'nointro');
    start.push(await p.evaluate(() => Math.round(window.ready)));
    await p.context().close();
  }

  console.log('ready after', start.join(', '), 'ms');
  const p = await tab(b, { w, h, dpr: +dpr });
  await ready(p, 'nointro');
  const m = () => p.evaluate(() => new Promise(done => {
    const a = [];
    let l = 0;
    const f = t => {
      if (l) a.push(t - l);
      l = t;

      if (a.length < 150)
        requestAnimationFrame(f);
      else {
        a.sort((x, y) => x - y);
        done({ mid: a[75], slow: a[142], q: S.q });
      }
    };

    requestAnimationFrame(f);
  }));

  const say = (n, r) => {
          console.log(n.padEnd(12), 'one picture every', r.mid.toFixed(1), 'ms, the slowest 5 %', r.slow.toFixed(1), 'ms, sharpness', r.q);
          return r.mid;
        },
        all = [];

  await p.waitForTimeout(1500);
  all.push(say('chart', await m()));
  await p.evaluate(() => UI.mode('g'));
  await p.waitForTimeout(1500);
  await p.evaluate(() => UI.view('c'));
  await p.waitForTimeout(4000);
  all.push(say('ring', await m()));
  await p.evaluate(() => UI.pickBody('t', 'Saturn'));
  await p.waitForTimeout(1500);
  all.push(say('drishti', await m()));
  await p.evaluate(() => App.goNear(true));
  await p.waitForTimeout(2300);
  all.push(say('close look', await m()));
  await p.evaluate(() => {
    UI.clear();
    UI.view('s');
  });

  await p.waitForTimeout(4500);
  all.push(say('sky', await m()));
  console.log(
    'memory',
    await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) + ' MB' : 'not told'),
    '| errors',
    p.errs
  );

  await b.close();
  process.exitCode = p.errs.length || all.some(x => x > 60) ? 1 : 0;
})().catch(fail);
