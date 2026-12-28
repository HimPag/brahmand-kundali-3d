/* node houses.js [page.html] rest|sel "WxH,…" : in the chart no house may be without a name, at least the number of its sign must stand there
   rest : nothing is chosen, over a whole day (every rising sign), three languages
   sel  : each graha is chosen in turn; a few numbers may then lie under what is written about its drishti, not more */
const { browser, tab, ready, fail } = require('./kit');

(async () => {
  const [,,, part = 'rest', sizes = '1440x900,390x844'] = process.argv, b = await browser();
  let wrong = 0;

  for (const z of sizes.split(',')) {
    const [w, h] = z.split('x').map(Number), p = await tab(b, { w, h });
    await ready(p, 'still&nointro');
    const r = await p.evaluate(part => {
      const o = {}, v = {};
      let n = 0, miss = 0;
      const look = k => {
        const have = new Set(Labels.boxes().map(x => x.id));

        for (let s = 1; s <= 12; s++) {
          n++;

          if (have.has('s' + s)) {
            const e = Labels.I.get('s' + s).el, t = e.querySelector('small') ? 'house' : e.querySelector('b') ? 'name' : 'number';
            v[t] = (v[t] || 0) + 1;
          } else {
            miss++;
            const q = k + ' house ' + ((s - LAG + 12) % 12 + 1);
            o[q] = (o[q] || 0) + 1;
          }
        }
      };

      for (const l of ['hi', 'en', 'gu']) {
        UI.setLang(l);
        UI.mode('n');
        UI.view('k');
        App.run(4, 1 / 15);

        if (part === 'sel') {
          PL.forEach(g => {
            UI.pickBody('n', g);
            App.run(3, 1 / 15);
            look(l + ' ' + g);
          });

          UI.clear();
        } else {
          for (let i = 0; i < 3; i++) {
            S.T += 5;
            App.run(.4, 1 / 12);
            look(l + ' birth');
          }

          UI.mode('g');
          App.run(4, 1 / 15);

          for (let i = 0; i < 12; i++) {
            UI.jump(S.t + 72e5);

            for (let k = 0; k < 8 && (k < 1 || Wheel.turning); k++) App.run(2.4, 1 / 12);
            look(l + ' now');
          }

          UI.mode('n');
        }
      }

      return { n, miss, o, v };
    }, part);

    const bad = part === 'sel' ? r.miss > r.n * .06 : r.miss > 0;

    if (bad) wrong++;
    console.log(
      'houses',
      part,
      z.padEnd(9),
      `${r.n - r.miss} of ${r.n} have a name`,
      JSON.stringify(r.v),
      bad ? 'WRONG ' + JSON.stringify(r.o).slice(0, 500) : '',
      p.errs.join(' ')
    );

    wrong += p.errs.length;
    await p.close();
  }

  await b.close();
  process.exitCode = wrong ? 1 : 0;
})().catch(fail);
