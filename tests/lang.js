/* node lang.js [page.html] gu|en|hi : every panel is opened in one language; no letter of another script may stand in it, no word may be broken or cut */
const { browser, tab, ready, fail } = require('./kit');

const lang = process.argv[3] || 'gu';

(async () => {
  const b = await browser(), p = await tab(b, { w: 1280, h: 860, lang });
  await ready(p, 'still&nointro');
  const r = await p.evaluate(lang => {
    const out = new Map(),
          TX = /undefined|NaN|\[object|null|Infinity/,
          BAD = {
            gu: /[\u0900-\u0963\u0970-\u097f]/,
            hi: /[\u0a80-\u0aff]/,
            en: /[\u0900-\u097f\u0a80-\u0aff]/
          }[lang];

    let n = 0, words = 0;
    S.q = 0;
    glSize(G.w, G.h, 0);

    /* the names of the three languages stand in their own letters */
    const own = e => e.closest('#s-lang,[data-lang],.lgs');
    const look = w => {
      n++;
      const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

      while (t.nextNode()) {
        const e = t.currentNode.parentElement, s = t.currentNode.textContent;

        if (!s.trim() || !e || /SCRIPT|STYLE/.test(e.tagName) || e.closest('#load')) continue;
        words++;

        if (!own(e) && BAD.test(s) || TX.test(s)) out.set(s.trim().slice(0, 110), w);
      }

      document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e => {
        for (const a of ['aria-label', 'title', 'placeholder']) {
          const s = e.getAttribute(a);

          if (s && !own(e) && (BAD.test(s) || TX.test(s))) out.set('@' + a + ' ' + s.slice(0, 90), w);
        }
      });

      if (BAD.test(document.title)) out.set('title ' + document.title, w);
      document.querySelectorAll('#ui button,#ui h2,#ui h3,#ui dd,#ui dt,#ui .cp').forEach(e => {
        if (e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')
          out.set('cut: ' + e.innerText.slice(0, 60), w);
      });
    };

    for (const m of 'ngb') {
      UI.mode(m);
      UI.view('k');
      App.run(4, 1 / 15);
      look(m);

      for (const q of PL) for (const l of m === 'b' ? ['t', 'n'] : ['t']) {
        UI.pickBody(l, q);
        App.run(.4, 1 / 10);
        document.querySelectorAll('#p-info details').forEach(d => {
          d.open = true;
        });

        look(m + ' ' + l + ' ' + q);
      }

      for (let h = 1; h <= 12; h++) {
        UI.pickHouse(h);
        App.run(.3, 1 / 10);
        document.querySelectorAll('#p-info details').forEach(d => {
          d.open = true;
        });

        look(m + ' house ' + h);
      }

      UI.from('m');
      App.run(3, 1 / 15);
      look(m + ' by Moon');

      for (const [l, q] of [['t', 'Moon'], ['t', 'Rahu']]) {
        UI.pickBody(l, q);
        App.run(.4, 1 / 10);
        look(m + ' by Moon ' + q);
      }

      for (const h of [1, 6]) {
        UI.pickHouse(h);
        App.run(.3, 1 / 10);
        look(m + ' by Moon, house ' + h);
      }

      UI.from('l');
      UI.view('c');
      App.run(3, 1 / 15);
      look(m + ' ring');

      for (let i = 1; i <= 27; i++) {
        UI.pickNak(i);
        App.run(.3, 1 / 10);
        document.querySelectorAll('#p-info details').forEach(d => {
          d.open = true;
        });

        look(m + ' nakshatra ' + i);
      }

      UI.clear();
      UI.view('s');
      App.run(5, 1 / 15);
      look(m + ' sky');
    }

    for (const k of ['me', 'place', 'list', 'nat', 'set']) {
      UI.left(k);
      look('left ' + k);

      if (k === 'nat') document.querySelectorAll('[data-f]').forEach(x => {
        x.click();
        look('nature ' + x.dataset.f);
      });
    }

    UI.left(null);
    People.save({
      id: 't',
      name: { hi: 'आशा', gu: 'આશા', en: 'Asha' }[lang],
      d: [1990, 8, 14, 6, 30],
      t: Date.UTC(1990, 7, 14, 1, 0),
      at: Places.city('Jaisalmer')
    }, true);

    UI.openOne('t');

    for (const m of 'ngbn') {
      UI.mode(m);
      App.run(.3, 1 / 10);
      look('a person, ' + m);
      UI.left('place');
      look('place of a person, ' + m);
      UI.left(null);
    }

    UI.toPlace(Places.city('Dwarka'));
    App.run(.3, 1 / 10);
    look('other place');
    UI.left('place');
    look('place, other than of birth');
    UI.left(null);
    UI.openOne('ex');
    UI.cta(true);
    look('first card');
    UI.cta(false);
    UI.tour();
    App.run(2, 1 / 15);
    look('tour');
    UI.tour();

    for (let i = 0; i < 60; i++) {
      UI.mode('g');
      UI.jump(Date.UTC(1900, 0, 1) + i * 1.21e11);
      App.run(.3, 1 / 10);
      UI.pickBody('t', PL[i % 9]);
      App.run(.3, 1 / 10);
      look('moment ' + i);
    }

    return { out: [...out], n, words };
  }, lang);

  console.log(`lang ${lang}: looked ${r.n} times, ${r.words} pieces of text, wrong ${r.out.length}`, p.errs);
  r.out.slice(0, 40).forEach(([s, w]) => console.log('   ' + w + ': ' + s));
  await b.close();
  process.exitCode = r.out.length || p.errs.length ? 1 : 0;
})().catch(fail);
