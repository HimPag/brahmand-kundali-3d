/* node fit.js [page.html] "WxH,WxH" [lang] : do the bars and the panel fit in the window, none outside, none on another?
   looked at with the example, and in every mode with a long name of a person and of a place */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, sizes = '1440x900,390x844,844x390', lng = 'hi'] = process.argv;
  let wrong = 0;
  const b = await browser();

  for (const z of sizes.split(',')) {
    const [w, h] = z.split('x').map(Number), p = await tab(b, { w, h });
    await ready(p, 'still&nointro');
    await p.evaluate(l => {
      UI.setLang(l);
      UI.mode('g');
      App.run(5, 1 / 15);
      UI.pickBody('t', 'Saturn');
      App.run(4, 1 / 15);
    }, lng);

    await p.waitForTimeout(200);

    /* a panel is measured where it comes to rest, not while it still moves in */
    await p.evaluate(() => document.getAnimations().forEach(a => {
      try {
        a.finish();
      } catch (e) {}
    }));

    const look = when => p.evaluate(when => {
      const o = [], R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.top h1,#b-me,#b-place,#u-mode,#u-from,.tools,.leg,.dock .row>*,.dock .life,.pan')].filter(e => !e.hidden && e.offsetParent !== null && R(e).width > 1);
      q.forEach((a, i) => {
        const x = R(a);

        if (x.left < -1 || x.right > innerWidth + 1 || x.bottom > innerHeight + 1 || x.top < -1)
          o.push('outside ' + (a.id || a.className) + ' ' + [x.left, x.right, x.top, x.bottom].map(Math.round));

        if (a.scrollWidth > a.clientWidth + 2 && !a.matches('.pan,h1,.pl'))
          o.push('cut ' + (a.id || a.className) + ' ' + a.scrollWidth + '>' + a.clientWidth);

        q.slice(i + 1).forEach(b => {
          const y = R(b);

          if (x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1)
            o.push((a.id || a.className) + ' on ' + (b.id || b.className));
        });
      });

      /* the line below the clock: every piece inside the window and beside the next one; the button is big enough for a finger's tip */
      const c = [...document.querySelectorAll('.ck-b>*')].filter(e => e.offsetParent && e.textContent);
      c.forEach((e, i) => {
        const x = R(e);

        if (x.left < 0 || x.right > innerWidth) o.push('outside ' + e.className + ' ' + e.textContent);

        if (i && R(c[i - 1]).right > x.left + .5) o.push(e.className + ' on ' + c[i - 1].className);

        if (!e.matches('.ck-p,.ck-n') && e.scrollWidth > e.clientWidth + 1) o.push('cut ' + e.textContent);

        if (e.matches('.ck-p') && (x.height < 25 || x.width < 70))
          o.push('small ' + Math.round(x.width) + 'x' + Math.round(x.height));
      });

      if (document.querySelector('.ck-b') && document.querySelector('.ck-b').offsetParent && !c.some(e => e.matches('.ck-p')))
        o.push('no name of a place');

      return o.map(s => when + s);
    }, when);

    let r = await look('');
    await p.evaluate(() => {
      UI.clear();
      People.save({
        id: 'long',
        name: 'Venkatalakshminarayana Subrahmanyam Iyer',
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
    });

    for (const m of 'ngb') {
      await p.evaluate(m => {
        UI.mode(m);
        App.run(3, 1 / 15);
        document.getAnimations().forEach(a => {
          try {
            a.finish();
          } catch (e) {}
        });
      }, m);

      r = r.concat(await look('long names, mode ' + m + ': '));
    }

    wrong += r.length + p.errs.length;
    console.log(z, lng, p.errs.join(' '), r.length ? 'WRONG ' + r.join(' | ') : 'fits');
    await p.close();
  }

  await b.close();
  process.exitCode = wrong ? 1 : 0;
})().catch(fail);
