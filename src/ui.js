/* ═══════════════════════════════════════════════════════════════
   Buttons, panels, clock. Everything that covers the sky is closed
   at the start and opens only when it is asked for.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const UI = (() => {
  const root = document.getElementById('ui'), E = {};
  let dirty = 0, openL = null;
  const q = (en, hi, gu) => T(L3(en, hi, gu)), src = s => `<span class="src">${esc(s)}</span>`, ic = n => icon(n);

  /* the first house: the lagna, or the sign of the birth Moon */
  const FROM = [['l', L3('Lagna', 'लग्न से', 'લગ્નથી'), L3(
    'The sign of the lagna is the first house; in “Transit, live” the sign that rises now',
    'लग्न की राशि पहला भाव; “गोचर लाइव” में वह राशि जो अभी उग रही है',
    'લગ્નની રાશિ પહેલો ભાવ; “ગોચર લાઇવ”માં હમણાં ઊગતી રાશિ'
  )], ['m', L3('Moon', 'चन्द्र से', 'ચંદ્રથી'), L3(
    'The sign of the birth Moon is the first house, in all three',
    'जन्म के चन्द्र की राशि पहला भाव, तीनों में',
    'જન્મના ચંદ્રની રાશિ પહેલો ભાવ, ત્રણેયમાં'
  )]];

  const MODES = [['n', 'Birth chart', 'जन्म', 'જન્મ'], ['g', 'Transit, live', 'गोचर लाइव', 'ગોચર લાઇવ'], ['b', 'Both', 'दोनों', 'બંને']],
        VIEWS = [
          ['k', 'kundali', 'Chart', 'कुंडली', 'કુંડળી'],
          ['c', 'ring', 'Zodiac ring', 'राशि-चक्र', 'રાશિ-ચક્ર'],
          ['s', 'sky', 'Sky', 'आसमान', 'આકાશ']
        ];

  const RATES = [
          [1, 'real time', 'असली समय', 'સાચો સમય'],
          [3600, '1 hour a second', 'सेकंड में 1 घंटा', 'સેકન્ડમાં 1 કલાક'],
          [86400, '1 day a second', 'सेकंड में 1 दिन', 'સેકન્ડમાં 1 દિવસ'],
          [2592000, '1 month a second', 'सेकंड में 1 महीना', 'સેકન્ડમાં 1 મહિનો']
        ],
        RS = [['real', 'असली', 'સાચો'], ['hour', 'घंटा', 'કલાક'], ['day', 'दिन', 'દિવસ'], ['month', 'महीना', 'મહિનો']];

  const seg = (name, a, cur, ex) => `<div class="seg ${ex || ''}" role="radiogroup" aria-label="${esc(name)}">${a.map(
  x => `<button type="button" role="radio" aria-checked="${x[0] === cur}" data-v="${x[0]}">${x.ic ? ic(x.ic) : ''}<span>${esc(x.t)}</span></button>`
).join('')}</div>`;

  /* ── frame ── */
  function shell() {
    document.documentElement.lang = lang;
    document.getElementById('cv').setAttribute('aria-label', q('The kundali as a cosmos in space', 'अंतरिक्ष में बनी कुंडली', 'અવકાશમાં બનેલી કુંડળી'));
    document.title = q('Brahmanda Kundali 3D', 'ब्रह्माण्ड कुंडली 3D', 'બ્રહ્માંડ કુંડળી 3D');
    root.innerHTML = `<header class="top"><div class="tl"><h1>${q('Brahmanda Kundali 3D', 'ब्रह्माण्ड कुंडली 3D', 'બ્રહ્માંડ કુંડળી 3D')}<small id="who"></small></h1><div class="pills"><button type="button" class="pl" id="b-me" aria-expanded="false">${ic('user')}<span></span>${ic('down')}</button><button type="button" class="pl" id="b-place" aria-expanded="false">${ic('pin')}<span></span>${ic('search')}</button></div></div>
      <div id="u-mid"><div id="u-mode">${seg(q('What to show', 'क्या दिखाएँ', 'શું બતાવવું'), MODES.map(m => Object.assign([m[0]], {
  t: q(m[1], m[2], m[3])
})), S.mode, 'big')}</div><div id="u-from"><div class="seg sm" role="radiogroup" aria-label="${q('Count the houses from', 'भाव कहाँ से गिनें', 'ભાવ ક્યાંથી ગણવા')}">${FROM.map(
  x => `<button type="button" role="radio" aria-checked="${x[0] === S.from}" data-v="${x[0]}" title="${esc(T(x[2]))}"><span>${esc(T(x[1]))}</span></button>`
).join('')}</div></div></div>
      <div class="tr"><nav class="tools"><button type="button" class="tb" id="b-list" aria-expanded="false">${ic('list')}<span>${q('Planets', 'ग्रह सूची', 'ગ્રહ યાદી')}</span></button><button type="button" class="tb" id="b-nat" aria-expanded="false">${ic('spark')}<span>${q('Natures', 'स्वभाव', 'સ્વભાવ')}</span></button><button type="button" class="tb" id="b-tour" aria-pressed="false">${ic('tour')}<span>${q('Tour', 'सैर', 'સફર')}</span></button><button type="button" class="tb" id="b-set" aria-expanded="false" aria-label="${q('Settings and help', 'सेटिंग और मदद', 'સેટિંગ અને મદદ')}">${ic('gear')}</button></nav><p class="leg"><i class="ok">${q('benefic', 'शुभ', 'શુભ')}</i><i class="warn">${q('mixed', 'मिश्र', 'મિશ્ર')}</i><i class="risk">${q('malefic', 'पाप', 'પાપ')}</i><i>${q('empty', 'ख़ाली', 'ખાલી')}</i></p></div></header>
      <aside class="pan left" id="p-left" hidden></aside><aside class="pan right" id="p-info" hidden aria-live="polite"></aside>
      <div id="cta" class="cta" hidden></div><div id="cap" class="cap" hidden></div><div id="toast" class="toast" role="status"></div>
      <footer class="dock"><div class="row"><div id="u-view">${seg(q('How to look', 'कहाँ से देखें', 'ક્યાંથી જોવું'), VIEWS.map(v => Object.assign([v[0]], {
  t: q(v[2], v[3], v[4]),
  ic: v[1]
})), S.view)}</div>
        <div class="clock" id="clock"></div>
        <div class="speed" id="speed"><button type="button" class="ib" id="b-play"></button><button type="button" class="ib" id="b-rev" aria-pressed="false" aria-label="${q('Run time backwards', 'समय उल्टा चलाएँ', 'સમય ઊલટો ચલાવો')}" title="${q('Backwards', 'उल्टा', 'ઊલટો')}">${ic('back')}</button><div class="seg sm" id="u-rate" role="radiogroup" aria-label="${q('Speed of time', 'समय की गति', 'સમયની ગતિ')}">${RATES.map(
  (r, i) => `<button type="button" role="radio" data-v="${r[0]}" aria-checked="${r[0] === Math.abs(S.rate)}" title="${esc(q(r[1], r[2], r[3]))}"><span>${esc(q(RS[i][0], RS[i][1], RS[i][2]))}</span></button>`
).join('')}</div><button type="button" class="now" id="b-now">${q('Now', 'अभी', 'હમણાં')}</button></div></div>
        <div class="life" id="life"><div class="life-b" id="life-b" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"></div><div class="life-t" id="life-t"></div></div></footer>`;

    [
      'who',
      'b-me',
      'b-place',
      'cta',
      'p-left',
      'p-info',
      'clock',
      'speed',
      'life',
      'life-b',
      'life-t',
      'cap',
      'toast',
      'b-play',
      'b-rev',
      'b-now',
      'b-list',
      'b-nat',
      'b-tour',
      'b-set',
      'u-mode',
      'u-from',
      'u-view',
      'u-rate'
    ].forEach(i => E[i] = document.getElementById(i));

    E['u-mode'].onclick = e => {
      const b = e.target.closest('button');

      if (b) mode(b.dataset.v);
    };

    E['u-from'].onclick = e => {
      const b = e.target.closest('button');

      if (b) from(b.dataset.v);
    };

    E['u-view'].onclick = e => {
      const b = e.target.closest('button');

      if (b) view(b.dataset.v);
    };

    E['u-rate'].onclick = e => {
      const b = e.target.closest('button');

      if (b) rate(+b.dataset.v * (S.rate < 0 && +b.dataset.v > 1 ? -1 : 1));
    };

    E['b-play'].onclick = () => {
      stopTour();

      if (S.live) {
        S.live = false;
        S.clock = Date.now();
        S.play = false;
      } else {
        if (S.play) App.settle();
        S.play = !S.play;
      }

      speed();
    };

    E['b-rev'].onclick = () => {
      rate(-S.rate);
    };

    E['b-now'].onclick = now;
    E['b-list'].onclick = () => left('list');
    E['b-nat'].onclick = () => left('nat');
    E['b-set'].onclick = () => left('set');
    E['b-tour'].onclick = () => S.tour ? stopTour() : tour();
    E['b-me'].onclick = () => left('me');
    E['b-place'].onclick = () => left('place');
    names();
    life();
    speed();
    clock(true);

    if (ctaOn) cta(true);
  }

  /* whose chart, and from where the live sky is seen */
  function names() {
    const n = People.name(C.x), m = S.mode, birth = m === 'n', p = T(placeNow().n), b = E['b-me'], a = E['b-place'], own = !birth && !C.x.ex && People.atHome(C.x, PLACE.w);
    qs('span', b).textContent = C.x.ex ? q('Make your kundali', 'अपनी कुंडली बनाएँ', 'તમારી કુંડળી બનાવો') : n;
    b.classList.toggle('call', !!C.x.ex);
    b.setAttribute('aria-label', C.x.ex ? q(
      'An example is open. Make your own kundali',
      'अभी उदाहरण खुला है। अपनी कुंडली बनाएँ',
      'હમણાં ઉદાહરણ ખુલ્લું છે. તમારી કુંડળી બનાવો'
    ) : q(
      `Chart of ${n}. Open another or make a new one`,
      `${n} की कुंडली। दूसरी खोलें या नई बनाएँ`,
      `${n}ની કુંડળી. બીજી ખોલો અથવા નવી બનાવો`
    ));

    b.title = b.getAttribute('aria-label');
    qs('span', a).innerHTML = `<i>${birth ? q('Birth', 'जन्म', 'જન્મ') : q('Transit', 'गोचर', 'ગોચર')}</i> ${esc(p)}`;
    a.classList.toggle('live-p', !birth);
    a.setAttribute('aria-label', birth ? q(
      `Birth chart from ${p}. Choose the place for the live transit`,
      `जन्म कुंडली: ${p}। गोचर लाइव की जगह चुनें`,
      `જન્મ કુંડળી: ${p}. ગોચર લાઇવની જગ્યા પસંદ કરો`
    ) : own ? q(
      `Live transit from ${p}, the place of birth. Look for another place`,
      `गोचर लाइव: ${p}, यानी जन्म स्थान। दूसरी जगह खोजें`,
      `ગોચર લાઇવ: ${p}, એટલે કે જન્મસ્થળ. બીજી જગ્યા શોધો`
    ) : q(
      `Live transit from ${p}. Look for another place`,
      `गोचर लाइव: ${p}। दूसरी जगह खोजें`,
      `ગોચર લાઇવ: ${p}. બીજી જગ્યા શોધો`
    ));

    a.title = a.getAttribute('aria-label');
    E.who.textContent = birth ? `${n} · ${p}` : `${m === 'b' ? n + ' + ' : ''}${q('transit', 'गोचर', 'ગોચર')} · ${p}`;
  }

  const mark = (el, v) => qsa('button[data-v]', el).forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(v))));

  /* a phone held upright: the panel comes from below; held sideways it stands at the side, as on a big screen */
  /* the very rule of style.css */
  const PH = matchMedia('(max-width:760px) and (max-aspect-ratio:5/4)'), phone = () => PH.matches;
  const asks = k => k === 'me' || k === 'place';

  function measure() {
    const t = qs('.top', root), d = qs('.dock', root);

    if (!t) return;
    const nar = phone(), R = E['p-info'], Lf = E['p-left'], ro = !R.hidden, lo = !Lf.hidden && !(nar && asks(openL)), sheet = nar && (ro || lo);
    root.classList.toggle('sheet', sheet);
    const foot = e => {
            let y = e.offsetHeight;

            for (let n = e; n && n !== root; n = n.offsetParent) y += n.offsetTop;

            return y;
          },
          fr = E['u-from'],
          low = Math.max(foot(E['u-mode']), fr.offsetLeft < 40 && !nar ? 0 : foot(fr))/* at the side it takes no height from the chart */;

    root.classList.toggle('pans', lo || ro);
    document.documentElement.style.setProperty('--top', Math.max(t.offsetHeight, low + 8) + 'px');

    /* how high the controls reach */
    if (!sheet)
      document.documentElement.style.setProperty('--dock', d.offsetHeight - Math.min(qs('.row', d).offsetTop, E.clock.offsetTop) + 'px');

    tight();
    const cd = E.cta, cw = nar || cd.hidden ? 0 : cd.offsetWidth + 16;
    S.dom = {
      t: nar ? t.offsetHeight + 4 : low + 10,
      b: sheet ? (ro ? R : Lf).offsetHeight + 14 : d.offsetHeight + 4 + (nar && !cd.hidden ? cd.offsetHeight - 6 : 0),
      l: !nar && lo ? Lf.offsetWidth + 16 : (innerWidth - innerHeight + 170) / 2 < cw ? cw : 0/* the first card would stand on the chart: it moves over */,
      r: !nar && ro ? R.offsetWidth + 16 : 0
    };

    S.walls = null;
    const rs = document.documentElement.style;
    rs.setProperty('--cl', S.dom.l + 'px');
    rs.setProperty('--cr', S.dom.r + 'px');
    measure.tags();
  }

  measure.tags = () => qsa('.md b', root).forEach(b => {
    b.style.visibility = b.offsetWidth > b.parentNode.clientWidth - 3 ? 'hidden' : '';
  });

  /* the resting place, also while it still moves in */
  const walls = () => {
    if (S.walls) return S.walls;
    const o = [];
    [
      '.top h1',
      '#b-me',
      '#b-place',
      '#u-mode',
      '#u-from',
      '.tools',
      '.leg',
      '.dock',
      '#p-info',
      '#p-left',
      '#cta',
      '#cap[data-on]',
      '.toast.on'
    ].forEach(k => {
      const e = qs(k, root);

      if (!e || e.hidden) return;
      let x = k === '.toast.on' ? -e.offsetWidth / 2 : 0, y = 0;

      for (let n = e; n && n !== root; n = n.offsetParent) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }

      if (e.offsetWidth && e.offsetHeight) o.push({ x0: x, x1: x + e.offsetWidth, y0: y, y1: y + e.offsetHeight });
    });

    return S.walls = o;
  };

  /* ── choices ── */
  /* the houses counted from the lagna or from the birth Moon: the wheel turns, grahas and signs stay what they are */
  function from(v) {
    stopTour();

    if (v === S.from) return;
    S.from = v;
    mark(E['u-from'], v);
    rise();
    think(true);
    panel();
    frameSel();

    if (openL === 'list') left('list', true);
    const s = esc(sName(LAG));
    toast(v === 'm' ? `${ic('moon')} ${q(
  `From the Moon: ${s}, the sign of the birth Moon, is the first house`,
  `चन्द्र से: जन्म के चन्द्र की राशि ${s} अब पहला भाव है`,
  `ચંદ્રથી: જન્મના ચંદ્રની રાશિ ${s} હવે પહેલો ભાવ છે`
)}` : `${ic('user')} ${S.mode === 'g' ? q(
  `From the lagna: ${s}, rising now, is the first house`,
  `लग्न से: अभी उगती राशि ${s} पहला भाव है`,
  `લગ્નથી: હમણાં ઊગતી રાશિ ${s} પહેલો ભાવ છે`
) : q(
  `From the lagna: ${s}, the birth lagna, is the first house`,
  `लग्न से: जन्म लग्न ${s} अब पहला भाव है`,
  `લગ્નથી: જન્મ લગ્ન ${s} હવે પહેલો ભાવ છે`
)}`);
  }

  /* one line in a panel, when the houses are counted from the Moon; h: also where the sign stands from the lagna */
  const byMoon = s => S.from !== 'm' ? '' : `<p class="fine bm">${ic('moon')} ${q(
  `Houses counted from the birth Moon: ${esc(sName(LAG))} is the first.`,
  `भाव जन्म के चन्द्र से गिने हैं: ${esc(sName(LAG))} पहला भाव है।`,
  `ભાવ જન્મના ચંદ્રથી ગણ્યા છે: ${esc(sName(LAG))} પહેલો ભાવ છે.`
)}${s ? ` ${q(
  `From the birth lagna this sign is house ${hFrom(C.lagna.sign, s)}.`,
  `जन्म लग्न से गिनें तो यही राशि भाव ${hFrom(C.lagna.sign, s)} है।`,
  `જન્મ લગ્નથી ગણીએ તો આ જ રાશિ ભાવ ${hFrom(C.lagna.sign, s)} છે.`
)}` : ''} ${src(S.mode === 'n' ? T(BK.bphs) + ' 74.5–9' : T(BK.ph) + ' 26.1')}</p>`;

  function mode(m) {
    stopTour();

    if (m === S.mode) return;
    const from = S.mode;
    travel(() => {
      S.mode = m;

      if (m !== 'n' && from === 'n') {
        S.live = true;
        S.rate = 1;
        S.play = true;
      }
    });

    names();

    if (S.sel) {
      if (m === 'n') S.sel = { layer: 'natal', p: S.sel.p };
      else if (from === 'n') S.sel = { layer: 'tr', p: S.sel.p };
      else if (m === 'g') S.sel = { layer: 'tr', p: S.sel.p };
    }

    mark(E['u-mode'], m);
    speed();
    clock(true);
    life();
    panel();
    frameSel();
    seek();

    if (openL === 'list') left('list', true);

    if (from === 'n') fromHere();
  }

  function view(v, quiet) {
    if (!quiet) stopTour();

    if (v === S.view) return;

    if (S.close) look(false);

    if (v === 'k' && S.nak) {
      S.nak = 0;
      panel(true);
    }

    S.view = v;
    mark(E['u-view'], v);

    if (v === 's' && !S.sel && !S.house && !S.nak) lookUp();
    frameSel();

    if (openL === 'list') left('list', true);
    hint();
  }

  /* where to look first: to the Sun by day, else to the highest graha, else south */
  function lookUp() {
    const M = App.frameOf(S.t, placeNow(), new THREE.Matrix4());
    let best = null;
    PL.forEach(p => {
      const h = POS[p].dir.clone().applyMatrix4(M), a = Math.asin(h.y) / DEG, w = a > 2 ? (p === 'Sun' ? 200 : a) : -99;

      if (w > 0 && (!best || w > best.w)) best = { w, az: Math.atan2(h.x, -h.z) / DEG, a };
    });

    aim.s.az = best ? best.az : 170;
    aim.s.alt = best ? clamp(best.a * .55 + 8, 12, 46) : 20;
    cams.s.az = aim.s.az;
    cams.s.alt = aim.s.alt;
  }

  const seek = () => {
    if (S.view === 's') {
      if (S.sel || S.house || S.nak)
        frameSel();
      else {
        const h = PL.map(p => altaz(AST.pos(p, shownT()), shownT(), placeNow())), s = h[0].alt > 2 ? h[0] : h.reduce((a, b) => b.alt > a.alt ? b : a);
        aim.s.az = s.az;
        aim.s.alt = clamp(s.alt * .55 + 8, 12, 46);
        cams.s.az = near(s.az * DEG, cams.s.az * DEG) / DEG;
      }
    }
  };

  function pickBody(k, p) {
    stopTour(true);
    const layer = k === 'n' || S.mode === 'n' ? 'natal' : 'tr';

    if (S.sel && S.sel.p === p && S.sel.layer === layer) return clear();
    S.close = false;
    S.sel = { layer, p };
    S.house = S.nak = 0;
    noF();
    S.hotBelt = null;
    panel(true);
    frameSel();
    hint(true);
  }

  function pickHouse(h) {
    stopTour(true);

    if (S.house === h) return clear();
    S.close = false;
    S.house = h;
    S.sel = null;
    S.nak = 0;
    noF();
    S.hotBelt = null;
    panel(true);
    frameSel();
    hint(true);
  }

  /* a nakshatra lives on the band above the ring; the chart has no such band, so from there we go to the ring */
  function pickNak(n) {
    stopTour(true);

    if (S.nak === n) return clear();

    if (S.view === 'k') view('c', true);
    S.close = false;
    S.nak = n;
    S.sel = null;
    S.house = 0;
    noF();
    S.hotBelt = null;
    panel(true);
    frameSel();
    hint(true);
  }

  const noF = () => {
    S.filter = S.nf = null;
    qsa('[data-f][aria-pressed=true]', root).forEach(b => b.setAttribute('aria-pressed', 'false'));
  };

  function look(on) {
    App.goNear(on);
    const b = qs('[data-a=near]', E['p-info']);

    if (b) {
      b.innerHTML = nearT();
      sig = sigOf();
    }
  }

  const nearT = () => S.close ? `${ic('orbit')}<span>${q('Back to the whole', 'पूरा दृश्य', 'આખું દૃશ્ય')}</span>` : `${ic('search')}<span>${S.nak ? q('See the symbol from near', 'चिन्ह पास से देखें', 'ચિહ્ન પાસેથી જુઓ') : S.house ? q('See the sign from near', 'राशि की मूर्ति पास से देखें', 'રાશિની મૂર્તિ પાસેથી જુઓ') : q('Look from near', 'पास से देखें', 'પાસેથી જુઓ')}</span>`;

  function clear() {
    S.close = false;
    S.sel = null;
    S.house = S.nak = 0;
    S.hotBelt = null;
    panel(true);
    frameSel();
  }

  function rate(r) {
    stopTour();

    if (S.mode === 'n') mode('b');

    if (Math.abs(r) < 86400) App.settle();

    if (r === 1 || r === -1) {
      if (S.live) return speed();
      S.rate = 1;
    } else {
      if (S.live) {
        S.live = false;
        S.clock = Date.now();
      }

      S.rate = r;
    }

    S.play = true;
    speed();
  }

  function now() {
    stopTour();

    if (S.mode === 'n') return mode('g');
    travel(() => {
      S.live = true;
      S.rate = 1;
      S.play = true;
    });

    speed();
    clock(true);
    panel(true);
    seek();
  }

  function jump(t) {
    stopTour();

    if (S.mode === 'n') {
      S.mode = 'b';
      mark(E['u-mode'], 'b');
      names();
    }

    travel(() => {
      S.live = false;
      S.clock = clamp(t, T_MIN, T_MAX);
      S.rate = 1;
      S.play = true;
    });

    if (S.sel) S.sel = { layer: 'tr', p: S.sel.p };
    speed();
    clock(true);
    panel(true);
    seek();
  }

  /* another chart that is already there */
  function openOne(id) {
    stopTour();
    const x = People.open(id);

    if (x === C.x) return;

    if (S.sel && S.sel.layer === 'natal' && S.mode === 'g') clear();
    App.openChart(x, S.mode === 'g' ? 'n' : S.mode);
    mark(E['u-mode'], S.mode);
    names();
    speed();
    clock(true);
    life();
    panel(true);
    frameSel();
    seek();
  }

  /* the live sky of a chart begins at its place of birth; twice it is said where another place is chosen */
  let told = 0;
  const tagHome = p => !C.x.ex && People.atHome(C.x, p) ? ` (${q('place of birth', 'जन्म स्थान', 'જન્મસ્થળ')})` : '';

  function fromHere() {
    if (C.x.ex || S.intro || told > 1) return;
    told++;
    const p = PLACE.w, b = qs('.ck-p', root);
    toast(
      `${ic('pin')} <span>${q(`Live transit from ${esc(T(p.n))}`, `गोचर: ${esc(T(p.n))}`, `ગોચર: ${esc(T(p.n))}`)}${tagHome(p)}<small>${b && b.offsetParent ? q(
  'Another place? Press the name of the place.',
  'दूसरी जगह से देखना हो तो जगह का नाम दबाएँ।',
  'બીજી જગ્યાએથી જોવું હોય તો જગ્યાનું નામ દબાવો.'
) : q(
  'Another place? Press the pin above.',
  'दूसरी जगह से देखना हो तो ऊपर वाला पिन दबाएँ।',
  'બીજી જગ્યાએથી જોવું હોય તો ઉપરની પિન દબાવો.'
)}</small></span>`,
      5600
    );

    [b, E['b-place']].forEach(e => {
      if (!e) return;
      e.classList.remove('see');
      void e.offsetWidth;
      e.classList.add('see');
    });
  }

  /* another place for the live sky: in the ring one flies to it on the Earth; the chart turns to the sign that rises there */
  function toPlace(p) {
    People.setPlace(C.x, p);
    told = 2;
    left(null);
    cta(false);
    stopTour();
    stopI();
    App.goTo(p);

    if (S.mode === 'n') mode('g');
    names();
    clock(true);
    life();
    panel(true);
    seek();

    if (S.view === 'c' && !calm() && !S.sel && !S.house && !S.nak) {
      S.earth = true;
      App.goNear(true);
      later(() => {
        S.earth = false;
      }, 3.6);
    }

    const a = AST.asc(S.t, p.lat, p.lon);
    toast(
      `${ic('pin')} ${esc(T(p.n))}${tagHome(p)} · ${q('rising', 'उदय', 'ઉદય')} ${esc(sName(signOf(a)))} ${Math.floor(a % 30)}°`
    );
  }

  function speed() {
    const st = !S.live && !S.play;
    E['b-play'].innerHTML = ic(st ? 'play' : 'pause');
    E['b-play'].setAttribute('aria-label', st ? q('Run time', 'समय चलाएँ', 'સમય ચલાવો') : q('Stop time', 'समय रोकें', 'સમય રોકો'));
    E['b-rev'].setAttribute('aria-pressed', String(S.rate < 0));
    E['b-rev'].disabled = Math.abs(S.rate) === 1;
    mark(E['u-rate'], S.mode === 'n' ? 0 : Math.abs(S.rate));
    E['b-now'].classList.toggle('on', S.mode !== 'n' && S.live);
    E['b-play'].disabled = S.mode === 'n';
  }

  /* ── clock ── */
  const two = n => String(n).padStart(2, '0');
  let ck = '';

  /* a long name of a place: the small words beside it are shown whole or not at all */
  function tight() {
    [['.ck-p em', 1e4], ['.ck-n', 44]].forEach(([s, least]) => {
      const e = qs(s, root);

      if (!e) return;
      e.hidden = false;

      if (e.offsetWidth < least && e.scrollWidth > e.clientWidth) e.hidden = true;
    });
  }

  function clock(f) {
    const nm = x => `<button type="button" class="ck-p" data-a="place" title="${esc(E['b-place'].title)}">${ic('pin')}<span>${esc(T(x.n))}</span>${C.x.ex || !People.atHome(C.x, x) ? '' : `<em>${q('place of birth', 'जन्म स्थान', 'જન્મસ્થળ')}</em>`}${S.mode === 'n' ? '' : ic('search')}</button>`;
    const n = S.mode === 'n', t = S.t, k = n ? 'n' : S.live ? 'l' : S.fast ? 'f' + S.rate : Math.abs(S.rate) > 1 && S.play ? 'h' : 'r', pl = placeNow(), z = zoneOf(pl);

    if (f || ck !== k + lang) {
      ck = k + lang;
      const on = E.clock.contains(document.activeElement);
      E.clock.innerHTML = n ? `<div class="ck-a"><b>${tzD(C.t, z, 'long')}</b><i>${C.x.nt ? '' : tzT(C.t, z)}</i></div><div class="ck-b"><span class="ck-n">${esc(People.name(C.x))}</span>${nm(pl)}<span>${C.x.nt ? q('time not known, noon taken', 'समय पता नहीं, दोपहर 12 माना', 'સમય ખબર નથી, બપોરના 12 માન્યા') : tzName(C.t, z)}</span></div>` : `<div class="ck-a"><b id="ck-d"></b><i id="ck-t"></i>${S.live ? `<em class="live">${q('LIVE', 'लाइव', 'લાઇવ')}</em>` : ''}</div><div class="ck-b">${nm(pl)}<span id="ck-i"></span></div>`;
      tight();

      if (on) qs('.ck-p', root).focus({ preventScroll: true });
    }

    if (n) return;
    const d = qs('#ck-d', root), h = qs('#ck-t', root), i = qs('#ck-i', root), cut = k === 'h' ? 5 : 8, one = Math.abs(S.rate) > 86400 ? q('a month', 'एक महीना', 'એક મહિનો') : q('a day', 'एक दिन', 'એક દિવસ');
    const a = tzD(t, z, 'long'), b = S.fast ? '' : tzT(t, z, true).slice(0, cut), c = S.fast ? `${q('1 second', '1 सेकंड में', '1 સેકન્ડમાં')} ${S.rate < 0 ? q('back', 'पीछे', 'પાછળ') + ' ' : ''}${lang === 'en' ? '= ' : ''}${one}` : tzName(t, z);

    if (d.textContent !== a) d.textContent = a;

    if (h.textContent !== b) h.textContent = b;

    if (i.textContent !== c) i.textContent = c;
  }

  /* ── the line at the bottom ── the mahadashas of a life; or, when the live sky stands alone, the day at the place, with the signs that rise in it and a thin gold line while the Sun is up */
  let L0 = 0, L1 = 1, LK = '', DL = null, tipT = null;
  const EC = ['#ff9a6b', '#cdb27a', '#9fc0ff', '#62cfff'];

  function dayOf(t, pl) {
    const z = zoneOf(pl), a = tzMidnight(t, z), b = tzMidnight(t, z, 1), R = x => signOf(AST.asc(x, pl.lat, pl.lon)), up = x => altaz(AST.pos('Sun', x), x, pl).alt > -.833, seg = [], sun = [];
    const cut = (f, x, y) => {
      const v = f(x);

      for (let i = 0; i < 20; i++) {
        const m = (x + y) / 2;

        if (f(m) === v) x = m; else y = m;
      }

      return y;
    };

    let s = R(a), at = a, u = up(a), x = a;
    const u0 = u;

    while (x < b) {
      const e = Math.min(x + 6e5, b), r = R(e), v = up(e);

      if (r !== s) {
        const c = cut(R, x, e);
        seg.push({ s, a: at, b: c });
        s = r;
        at = c;
      }

      if (v !== u) {
        sun.push({ t: cut(up, x, e), up: v });
        u = v;
      }

      x = e;
    }

    seg.push({ s, a: at, b });

    return { a, b, seg, sun, u0 };
  }

  const dayT = () => S.fast ? S.rt : S.t, lifeKey = () => S.mode === 'g' ? ['g', tzMidnight(dayT(), zoneOf(PLACE.w)), PLACE.w.lat, PLACE.w.lon].join() : 'c' + C.id + C.t;

  function life() {
    const B = E['life-b'], g = S.mode === 'g', x = t => clamp((t - L0) / (L1 - L0)) * 100;
    LK = lifeKey();
    let h;

    if (g) {
      DL = dayOf(dayT(), PLACE.w);
      L0 = DL.a;
      L1 = DL.b;
      const day = [];
      let from = DL.u0 ? L0 : null;
      DL.sun.forEach(e => {
        if (e.up)
          from = e.t;
        else if (from != null) {
          day.push([from, e.t]);
          from = null;
        }
      });

      if (from != null) day.push([from, L1]);
      h = DL.seg.map(
        m => `<span class="md" style="left:${x(m.a)}%;width:${x(m.b) - x(m.a)}%;--c:${EC[EL(m.s)]}"><b>${esc(sName(m.s))}</b></span>`
      ).join('') + day.map(d => `<i class="sunl" style="left:${x(d[0])}%;width:${x(d[1]) - x(d[0])}%"></i>`).join('');
    } else {
      L0 = C.t;
      const e = new Date(C.t);
      L1 = Math.min(Date.UTC(e.getUTCFullYear() + 100, e.getUTCMonth(), e.getUTCDate()), T_MAX);
      h = C.vim.filter(m => m.e > L0 && m.s < L1).map(m => {
        const a = x(m.s), b = x(m.e);

        return `<span class="md" style="left:${a}%;width:${b - a}%;--c:${GC[m.l]}"><b>${esc(pName(m.l))}</b>${m.ad.map(d => {
  const p = x(d.s);
  return p > a && p < b ? `<i style="left:${(p - a) / (b - a) * 100}%"></i>` : '';
}).join('')}</span>`;
      }).join('');
    }

    B.innerHTML = h + '<span class="mk" id="life-m"></span>';
    B.setAttribute(
      'aria-label',
      g ? q('The day here: choose a time', 'यहाँ का पूरा दिन: समय चुनें', 'અહીંનો આખો દિવસ: સમય પસંદ કરો') : q('Life line: choose a date', 'जीवन-रेखा: तारीख चुनें', 'જીવન-રેખા: તારીખ પસંદ કરો')
    );

    const at = e => {
      const r = B.getBoundingClientRect();
      return L0 + clamp((e.clientX - r.left) / r.width) * (L1 - L0);
    };

    let down = false;
    B.onpointerdown = e => {
      down = true;
      B.setPointerCapture(e.pointerId);
      tip(at(e));
    };

    B.onpointermove = e => {
      if (down || e.pointerType === 'mouse') tip(at(e));
    };

    B.onpointerup = e => {
      if (down) {
        down = false;
        jump(at(e));
        tip(null);
      }
    };

    B.onpointerleave = () => {
      if (!down) tip(null);
    };

    B.onkeydown = e => {
      const d = (S.mode === 'g' ? { ArrowLeft: -1 / 96, ArrowRight: 1 / 96, PageDown: -1, PageUp: 1 } : { ArrowLeft: -30, ArrowRight: 30, PageDown: -365, PageUp: 365 })[e.key];

      if (d) {
        e.preventDefault();
        e.stopPropagation();
        jump(shownT() + d * DAY);
      }
    };

    lifeTxt();
    measure.tags();
  }

  const tip = t => {
    tipT = t;
    lifeTxt();
  };

  function lifeTxt() {
    const T1 = S.mode === 'g' ? dayT() : S.t, t = tipT == null ? T1 : tipT, m = qs('#life-m', root), v = clamp((T1 - L0) / (L1 - L0)) * 100;

    if (m) m.style.left = v + '%';
    let s;
    const go = tipT != null ? ` · <span class="dim">${q('click to go there', 'वहाँ जाने के लिए छूएँ', 'ત્યાં જવા માટે સ્પર્શો')}</span>` : '';

    if (S.mode === 'g') {
      const pl = PLACE.w, z = zoneOf(pl), a = AST.asc(t, pl.lat, pl.lon), e = DL.sun.find(x => x.up), f = DL.sun.find(x => !x.up);
      s = (tipT != null ? `<b>${tzT(t, z)}</b> · ` : '') + `${q('rising', 'उदय', 'ઉદય')} <b>${esc(sName(signOf(a)))} ${Math.floor(a % 30)}°</b>${e ? ` · ${q('sunrise', 'सूर्योदय', 'સૂર્યોદય')} ${tzT(e.t, z)}` : ''}${f ? ` · ${q('sunset', 'सूर्यास्त', 'સૂર્યાસ્ત')} ${tzT(f.t, z)}` : ''}` + go;
    } else {
      const r = running(C, t), age = (t - C.t) / DAY / 365.2425, near = C.x.nt ? '≈ ' : '';
      s = (tipT != null ? `<b>${fmtM(t)}</b> · ` : '') + (age < 0 ? q('before the birth', 'जन्म से पहले', 'જન્મ પહેલાં') : `${q('age', 'उम्र', 'ઉંમર')} ${Math.floor(age)}`) + (r && age >= 0 ? ` · ${near}${q('mahadasha', 'महादशा', 'મહાદશા')} <b style="color:${GC[r.md.l]}">${esc(pName(r.md.l))}</b>${r.ad ? ` › <b style="color:${GC[r.ad.l]}">${esc(pName(r.ad.l))}</b>` : ''}${r.pd ? ` › <b style="color:${GC[r.pd.l]}">${esc(pName(r.pd.l))}</b>` : ''}` : '') + go;
    }

    const e = E['life-t'];

    if (e.dataset.s !== s) {
      e.dataset.s = s;
      e.innerHTML = s;
      E['life-b'].setAttribute('aria-valuenow', Math.round(v));
      E['life-b'].setAttribute('aria-valuetext', e.textContent);
    }
  }

  /* ── numbers that move ── */
  const dms = (d, k) => {
    const a = Math.floor(d), m = Math.floor((d - a) * 60), s = ((d - a) * 60 - m) * 60, f = Math.pow(10, k), x = Math.floor(s * f) / f;
    return `${a}°${two(m)}′${k ? x.toFixed(k).padStart(3 + k, '0') : two(Math.floor(s))}″`;
  };

  const kmT = au => {
    const k = au * AST.AUKM;

    if (lang === 'en')
      return k < 2e6 ? Math.round(k).toLocaleString('en-GB') + ' km' : (k / 1e6).toFixed(2) + ' million km';

    return k < 1e7 ? Math.round(k).toLocaleString('en-IN') + (lang === 'gu' ? ' કિમી' : ' किमी') : (k / 1e7).toFixed(2) + (lang === 'gu' ? ' કરોડ કિમી' : ' करोड़ किमी');
  };

  const lightT = au => {
    const s = au * 499.0048;
    return s < 100 ? `${s.toFixed(1)} ${q('seconds', 'सेकंड', 'સેકન્ડ')}` : s < 5400 ? `${Math.floor(s / 60)} ${q('min', 'मिनट', 'મિનિટ')} ${Math.round(s % 60)} ${q('s', 'सेकंड', 'સેકન્ડ')}` : `${Math.floor(s / 3600)} ${q('h', 'घंटे', 'કલાક')} ${Math.round(s % 3600 / 60)} ${q('min', 'मिनट', 'મિનિટ')}`;
  };

  const ndec = v => clamp(Math.ceil(-Math.log10(Math.max(Math.abs(v), 1e-6))) + 1, 1, 5);

  /* a strip under a needle, magnified until the motion of one second is seen */
  function strip(p) {
    const cv = qs('#st-c', root);

    if (!cv) return;
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);

    if (cv.width !== Math.round(w * d)) {
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
    }

    const x = cv.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, w, h);
    const frozen = S.sel && S.sel.layer === 'natal';

    /* arcseconds a second as shown */
    const lon = frozen ? planet(C, p).lon : POS[p].real.lon, v = (frozen ? 0 : RT_V(p)) / 86400 * 3600 * (S.live ? 1 : S.play ? S.rate : 0);
    const sp = Math.max(Math.abs(v), 1e-5);
    let unit = Math.pow(10, Math.ceil(Math.log10(sp * 3.2)));

    if (frozen) unit = 60;
    unit = clamp(unit, 1e-4, 108e3);
    const px = 46, a = lon * 3600 / unit, off = a - Math.floor(a);
    x.lineWidth = 1;
    const c = GC[p];

    for (let i = -Math.ceil(w / 2 / px) - 1; i <= Math.ceil(w / 2 / px) + 1; i++) for (let j = 0; j < 10; j++) {
      const X = w / 2 + (i + j / 10 - off) * px;

      if (X < 0 || X > w) continue;
      const big = j === 0, e = Math.min(1, Math.min(X, w - X) / 40);
      x.strokeStyle = big ? `rgba(255,226,160,${.95 * e})` : `rgba(190,205,255,${(j === 5 ? .55 : .28) * e})`;
      x.beginPath();
      x.moveTo(X, big ? 8 : j === 5 ? 15 : 19);
      x.lineTo(X, 30);
      x.stroke();
    }

    x.strokeStyle = c;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(w / 2, 2);
    x.lineTo(w / 2, 36);
    x.stroke();
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(w / 2 - 5, 0);
    x.lineTo(w / 2 + 5, 0);
    x.lineTo(w / 2, 7);
    x.fill();
    const u = unit >= 3600 ? `${+(unit / 3600).toPrecision(2)}°` : unit >= 60 ? `${+(unit / 60).toPrecision(2)}′` : `${+unit.toPrecision(2)}″`,
          z = qs('#st-u', root),
          s = frozen ? q(
            'Fixed for life: the birth degree does not move.',
            'जीवन भर स्थिर: जन्म का अंश नहीं चलता।',
            'જીવનભર સ્થિર: જન્મનો અંશ ચાલતો નથી.'
          ) : `${q('One big mark =', 'एक बड़ा निशान =', 'એક મોટું નિશાન =')} ${u}`;

    if (z && z.textContent !== s) z.textContent = s;
  }

  const VV = {};
  const RT_V = p => {
    const h = Math.floor(S.t / 6e5), o = VV[p] || (VV[p] = {});

    if (o.h !== h) {
      o.h = h;
      o.v = AST.speed(p, S.t);
      o.r = p === 'Rahu' || p === 'Ketu' ? 0 : AST.radial(p, S.t);
    }

    return o.v;
  };

  /* birth planets, or the birth lagna, whose degree is nearer than 3°20′ */
  const onBirth = L => {
    const a = C.planets.map(x => ({ n: pName(x.p), d: Math.abs(AST.w180(L - x.lon)) })).concat([{
      n: q('lagna', 'लग्न', 'લગ્ન'),
      d: Math.abs(AST.w180(L - C.lagna.lon))
    }]).filter(x => x.d <= 10 / 3).sort((a, b) => a.d - b.d);

    return a.length ? a.map(x => `${x.n} (${dm(x.d)} ${q('away', 'दूर', 'દૂર')})`).join(', ') : q('none now', 'अभी किसी पर नहीं', 'હમણાં કોઈ પર નહીં');
  };

  /* what the open panel should say now; when that is not what it says, it is written again (but never under a pressed finger) */
  const sigOf = () => S.sel ? bodyHtml() : S.house ? houseHtml() : S.nak ? nakHtml() : '';
  let sig = '', held = false;
  const fresh = () => {
    if ((S.sel || S.house || S.nak) && Eng.L && !held && !E['p-info'].hidden && sigOf() !== sig) panel();
  };

  function live() {
    /* ten times a second */
    if (E['p-info'].hidden) return;

    if (S.sel) {
      const p = S.sel.p, nat = S.sel.layer === 'natal', z = nat ? planet(C, p) : POS[p].real, v = nat ? 0 : RT_V(p), e = qs('#lv-d', root);

      if (!e) return;
      const L = nat ? planet(C, p).lon : z.lon, k = nat ? 0 : Math.abs(S.rate) > 1 && !S.live ? 0 : ndec(v / 24), s = dms(L % 30, k);

      if (e.textContent !== s) e.textContent = s;
      const s1 = Math.floor(L / 30) + 1,
            h1 = hFrom(LAG, s1),
            F = { sg: sName(s1), n: `${houseLbl(h1)} (${T(HW[h1])})`, pd: padaT(L) };

      if (!nat) {
        const a = Math.abs(v) / 24, r = VV[p].r;
        F.h = Math.abs(S.t - Date.now()) > DAY ? `${q('In the sky', 'आसमान में', 'આકાશમાં')} · ${tzD(S.t, zoneOf(placeNow()))}` : q('In the sky now', 'आसमान में अभी', 'આકાશમાં હમણાં');
        F.s = `${a.toFixed(ndec(a))}″ ${v < 0 ? q('backwards', 'पीछे', 'પાછળ') : q('forwards', 'आगे', 'આગળ')}`;
        F.day = dms(Math.abs(v), 0);
        F.alt = altTxt(z);

        if (overB()) F.b = onBirth(L);

        if (z.dist) {
          F.km = kmT(z.dist);
          F.li = lightT(z.dist);
          F.rk = r < 0 ? q('Coming nearer', 'पास आ रहा है', 'નજીક આવે છે') : q('Going away', 'दूर जा रहा है', 'દૂર જાય છે');
          F.r = `${Math.abs(r).toFixed(1)} ${q('km a second', 'किमी/सेकंड', 'કિમી/સેકન્ડ')}`;
        }
      }

      for (const i in F) {
        const e = qs('#lv-' + i, root);

        if (e && e.textContent !== F[i]) e.textContent = F[i];
      }

      strip(p);
    }
  }

  const MX = new THREE.Matrix4();

  function altaz(z, t, pl) {
    const h = dirOf(z.lon, z.lat).clone().applyMatrix4(App.frameOf(t, pl, MX));

    return { alt: Math.asin(clamp(h.y, -1, 1)) / DEG, az: AST.wrap(Math.atan2(h.x, -h.z) / DEG) };
  }

  const D8 = [
    L3('north', 'उत्तर', 'ઉત્તર'),
    L3('north-east', 'ईशान (उत्तर-पूर्व)', 'ઈશાન'),
    L3('east', 'पूर्व', 'પૂર્વ'),
    L3('south-east', 'आग्नेय (दक्षिण-पूर्व)', 'અગ્નિ'),
    L3('south', 'दक्षिण', 'દક્ષિણ'),
    L3('south-west', 'नैऋत्य (दक्षिण-पश्चिम)', 'નૈઋત્ય'),
    L3('west', 'पश्चिम', 'પશ્ચિમ'),
    L3('north-west', 'वायव्य (उत्तर-पश्चिम)', 'વાયવ્ય')
  ];

  function altTxt(z) {
    const a = altaz(z, S.rt || S.t, placeNow()), d = T(D8[Math.round(a.az / 45) % 8]);

    return a.alt > 0 ? q(
      `${Math.round(a.alt)}° above the horizon, in the ${d}`,
      `क्षितिज से ${Math.round(a.alt)}° ऊपर, ${d} में`,
      `ક્ષિતિજથી ${Math.round(a.alt)}° ઉપર, ${d}માં`
    ) : q(
      `below the horizon (${Math.round(-a.alt)}° down)`,
      `क्षितिज के नीचे (${Math.round(-a.alt)}° नीचे)`,
      `ક્ષિતિજ નીચે (${Math.round(-a.alt)}° નીચે)`
    );
  }

  /* when this graha leaves the sign */
  const UN = {};

  function until(p, t) {
    const L = AST.lon(p, t), s0 = Math.floor(L / 30), k = p + s0 + Math.floor(t / DAY / (p === 'Moon' ? .2 : 2));

    if (UN[k]) return UN[k];
    const st = { Moon: .25, Sun: 2, Mercury: 1, Venus: 1, Mars: 2, Jupiter: 5, Saturn: 8, Rahu: 8, Ketu: 8 }[p] * DAY;
    let a = t, b = t + st;

    for (let i = 0; i < 700 && b < T_MAX; i++, a = b, b += st) {
      const s = Math.floor(AST.lon(p, b) / 30);

      if (s !== s0) {
        for (let j = 0; j < 30; j++) {
          const m = (a + b) / 2;

          if (Math.floor(AST.lon(p, m) / 30) === s0) a = m; else b = m;
        }

        return UN[k] = { t: b, to: s + 1 };
      }
    }

    return UN[k] = { t: null };
  }

  /* ── the panel at the right ── */
  const chip = (t, c) => `<span class="cp ${c || ''}">${t}</span>`,
        tonew = t => (({
          ok: q('benefic', 'शुभ', 'શુભ'),
          risk: q('malefic', 'पाप', 'પાપ'),
          warn: q('mixed', 'मिश्र', 'મિશ્ર')
        })[t]),
        orb = p => `<span class="orb" style="--c:${GC[p]}">${esc(pAbbr(p))}</span>`;

  const today = s => Math.abs(S.t - Date.now()) < DAY ? s : s.replace(/^आज /, 'उस दिन ').replace(/^Today /, 'On that day ').replace(/^આજે /, 'તે દિવસે ');
  const natW = (p, v) => v > 0 ? chip(q('benefic by nature', 'स्वभाव से शुभ', 'સ્વભાવે શુભ'), 'ok') : chip(q('malefic by nature', 'स्वभाव से पाप', 'સ્વભાવે પાપ'), 'risk');

  /* the live sky alone has nobody's chart under it, so its houses and drishtis are those of a child born here at this moment */
  const bornHere = () => q(
    `Read as the chart of a child born in ${esc(T(PLACE.w.n))} at this very moment.`,
    `मानो कोई बच्चा ठीक इसी क्षण ${esc(T(PLACE.w.n))} में जन्मा हो: यह उसी की कुंडली की तरह पढ़ा है।`,
    `જાણે કોઈ બાળક બરાબર આ જ ક્ષણે ${esc(T(PLACE.w.n))}માં જન્મ્યું હોય: આ તેની કુંડળીની જેમ વાંચ્યું છે.`
  );

  function bodyHtml() {
    const { p, layer } = S.sel,
          nat = layer === 'natal',
          per = overB(),
          zn = zoneOf(PLACE.w),
          c = planet(C, p),
          z = POS[p].real,
          L = nat ? c.lon : z.lon,
          s = Math.floor(L / 30) + 1,
          h = hFrom(LAG, s),
          node = p === 'Rahu' || p === 'Ketu',
          D = (Eng.L[layer] || {})[p] || [],
          o = Eng.o,
          X = GX[p],
          N = D[0] && D[0].e.N.v,
          v = nat ? 0 : RT_V(p),
          ret = node || (nat ? c.retro : v < 0);

    const comb = nat ? c.combust : !node && p !== 'Sun' && isCombust(p, L, v < 0, POS.Sun.real.lon), u = nat ? null : until(p, S.t), m = hFrom(planet(C, 'Moon').sign, s), good = gocharGood(p, m);
    let t = `<div class="ph">${orb(p)}<div><h2>${esc(pName(p))}</h2><p id="lv-h">${nat ? q('In the birth chart', 'जन्म कुंडली में', 'જન્મ કુંડળીમાં') : ''}</p></div><button type="button" class="ib x" data-a="x" aria-label="${q('Close', 'बंद करें', 'બંધ કરો')}">${ic('x')}</button></div>`;
    t += `<div class="where"><b id="lv-sg"></b> <span class="big" id="lv-d"></span></div><p class="sub" id="lv-n"></p>${byMoon(s)}`;
    const fly = S.fly && !nat;

    if (!fly) t += nkB(nakN(L), '<em id="lv-pd"></em>');

    if (fly) t += `<p class="lead">${q(
  'At this speed the Moon runs through all twelve signs in about a second. Stop the time to read its sign and drishti.',
  'इस चाल पर चन्द्र लगभग एक सेकंड में बारहों राशियाँ घूम लेता है। राशि और दृष्टि पढ़ने के लिए समय रोकें।',
  'આ ઝડપે ચંદ્ર લગભગ એક સેકન્ડમાં બારેય રાશિ ફરી લે છે. રાશિ અને દૃષ્ટિ વાંચવા સમય રોકો.'
)}</p>`;
    else t += `<div class="cps">${natW(p, N)}${!nat && per ? chip(
  good ? q('favourable transit', 'गोचर अनुकूल', 'ગોચર અનુકૂળ') : q('unfavourable transit', 'गोचर प्रतिकूल', 'ગોચર પ્રતિકૂળ'),
  good ? 'ok' : 'risk'
) : ''}${ret && !node ? chip(q('retrograde', 'वक्री', 'વક્રી'), 'warn') : ''}${node ? chip(q('always backwards', 'सदा उल्टी चाल', 'સદા ઊલટી ચાલ'), 'warn') : ''}${comb ? chip(q('combust', 'अस्त', 'અસ્ત'), 'warn') : ''}${nat && c.dig && !node ? chip(esc(T(DIGN[c.dig]))) : !nat && !node ? chip(esc(T(DIGN[digOf(p, s)]))) : ''}</div>`;

    t += `<div class="dev" style="--c:${GC[p]};--p:${PL.indexOf(p) < 0 ? 0 : (DVN[p] % 3) * 50}% ${Math.floor(DVN[p] / 3) * 50}%"><i role="img" aria-label="${esc(pName(p))}"></i><div><b>${q('Form of the deva', 'देव-स्वरूप', 'દેવ-સ્વરૂપ')}</b><span>${esc(T(GX[p].v))}</span>${src(T(BK.mp) + ' ' + GX[p].vn)}</div></div>`;
    t += `<button type="button" class="now wide" data-a="near">${nearT()}</button><canvas id="st-c" class="strip" aria-hidden="true"></canvas><p class="cen" id="st-u"></p>`;

    if (!nat) {
      t += `<dl class="kv"><div><dt>${q('In one second', 'एक सेकंड में', 'એક સેકન્ડમાં')}</dt><dd id="lv-s"></dd></div><div><dt>${q('In one day', 'एक दिन में', 'એક દિવસમાં')}</dt><dd id="lv-day"></dd></div>${node ? '' : `<div><dt>${q('Distance from the Earth', 'पृथ्वी से दूरी', 'પૃથ્વીથી અંતર')}</dt><dd id="lv-km"></dd></div><div><dt>${q('Its light reaches us in', 'रोशनी हम तक', 'પ્રકાશ આપણા સુધી')}</dt><dd id="lv-li"></dd></div><div><dt id="lv-rk"></dt><dd id="lv-r"></dd></div>`}<div><dt>${esc(q(`From ${T(PLACE.w.n)}`, `${T(PLACE.w.n)} से`, `${T(PLACE.w.n)}થી`))}</dt><dd id="lv-alt"></dd></div>${per ? `<div><dt>${q('Standing on a birth degree', 'जन्म के किस अंश पर', 'જન્મના કયા અંશ પર')}</dt><dd id="lv-b"></dd></div>` : ''}${u && u.t && !fly ? `<div><dt>${q('Stays in this sign until', 'इस राशि में कब तक', 'આ રાશિમાં ક્યાં સુધી')}</dt><dd>${tzD(u.t, zn)}${p === 'Moon' || p === 'Sun' ? `, ${tzT(u.t, zn)}` : ''}${u.to ? ` → ${esc(sName(u.to))}` : ''}</dd></div>` : ''}</dl>`;
    }

    if (D.length && !fly) {
      t += `<h3>${q('Its drishti: where it looks', 'इसकी दृष्टि कहाँ पड़ती है', 'તેની દૃષ્ટિ ક્યાં પડે છે')}</h3>${!nat && !per ? `<p class="fine">${bornHere()}</p>` : ''}<p class="lead">${esc(per ? today(drHead(o, p, D[0].layer, D[0])) : drHead(o, p, D[0].layer, D[0]))}</p>`;
      D.forEach((d, i) => {
        t += `<button type="button" class="dr ${d.tone}" data-belt="${i}" data-h="${d.h}"><span class="dr-h"><b>${esc(drOrd(d.n))} ${q('drishti', 'दृष्टि', 'દૃષ્ટિ')}</b><i>${drPct(d.v)} ${esc(T(DR_TW[d.tone]))}</i></span><span class="dr-w">→ ${esc(houseLbl(d.h))}, ${esc(sName(d.s))}${d.at.length ? ` · ${lang === 'en' ? 'on ' : ''}${d.at.map(x => esc(pName(x))).join(', ')}${q('', ' पर', ' પર')}${!nat && per ? ` (${q('birth', 'जन्म', 'જન્મ')})` : ''}` : ''}</span><span class="dr-t">${esc(drText(o, d, i))}</span></button>`;
      });
    }

    t += `<h3>${q('Its nature', 'इसका स्वभाव', 'તેનો સ્વભાવ')}</h3><dl class="kv"><div><dt>${q('Stands for', 'किसका कारक', 'કોનો કારક')}</dt><dd>${esc(T(X.m))}${node ? '' : src(T(BK.bphs) + ' 3.12–13')}</dd></div>${X.t ? `<div><dt>${q('Element', 'तत्व', 'તત્ત્વ')}</dt><dd>${esc(T(X.t))}${src(T(BK.bphs) + ' 3.20')}</dd></div>` : ''}${X.g ? `<div><dt>${q('Guna', 'गुण', 'ગુણ')}</dt><dd>${esc(T(GUNA[X.g]))}${src(T(BK.bphs) + ' 3.22')}</dd></div>` : ''}</dl><p>${esc(T(REF.graha[p].d))}</p><p class="why"><b>${q('Why it looks like this:', 'ऐसा क्यों दिखता है:', 'આવું કેમ દેખાય છે:')}</b> ${esc(T(X.w))}</p>`;

    if (D.length && !fly) t += `<details><summary>${q('How the % is made, and the books', '% कैसे बना, और किताबें', '% કેવી રીતે બન્યું, અને ગ્રંથો')}</summary>${D.map(
  d => `<table class="pt"><caption>${esc(drOrd(d.n))} ${q('drishti', 'दृष्टि', 'દૃષ્ટિ')} ${drPct(d.v)}</caption>${drParts(o, d).map(
  x => `<tr><td>${esc(x.a)}</td><td>${esc(x.b)}</td><td class="${x.v > 0 ? 'ok' : x.v < 0 ? 'risk' : ''}">${x.v > 0 ? '+' : x.v < 0 ? '−' : ''}${Math.abs(x.v)}</td></tr>`
).join('')}</table>`
).join('')}<p class="fine">${esc(drSource(D[0].layer))} ${q(
  'Benefic or malefic by nature: BPHS 3.11.',
  'स्वभाव से शुभ या पाप: बृहत् पाराशर 3.11।',
  'સ્વભાવે શુભ કે પાપ: બૃહત્ પારાશર 3.11.'
)}</p></details>`;

    return t;
  }

  function houseHtml() {
    const h = S.house,
          s = (LAG + h - 2) % 12 + 1,
          zn = zoneOf(PLACE.w),
          X = RX[s],
          O = Eng.occ[s],
          ob = Eng.o,
          tv = EL(s),
          lay = layerOf(),
          seen = PL.flatMap(p => (Eng.L[lay][p] || []).filter(d => d.h === h)),
          who = (a, k) => a.map(x => {
            const u = k === 't' && !(x.p === 'Moon' && S.fast && Math.abs(S.rate) > 6e5) ? until(x.p, S.t) : null;
            return `<button type="button" class="wh ${x.v > 0 ? 'ok' : 'risk'}" data-pick="${k}${x.p}">${orb(x.p)}<span><b>${esc(pName(x.p))}</b><i>${x.v > 0 ? q('benefic', 'शुभ ग्रह', 'શુભ ગ્રહ') : q('malefic', 'पाप ग्रह', 'પાપ ગ્રહ')}${u && u.t ? ` · ${q('until ' + tzD(u.t, zn), tzD(u.t, zn) + ' तक', tzD(u.t, zn) + ' સુધી')}` : ''}</i></span></button>`;
          }).join('');

    let t = `<div class="ph"><span class="orb num t-${O.tone}">${h}</span><div><h2>${esc(houseLbl(h))} · ${esc(T(HW[h]))} ${icon(HIC[h])}</h2><p>${esc(sName(s))} ${q('sign', 'राशि', 'રાશિ')} · ${q('lord', 'स्वामी', 'સ્વામી')} ${esc(pName(LORD[s]))}</p></div><button type="button" class="ib x" data-a="x" aria-label="${q('Close', 'बंद करें', 'બંધ કરો')}">${ic('x')}</button></div>`;
    t += `<p class="lead">${esc(T(REF.bhava[h - 1].k))}</p>`;
    t += S.mode === 'g' && !overB() ? `<p class="fine">${bornHere()}</p>` : byMoon(s);
    const nT = O.all.filter(x => x.v > 0), nB = O.all.filter(x => x.v < 0), nm = a => drList(a.map(x => drP(x.p)));
    t += `<div class="clr t-${O.tone}"><b>${q('Why this colour', 'यह रंग क्यों', 'આ રંગ કેમ')}</b> ${!O.all.length ? q(
  'Nobody sits here now, so the panel is calm and blue.',
  'अभी यहाँ कोई ग्रह नहीं, इसलिए पट्टी शांत नीली है।',
  'હમણાં અહીં કોઈ ગ્રહ નથી, તેથી પટ્ટી શાંત વાદળી છે.'
) : O.tone === 'ok' ? q(`Green: ${nm(nT)}, benefic by nature.`, `हरा: ${nm(nT)}, स्वभाव से शुभ।`, `લીલો: ${nm(nT)}, સ્વભાવે શુભ.`) : O.tone === 'risk' ? q(`Red: ${nm(nB)}, malefic by nature.`, `लाल: ${nm(nB)}, स्वभाव से पाप ग्रह।`, `લાલ: ${nm(nB)}, સ્વભાવે પાપ ગ્રહ.`) : q(
  `Amber: benefic ${nm(nT)} and malefic ${nm(nB)} are together.`,
  `नारंगी: शुभ ${nm(nT)} और पाप ${nm(nB)} साथ हैं।`,
  `નારંગી: શુભ ${nm(nT)} અને પાપ ${nm(nB)} સાથે છે.`
)} ${O.all.length ? src(T(BK.bphs) + ' 3.11') : ''}</div>`;

    if (S.figs) t += `<button type="button" class="now wide" data-a="near">${nearT()}</button>`;

    if (O.n.length && S.mode !== 'g')
      t += `<h3>${q('Here since birth', 'जन्म से यहाँ', 'જન્મથી અહીં')}</h3><div class="whs">${who(O.n, 'n')}</div>`;

    if (O.tr.length)
      t += `<h3>${q('Passing through now', 'अभी यहाँ से गुज़र रहे', 'હમણાં અહીંથી પસાર')}</h3><div class="whs">${who(O.tr, 't')}</div>`;

    if (seen.length) t += `<h3>${q('Who looks at this house', 'इस भाव को कौन देखता है', 'આ ભાવને કોણ જુએ છે')}</h3>${seen.map(
  (d, i) => `<button type="button" class="dr ${d.tone}" data-belt="${i}" data-pick="${lay === 'tr' || S.mode === 'n' ? 't' : 'n'}${d.p}"><span class="dr-h"><b>${esc(pName(d.p))} · ${esc(drOrd(d.n))} ${q('drishti', 'दृष्टि', 'દૃષ્ટિ')}</b><i>${drPct(d.v)} ${esc(T(DR_TW[d.tone]))}</i></span><span class="dr-t">${esc(drText(ob, d, i))}</span></button>`
).join('')}`;

    t += `<h3>${q(`Nakshatras in ${sName(s)}`, `${sName(s)} के नक्षत्र`, `${sName(s)}નાં નક્ષત્ર`)}</h3><div class="whs">${[...new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => Math.floor(((s - 1) * 9 + k) / 4) + 1))].map(n => {
  const a = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => (s - 1) * 9 + k).filter(k => Math.floor(k / 4) + 1 === n).map(k => k % 4 + 1);
  return nkB(n, `<em>${q('pada', 'चरण', 'ચરણ')} ${a.length > 1 ? a[0] + '–' + a[a.length - 1] : a[0]}</em>`);
}).join('')}</div>`;

    t += `<h3>${esc(sName(s))}: ${q('nature of the sign', 'राशि का स्वभाव', 'રાશિનો સ્વભાવ')}</h3><div class="cps">${chip(esc(T(TV[tv])), 'el' + tv)}${chip(esc(T(MOV[MV(s)])))}${X.k.map(k => chip(esc(T(KN[k])))).join('')}${chip(isNight(s) ? q('strong at night', 'रात में बली', 'રાત્રે બળવાન') : q('strong by day', 'दिन में बली', 'દિવસે બળવાન'))}</div>
      <dl class="kv"><div><dt>${q('Form', 'रूप', 'રૂપ')}</dt><dd>${esc(T(X.f))}${src(T(BK.bj) + ' 1.5')}</dd></div>${X.n ? `<div><dt>${q('Body', 'शरीर', 'શરીર')}</dt><dd>${esc(T(X.n))}${src(T(BK.ph) + ' 1.7')}</dd></div>` : ''}<div><dt>${q('Colour of the figure', 'आकृति का रंग', 'આકૃતિનો રંગ')}</dt><dd>${esc(T(X.c))}${src(T(BK.bj) + ' 1.20')}</dd></div><div><dt>${q('Lives in', 'निवास', 'નિવાસ')}</dt><dd>${esc(T(X.a))}${src(T(BK.ph) + ' 1.5')}</dd></div><div><dt>${q('Direction', 'दिशा', 'દિશા')}</dt><dd>${esc(T(DIRN[(s - 1) % 4]))}${src(T(BK.bj) + ' 1.11')}</dd></div><div><dt>${q('Rises', 'उदय', 'ઉદય')}</dt><dd>${esc(T(RISE(s)))}${src(T(BK.bj) + ' 1.10')}</dd></div><div><dt>${q('Temper', 'प्रकृति', 'પ્રકૃતિ')}</dt><dd>${s % 2 ? q('cruel, male', 'क्रूर, पुरुष', 'ક્રૂર, પુરુષ') : q('gentle, female', 'सौम्य, स्त्री', 'સૌમ્ય, સ્ત્રી')}${src(T(BK.bj) + ' 1.11')}</dd></div>${X.g ? `<div><dt>${q('Guna', 'गुण', 'ગુણ')}</dt><dd>${esc(T(GUNA[X.g]))}${src(T(BK.bphs) + ' 4')}</dd></div>` : ''}<div><dt>${q('In the body', 'शरीर में', 'શરીરમાં')}</dt><dd>${esc(T(REF.rashi[s - 1].b))}</dd></div></dl>
      <p>${esc(T(REF.rashi[s - 1].d))}</p><p>${esc(T(REF.bhava[h - 1].d))}</p><p class="fine">${[4, 5, 6, 7].includes(s - 1) ? q(
  'The element of this sign is not named in its BPHS verse; it follows the tradition of the trines.',
  'इस राशि का तत्व BPHS के उसके श्लोक में नहीं लिखा; यह त्रिकोण की परंपरा से है।',
  'આ રાશિનું તત્ત્વ BPHS ના તેના શ્લોકમાં લખ્યું નથી; તે ત્રિકોણની પરંપરાથી છે.'
) : q('Element: BPHS 4.6–24.', 'तत्व: बृहत् पाराशर 4.6–24।', 'તત્ત્વ: બૃહત્ પારાશર 4.6–24.')} ${q(
  'The sculpture is a picture made after this form and colour (with Higgsfield); its movement and the moving ground of the panel are our own way to show this nature. The last two paragraphs are our own reading.',
  'मूर्ति इसी रूप और रंग के वर्णन से Higgsfield पर बनाया चित्र है; उसका हिलना और पट्टी की चलती ज़मीन इस स्वभाव को दिखाने का हमारा तरीका है। ऊपर के आखिरी दो अनुच्छेद हमारी अपनी समझ हैं।',
  'મૂર્તિ આ જ રૂપ અને રંગના વર્ણન પરથી Higgsfield પર બનાવેલું ચિત્ર છે; તેનું હલનચલન અને પટ્ટીની ચાલતી ભોંય આ સ્વભાવ બતાવવાની અમારી રીત છે. ઉપરના છેલ્લા બે ફકરા અમારી પોતાની સમજ છે.'
)}</p>`;

    return t;
  }

  /* ── one nakshatra: symbol, deity (nature), what the book says, who stands there ── */
  const nakN = L => Math.floor(AST.wrap(L) / (40 / 3)) + 1, padaT = L => `${q('pada', 'चरण', 'ચરણ')} ${Math.floor(AST.wrap(L) % (40 / 3) / (10 / 3)) + 1}`, nkG = n => `${esc(T(NKD[n].d))} (${esc(T(NKV[NKD[n].v].n))})`;
  const nkB = (n, ex) => `<button type="button" class="nk" data-nak="${n}">${nakSvg(n)}<span><b>${esc(nkName(n))}</b><i>${nkG(n)}</i></span>${ex || ''}</button>`;

  function nakHtml() {
    const n = S.nak,
          K = NKD[n],
          V = NKV[K.v],
          M = NKM[n],
          mc = v => src(T(BK.mc) + ' ' + v),
          mm = (x, e) => {
            let g = Math.floor(x / 1800), r = x % 1800;

            if (e && !r) {
              g--;
              r = 1800;
            }

            return `${sName(g % 12 + 1)} ${Math.floor(r / 60)}°${two(r % 60)}′`;
          },
          rate = S.fast && Math.abs(S.rate) > 6e5;

    const tr = S.mode === 'n' ? [] : PL.filter(p => !(p === 'Moon' && rate) && nakN(POS[p].real.lon) === n), bi = S.mode === 'g' ? [] : PL.filter(p => nakN(planet(C, p).lon) === n), lg = S.mode !== 'g' && nakN(C.lagna.lon) === n, jn = S.mode !== 'g' && nakN(planet(C, 'Moon').lon) === n;
    const who = (a, k) => a.map(p => {
      const L = k === 't' ? POS[p].real.lon : planet(C, p).lon;
      return `<button type="button" class="wh" data-pick="${k === 'n' && S.mode === 'n' ? 't' : k}${p}">${orb(p)}<span><b>${esc(pName(p))}</b><i>${esc(sName(Math.floor(L / 30) + 1))} ${Math.floor(L % 30)}° · ${padaT(L)}</i></span></button>`;
    }).join('');

    let t = `<div class="ph"><span class="orb nko">${nakSvg(n)}</span><div><h2>${esc(nkName(n))}</h2><p>${nkG(n)}</p></div><button type="button" class="ib x" data-a="x" aria-label="${q('Close', 'बंद करें', 'બંધ કરો')}">${ic('x')}</button></div>`;
    t += `<div class="nkd v${K.v}"><i>${nakSvg(n)}</i><div><b>${q('Symbol', 'चिन्ह', 'ચિહ્ન')}: ${esc(T(K.y))}</b><span>${K.c} ${K.c === 1 ? q('star', 'तारा', 'તારો') : q('stars', 'तारे', 'તારા')} · ${q('nakshatra', 'नक्षत्र', 'નક્ષત્ર')} ${n}/27</span>${mc('2.58–60')}</div></div>`;
    t += `<div class="cps">${chip(esc(T(V.n)), 'v' + K.v)}${chip(`${esc(T(NKG[K.g]))} ${q('gana', 'गण', 'ગણ')}`)}${jn ? chip(q('birth nakshatra (Moon)', 'जन्म-नक्षत्र (चन्द्र)', 'જન્મ-નક્ષત્ર (ચંદ્ર)'), 'warn') : ''}</div>`;
    t += `<button type="button" class="now wide" data-a="near">${nearT()}</button>`;
    t += `<dl class="kv"><div><dt>${q('Deity', 'देवता', 'દેવતા')}</dt><dd>${esc(T(K.d))}${mc('2.1')}</dd></div><div><dt>${q('Nature', 'स्वभाव', 'સ્વભાવ')}</dt><dd>${esc(T(V.n))} (${esc(T(V.n2))}): ${esc(T(V.e))}${mc('2.' + V.v)}</dd></div><div><dt>${q('Good for', 'किस काम का', 'કયા કામનું')}</dt><dd>${esc(T(V.w))}${mc('2.' + V.v)}</dd></div><div><dt>${q('Yoni', 'योनि', 'યોનિ')}</dt><dd>${esc(T(K.o))}${mc(q('2, table', '2, नक्षत्र-चक्र', '2, નક્ષત્ર-ચક્ર'))}</dd></div><div><dt>${q('Lord of its dasha', 'दशा का स्वामी', 'દશાનો સ્વામી')}</dt><dd>${esc(pName(nakLord(n)))}${src(T(BK.bphs) + ' 46.12–14')}</dd></div><div><dt>${q('Where', 'कहाँ', 'ક્યાં')}</dt><dd>${esc(mm((n - 1) * 800))} ${q('to', 'से', 'થી')} ${esc(mm(n * 800, 1))}${lang === 'en' ? '' : q('', ' तक', ' સુધી')}</dd></div></dl>`;

    if (bi.length || lg)
      t += `<h3>${q('Here since birth', 'जन्म से यहाँ', 'જન્મથી અહીં')}</h3><div class="whs">${who(bi, 'n')}${lg ? `<div class="wh"><span class="orb" style="--c:#ffc65c">${ic('home')}</span><span><b>${q('Birth lagna', 'जन्म लग्न', 'જન્મ લગ્ન')}</b><i>${esc(sName(C.lagna.sign))} ${Math.floor(C.lagna.lon % 30)}° · ${padaT(C.lagna.lon)}</i></span></div>` : ''}</div>`;

    if (tr.length)
      t += `<h3>${q('Passing through now', 'अभी यहाँ से गुज़र रहे', 'હમણાં અહીંથી પસાર')}</h3><div class="whs">${who(tr, 't')}</div>`;

    t += `<h3>${q('Four padas and their navamsha', 'चार चरण और उनका नवांश', 'ચાર ચરણ અને તેમનો નવાંશ')}</h3><div class="cps">${[1, 2, 3, 4].map(k => chip(`${k} · ${esc(sName(padaSign(n, k)))}`)).join('')}</div>`;
    t += `<h3>${q('In the books of today', 'आजकल की किताबों में', 'આજકાલનાં પુસ્તકોમાં')}</h3><p>${q('Symbol', 'चिन्ह', 'ચિહ્ન')}: ${esc(T(M[0]))}. ${q('Character', 'पहचान', 'ઓળખ')}: ${esc(T(M[1]))}. <span class="src">${q(
  'living tradition; not in the book named above',
  'चली आ रही परंपरा; ऊपर वाले ग्रंथ में नहीं',
  'ચાલી આવતી પરંપરા; ઉપરના ગ્રંથમાં નથી'
)}</span></p>`;

    return t + `<p class="why"><b>${q('Why it looks like this:', 'ऐसा क्यों दिखता है:', 'આવું કેમ દેખાય છે:')}</b> ${esc(T(V.m))} ${K.c < 60 ? q('The dots on the rim are its stars.', 'किनारे की बिंदियाँ उसके तारे हैं।', 'કિનારીનાં ટપકાં તેના તારા છે.') : q(
  'The hundred dots on the rim are its stars.',
  'किनारे की सौ बिंदियाँ उसके तारे हैं।',
  'કિનારીનાં સો ટપકાં તેના તારા છે.'
)}</p><p class="fine">${q(
  'The symbols and their motion are our own drawing, made after the words of the book.',
  'चिन्ह और उनका हिलना हमारा बनाया चित्र है, ग्रंथ के शब्द देखकर।',
  'ચિહ્નો અને તેમનું હલવું અમારું બનાવેલું ચિત્ર છે, ગ્રંથના શબ્દો જોઈને.'
)}</p>`;
  }

  function panel(open) {
    const P = E['p-info'], on = !!(S.sel || S.house || S.nak), was = !P.hidden;

    if (!on) {
      if (was) {
        P.hidden = true;
        measure();
      }

      return;
    }

    const y = P.scrollTop, k = S.sel ? S.sel.layer + S.sel.p : S.house ? 'h' + S.house : 'q' + S.nak, same = P.dataset.k === k, det = qs('details', P), dop = det && det.open, ae = document.activeElement, id = x => x.tagName + JSON.stringify(x.dataset), fo = same && P.contains(ae) ? id(ae) : '', html = sigOf();
    P.innerHTML = html;
    P.dataset.k = k;
    P.hidden = false;

    if (!same) {
      P.classList.add('new');
      clearTimeout(panel.t);
      panel.t = setTimeout(() => P.classList.remove('new'), 1900);
    }

    P.scrollTop = same ? y : 0;

    if (same && dop && qs('details', P)) qs('details', P).open = true;

    if (phone() && openL) left(null);

    if (fo) {
      const b = [...P.querySelectorAll('button,summary')].find(x => id(x) === fo);

      if (b) b.focus({ preventScroll: true });
    }

    if (!was) measure(); else S.walls = null;
    sig = html;
    live();
  }

  /* ── the panel at the left: whose chart, which place, list, natures, settings ── */
  let wide = false;
  const said = x => `${tzD(x.t, zoneOf(x.at))}${x.nt ? '' : ', ' + Forms.spoken(x.d[3], x.d[4])} · ${T(x.at.n)}`;
  const KNOWN = ['Ujjain', 'Varanasi', 'Mathura', 'Delhi', 'Mumbai', 'Ahmedabad', 'London', 'New York', 'Dubai', 'Singapore'];
  let chips = [];

  function left(k, re) {
    if (!re) {
      stopTour();
      hint(true);

      if (openL === k) k = null;
    }

    if (openL === 'nat' && k !== 'nat') noF();
    const P = E['p-left'], back = !k && openL && P.contains(document.activeElement) ? E['b-' + openL] : null;
    openL = k;
    ['me', 'place', 'list', 'nat', 'set'].forEach(x => E['b-' + x].setAttribute('aria-expanded', String(x === k)));
    P.classList.toggle('ask', asks(k));

    if (!k) {
      if (Forms.editing) {
        Forms.edit(null);
        wide = false;
      }

      P.hidden = true;
      measure();

      if (back) back.focus({ preventScroll: true });

      return;
    }

    cta(false);

    if (phone() && !re && (S.sel || S.house || S.nak)) {
      S.sel = null;
      S.house = S.nak = 0;
      panel();
      frameSel();
    }

    const head = t => `<div class="ph"><div><h2>${t}</h2></div><button type="button" class="ib x" data-a="lx" aria-label="${q('Close', 'बंद करें', 'બંધ કરો')}">${ic('x')}</button></div>`;

    if (k === 'list') {
      P.innerHTML = head(S.mode === 'n' ? q('At birth', 'जन्म के समय', 'જન્મ સમયે') : q('Nine grahas, live', 'नौ ग्रह, लाइव', 'નવ ગ્રહ, લાઇવ')) + `<div class="gl">${PL.map(
  p => `<button type="button" class="gr" data-pick="t${p}">${orb(p)}<span class="g1"><b>${esc(pName(p))}</b><i id="gl-s-${p}"></i><i class="gl-n" id="gl-n-${p}"></i></span><span class="g2"><b id="gl-d-${p}"></b><i id="gl-a-${p}"></i></span></button>`
).join('')}</div><p class="fine">${q(
  'Seen from the centre of the Earth, Lahiri ayanamsa; checked against NASA JPL.',
  'पृथ्वी के केंद्र से, लाहिरी अयनांश; NASA JPL से मिलाया हुआ।',
  'પૃથ્વીના કેન્દ્રથી, લાહિરી અયનાંશ; NASA JPL સાથે મેળવેલું.'
)}</p>`;

      list();
    } else if (k === 'place') {
      const cur = PLACE.w, home = People.home(C.x), at = People.atHome(C.x, cur), n = S.mode === 'n', who = esc(People.name(C.x)), bn = esc(T(home.n));
      chips = People.recent().concat(KNOWN.map(Places.city)).filter((p, i, a) => Places.far(p, cur) > .05 && Places.far(p, home) > .05 && a.findIndex(q => Places.far(p, q) < .05) === i).slice(0, 8);
      const born = C.x.ex ? '' : `<h3>${q('The birth chart', 'जन्म कुंडली', 'જન્મ કુંડળી')}</h3><p class="lead">${q(
  `${who}: made from ${bn}, the place of birth. It stays so, whatever place is chosen for the transit.`,
  `${who}: ${bn} से बनी है, जहाँ जन्म हुआ। गोचर की जगह बदलने से यह नहीं बदलती।`,
  `${who}: ${bn} પરથી બની છે, જ્યાં જન્મ થયો. ગોચરની જગ્યા બદલવાથી આ બદલાતી નથી.`
)} <button type="button" class="lk" data-edit="${esc(C.x.id)}">${q('Change the place of birth', 'जन्म स्थान बदलें', 'જન્મસ્થળ બદલો')}</button></p>`;

      const both = n && born;
      P.innerHTML = head(
        both ? q('From which place?', 'किस जगह से देखें?', 'કઈ જગ્યાએથી જોવું?') : q('Live transit: from which place?', 'गोचर लाइव किस जगह से देखें?', 'ગોચર લાઇવ કઈ જગ્યાએથી જોવું?')
      ) + (both ? born + `<h3>${q('Transit, live', 'गोचर लाइव', 'ગોચર લાઇવ')}</h3>` : '') + `<p class="lead">${q(
  'You see the sky of now over the chosen place, and the houses as they stand there.',
  'चुनी हुई जगह का अभी का आसमान और वहीं के भाव दिखेंगे।',
  'પસંદ કરેલી જગ્યાનું હમણાંનું આકાશ અને ત્યાંના ભાવ દેખાશે.'
)}</p>
        <div class="cps wh2"><button type="button" class="cp bt" data-home="1" aria-pressed="${at}">${ic(C.x.ex ? 'spark' : 'user')}<span><b>${bn}</b><i>${C.x.ex ? q('place of the example', 'उदाहरण की जगह', 'ઉદાહરણની જગ્યા') : q('place of birth', 'जन्म स्थान', 'જન્મસ્થળ')}</i></span></button><button type="button" class="cp bt" data-here="1">${ic('aim')}<span><b>${q('Where I am', 'मैं अभी जहाँ हूँ', 'હું હમણાં જ્યાં છું')}</b><i>${q('ask the browser', 'ब्राउज़र से पूछें', 'બ્રાઉઝરને પૂછો')}</i></span></button></div><div class="fd" id="lp"></div><h3>${q('Or one of these', 'या इनमें से एक', 'અથવા આમાંથી એક')}</h3><div class="cps">${chips.map((p, i) => `<button type="button" class="cp bt" data-go="${i}">${esc(T(p.n))}</button>`).join('')}</div>${both ? '' : born}
        <p class="fine">${q(
  'From Google Maps you can paste a long link, or the two numbers that appear when you press long on a spot. What you type goes to the free search of Open-Meteo (names: GeoNames); the positions of the planets are worked out here, in your browser.',
  'Google Maps से लंबा link चिपका सकते हैं, या नक्शे में किसी जगह को देर तक दबाने पर जो दो नंबर आते हैं, वे। यहाँ लिखा नाम Open-Meteo की मुफ़्त खोज को जाता है (नाम: GeoNames); ग्रहों की गणना यहीं, आपके ब्राउज़र में होती है।',
  'Google Maps માંથી લાંબી link ચોંટાડી શકો, અથવા નકશામાં કોઈ જગ્યાને લાંબું દબાવતાં જે બે આંકડા આવે તે. અહીં લખેલું નામ Open-Meteo ની મફત શોધને જાય છે (નામ: GeoNames); ગ્રહોની ગણતરી અહીં, તમારા બ્રાઉઝરમાં થાય છે.'
)}</p>`;
    } else if (k === 'me') {
      const L = People.list(), row = x => `<div class="ch" ${x.id === C.x.id ? 'aria-current="true"' : ''}><button type="button" data-open="${esc(x.id)}">${ic(x.ex ? 'spark' : 'user')}<span><b>${esc(People.name(x))}${x.ex || People.kept(x) ? '' : ` <em>${q('until this page is closed', 'page बंद होने तक', 'page બંધ થાય ત્યાં સુધી')}</em>`}</b><i>${esc(said(x))}</i></span></button>${x.ex ? '' : `<button type="button" class="ib" data-edit="${esc(x.id)}" aria-label="${q('Change', 'बदलें', 'બદલો')}: ${esc(People.name(x))}">${ic('edit')}</button><button type="button" class="ib del" data-del="${esc(x.id)}" aria-label="${q('Delete', 'हटाएँ', 'કાઢી નાખો')}: ${esc(People.name(x))}">${ic('bin')}</button>`}</div>`, form = wide || !L.length || Forms.editing || Forms.begun;
      P.innerHTML = head(q('Whose kundali?', 'किसकी कुंडली?', 'કોની કુંડળી?')) + `<div class="chs">${[...L, People.EX].map(row).join('')}</div>` + (form ? `<h3>${Forms.editing ? q('Change this chart', 'इस कुंडली में बदलाव', 'આ કુંડળીમાં ફેરફાર') : q('Make your own', 'अपनी कुंडली बनाएँ', 'તમારી કુંડળી બનાવો')}</h3><div id="me-f"></div>` : `<button type="button" class="now go wide" data-new="1">${ic('plus')} ${q('New kundali', 'नई कुंडली बनाएँ', 'નવી કુંડળી બનાવો')}</button>`);
    } else if (k === 'nat') P.innerHTML = head(q('Light up a nature', 'स्वभाव जगाएँ', 'સ્વભાવ જગાડો')) + `<p class="lead">${q(
  'Choose a word: the signs or nakshatras of that kind light up.',
  'एक शब्द चुनें: उस स्वभाव की राशियाँ या नक्षत्र जाग उठेंगे।',
  'એક શબ્દ પસંદ કરો: તે સ્વભાવની રાશિઓ કે નક્ષત્રો જાગશે.'
)}</p>` + GROUPS.map(
      (g, i) => `<h3>${esc(T(g.t))}</h3><div class="cps">${g.o.map((x, j) => `<button type="button" class="cp bt" data-f="${i}.${j}" aria-pressed="false">${esc(T(x.n))}</button>`).join('')}</div><p class="fine" id="nf-${i}">${esc(T(g.src))}</p>`
    ).join('') + `<h3>${q('What the colours say', 'रंग क्या कहते हैं', 'રંગો શું કહે છે')}</h3><div class="lg"><span class="t-ok">${q('green: benefic', 'हरा: शुभ', 'લીલો: શુભ')}</span><span class="t-warn">${q('amber: mixed', 'नारंगी: मिश्र', 'નારંગી: મિશ્ર')}</span><span class="t-risk">${q('red: malefic, difficult', 'लाल: पाप, कठिन', 'લાલ: પાપ, કઠિન')}</span><span class="t-none">${q('blue: empty', 'नीला: ख़ाली', 'વાદળી: ખાલી')}</span></div>`;
    else {
      const tg = (id, t, on) => `<label class="tg"><span>${t}</span><input type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`;
      P.innerHTML = head(q('Settings and help', 'सेटिंग और मदद', 'સેટિંગ અને મદદ')) + `<h3>${q('Language', 'भाषा', 'ભાષા')}</h3><div id="s-lang">${seg(
  q('Language', 'भाषा', 'ભાષા'),
  [['hi', 'हिन्दी'], ['en', 'English'], ['gu', 'ગુજરાતી']].map(x => Object.assign([x[0]], {
    t: x[1]
  })),
  lang
)}</div><h3>${q('Picture', 'चित्र', 'ચિત્ર')}</h3>${tg('s-fig', q('Figures of the signs', 'राशियों की आकृतियाँ', 'રાશિઓની આકૃતિઓ'), S.figs)}${tg('s-trl', q('Paths of the planets', 'ग्रहों के पथ', 'ગ્રહોના પથ'), S.trails)}${tg('s-swy', q('Slow turning by itself', 'अपने-आप धीमा घूमना', 'આપોઆપ ધીમું ફરવું'), S.sway)}
        <h3>${q('Sharpness', 'बारीकी', 'બારીકી')}</h3><div id="s-q">${seg(q('Sharpness', 'बारीकी', 'બારીકી'), [
  ['a', q('by itself', 'अपने-आप', 'આપોઆપ')],
  ['1', q('light', 'हल्की', 'હળવી')],
  ['3', q('highest', 'सबसे ऊँची', 'સૌથી ઊંચી')]
].map(x => Object.assign([x[0]], {
  t: x[1]
})), S.auto ? 'a' : String(S.q))}</div><div class="acts"><button type="button" class="now" id="s-full">${ic('full')} ${q('Full screen', 'पूरी स्क्रीन', 'પૂરી સ્ક્રીન')}</button><button type="button" class="now" id="s-int">${ic('play')} ${q('Show the opening again', 'शुरुआत फिर देखें', 'શરૂઆત ફરી જુઓ')}</button></div>
        <h3>${q('How to look', 'कैसे देखें', 'કેવી રીતે જોવું')}</h3><ul class="ul"><li>${q(
  'Drag to turn, scroll or pinch to come nearer.',
  'खींचकर घुमाएँ, स्क्रॉल या दो उँगलियों से पास आएँ।',
  'ખેંચીને ફેરવો, સ્ક્રોલ અથવા બે આંગળીથી નજીક આવો.'
)}</li><li>${q(
  'Click a planet: belts show where it looks. Click a house: who sits there and who looks at it.',
  'ग्रह छूएँ: पट्टे दिखाएँगे कि वह कहाँ देखता है। भाव छूएँ: वहाँ कौन बैठा है और कौन देखता है।',
  'ગ્રહને સ્પર્શો: પટ્ટા બતાવશે કે તે ક્યાં જુએ છે. ભાવને સ્પર્શો: ત્યાં કોણ બેઠું છે અને કોણ જુએ છે.'
)}</li>
          <li>${q(
  'Nakshatras stand above the ring and the sky: a seal with the symbol, the name, and in small letters the deity (nature). Come nearer and they are written more clearly; touch one and its panel opens.',
  'नक्षत्र राशि-चक्र और आसमान के ऊपर खड़े हैं: गोल मुहर में चिन्ह, नीचे नाम, और छोटे अक्षरों में देवता (स्वभाव)। पास आने पर ये और साफ़ लिखे दिखते हैं; छूने पर पूरा पैनल खुलता है।',
  'નક્ષત્રો રાશિ-ચક્ર અને આકાશની ઉપર ઊભાં છે: ગોળ મુદ્રામાં ચિહ્ન, નીચે નામ, અને નાના અક્ષરોમાં દેવતા (સ્વભાવ). નજીક આવતાં વધુ સ્પષ્ટ દેખાય છે; સ્પર્શતાં આખી પેનલ ખૂલે છે.'
)}</li>
          <li>${q(
  '"Birth chart": the moment of a birth, standing still. "Transit, live": the sky of now over the chosen place; the sign that rises there stands in the first house, so the wheel turns on by one sign about every two hours. At first that is the place of birth; press the name of the place below the clock to look from anywhere else. "Both": the gems are the birth planets, fixed for life; the moving bodies are the sky of now.',
  '"जन्म": जन्म का क्षण, ठहरा हुआ। "गोचर लाइव": चुनी हुई जगह का अभी का आसमान; वहाँ जो राशि उग रही है वही पहले भाव में रहती है, इसलिए चक्र लगभग हर दो घंटे में एक राशि आगे घूमता है। शुरू में यह जगह जन्म स्थान ही है; कहीं और से देखना हो तो घड़ी के नीचे जगह का नाम दबाएँ। "दोनों": रत्न जन्म के ग्रह हैं, जीवन भर स्थिर; चलते पिंड अभी का आसमान हैं।',
  '"જન્મ": જન્મની ક્ષણ, સ્થિર. "ગોચર લાઇવ": પસંદ કરેલી જગ્યાનું હમણાંનું આકાશ; ત્યાં જે રાશિ ઊગે છે તે જ પહેલા ભાવમાં રહે છે, તેથી ચક્ર લગભગ દર બે કલાકે એક રાશિ આગળ ફરે છે. શરૂઆતમાં આ જગ્યા જન્મસ્થળ જ છે; બીજેથી જોવું હોય તો ઘડિયાળ નીચે જગ્યાનું નામ દબાવો. "બંને": રત્નો જન્મના ગ્રહો છે, જીવનભર સ્થિર; ચાલતા પિંડ હમણાંનું આકાશ છે.'
)} ${src(T(BK.ph) + ' 2.29')}</li>
          <li>${q(
  '“Lagna” and “Moon”, beside them: from where the houses are counted. With “Moon” the sign in which the Moon stood at birth becomes the first house, in all three. Planets, signs and the lines of drishti stay the same; the numbers of the houses change, and with them what a drishti means there. For transits Phaladeepika calls the Moon the chief lagna.',
  'साथ में “लग्न से” और “चन्द्र से”: भाव कहाँ से गिनें। “चन्द्र से” दबाएँ तो जन्म के समय चन्द्र जिस राशि में था वही पहला भाव बन जाती है, तीनों में। ग्रह, राशियाँ और दृष्टि की दिशा वही रहती है; भाव के नंबर बदलते हैं, और उनके साथ दृष्टि का फल भी। गोचर में फलदीपिका चन्द्र लग्न को ही मुख्य कहती है।',
  'સાથે “લગ્નથી” અને “ચંદ્રથી”: ભાવ ક્યાંથી ગણવા. “ચંદ્રથી” દબાવો તો જન્મ સમયે ચંદ્ર જે રાશિમાં હતો તે જ પહેલો ભાવ બને છે, ત્રણેયમાં. ગ્રહો, રાશિઓ અને દૃષ્ટિની દિશા એ જ રહે છે; ભાવના નંબર બદલાય છે, અને તેની સાથે દૃષ્ટિનું ફળ પણ. ગોચરમાં ફલદીપિકા ચંદ્ર લગ્નને જ મુખ્ય કહે છે.'
)} ${src(T(BK.ph) + ' 26.1, ' + T(BK.bphs) + ' 74.5–9')}</li>
          <li>${q(
  'Keys: 1 2 3 view, J G D what to show, L M by Lagna or Moon, / place, N charts, arrows turn, space stops time, [ ] next planet, Esc closes.',
  'कुंजियाँ: 1 2 3 दृश्य, J G D क्या दिखाएँ, L M लग्न या चन्द्र से, / जगह, N कुंडलियाँ, तीर घुमाएँ, स्पेस समय रोके, [ ] अगला ग्रह, Esc बंद करे।',
  'કીઓ: 1 2 3 દૃશ્ય, J G D શું બતાવવું, L M લગ્ન કે ચંદ્રથી, / જગ્યા, N કુંડળીઓ, તીર ફેરવે, સ્પેસ સમય રોકે, [ ] આગળનો ગ્રહ, Esc બંધ કરે.'
)}</li></ul>
        <h3>${q('How it is reckoned', 'गणना कैसे होती है', 'ગણતરી કેવી રીતે થાય છે')}</h3><ul class="ul"><li>${q(
  'Sidereal zodiac with the Lahiri ayanamsa, mean Rahu and Ketu, each whole sign one house, Vimshottari dasha with a year of 365.25 days. Another programme with other settings can differ a little.',
  'निरयण राशि-चक्र, लाहिरी अयनांश, मध्यम राहु-केतु, हर राशि एक पूरा भाव, विंशोत्तरी दशा में साल 365.25 दिन का। दूसरी सेटिंग वाला program थोड़ा अलग बता सकता है।',
  'નિરયન રાશિ-ચક્ર, લાહિરી અયનાંશ, મધ્યમ રાહુ-કેતુ, દરેક રાશિ એક આખો ભાવ, વિંશોત્તરી દશામાં વર્ષ 365.25 દિવસનું. બીજી સેટિંગવાળો program થોડું જુદું બતાવી શકે.'
)}</li>
          <li>${q(
  'Every position is worked out in your browser. From 1800 to 2100 the greatest difference from NASA JPL Horizons was 6.4 arcseconds for the Moon and 1.2 for all the others; a sign has 108,000 of them.',
  'हर स्थिति आपके ब्राउज़र में ही निकलती है। 1800 से 2100 तक NASA JPL Horizons से सबसे बड़ा अंतर चन्द्र में 6.4 विकला और बाक़ी सब में 1.2 विकला मिला; एक राशि में 1,08,000 विकला होती हैं।',
  'દરેક સ્થિતિ તમારા બ્રાઉઝરમાં જ ગણાય છે. 1800 થી 2100 સુધી NASA JPL Horizons થી સૌથી મોટો ફેર ચંદ્રમાં 6.4 વિકળા અને બાકી બધામાં 1.2 વિકળા મળ્યો; એક રાશિમાં 1,08,000 વિકળા હોય છે.'
)}</li></ul>
        <h3>${q('What is true to nature, what is drawn', 'क्या असली है, क्या चित्र है', 'શું સાચું છે, શું ચિત્ર છે')}</h3><ul class="ul"><li>${q(
  'True: direction, degree and speed of every graha, phases, tilt of Saturn’s rings, day and night on the Earth, 4,103 stars.',
  'असली: हर ग्रह की दिशा, अंश और चाल, कलाएँ, शनि के छल्लों का झुकाव, पृथ्वी पर दिन-रात, 4,103 तारे।',
  'સાચું: દરેક ગ્રહની દિશા, અંશ અને ચાલ, કળાઓ, શનિનાં વલયોનો ઢાળ, પૃથ્વી પર દિવસ-રાત, 4,103 તારા.'
)}</li>
          <li>${q(
  'Drawn: sizes are enlarged and distances shortened, else nothing could be seen. The order of the paths is that of Surya Siddhanta 12.31: Saturn outermost, then Jupiter, Mars, Sun, Venus, Mercury, Moon. The turning of the planets on their axes is faster than in nature. The hills on the horizon are the same everywhere; only the light on them follows the true Sun and Moon of the place.',
  'चित्र: आकार बड़े और दूरियाँ छोटी की हैं, नहीं तो कुछ दिखता नहीं। कक्षाओं का क्रम सूर्य सिद्धान्त 12.31 का है: सबसे बाहर शनि, फिर गुरु, मंगल, सूर्य, शुक्र, बुध, चन्द्र। ग्रहों का अपनी धुरी पर घूमना असल से तेज़ है। क्षितिज की पहाड़ियाँ हर जगह एक ही हैं; उन पर रोशनी उस जगह के असली सूर्य और चन्द्र की है।',
  'ચિત્ર: આકાર મોટા અને અંતર નાનાં કર્યાં છે, નહીં તો કંઈ દેખાત નહીં. કક્ષાઓનો ક્રમ સૂર્ય સિદ્ધાંત 12.31 નો છે: સૌથી બહાર શનિ, પછી ગુરુ, મંગળ, સૂર્ય, શુક્ર, બુધ, ચંદ્ર. ગ્રહોનું પોતાની ધરી પર ફરવું સાચા કરતાં ઝડપી છે. ક્ષિતિજની ટેકરીઓ બધે એક જ છે; તેના પર પ્રકાશ તે જગ્યાના સાચા સૂર્ય અને ચંદ્રનો છે.'
)}</li>
          <li>${q(
  'Pictures made with AI (Higgsfield), not photographs: the twelve sculptures (forms from Brihat Jataka 1.5, colours 1.20), the nine devas (after Matsya Purana 94), the grounds of fire, earth, air and water, the clouds of gas behind the chart, and the hills. The seals of the nakshatras are our own line drawings.',
  'AI (Higgsfield) से बने चित्र, फ़ोटो नहीं: बारह राशियों की मूर्तियाँ (रूप बृहज्जातक 1.5 से, रंग 1.20 से), नौ ग्रहों के देव-स्वरूप (मत्स्य पुराण 94 के वर्णन से), अग्नि, पृथ्वी, वायु और जल की ज़मीन, कुंडली के पीछे की निहारिका और पहाड़ियाँ। नक्षत्रों की मुहरें हमारे अपने रेखा-चित्र हैं।',
  'AI (Higgsfield) થી બનેલાં ચિત્રો, ફોટા નહીં: બાર રાશિઓની મૂર્તિઓ (રૂપ બૃહજ્જાતક 1.5 માંથી, રંગ 1.20 માંથી), નવ ગ્રહોનાં દેવ-સ્વરૂપ (મત્સ્ય પુરાણ 94 ના વર્ણન પરથી), અગ્નિ, પૃથ્વી, વાયુ અને જળની ભૂમિ, કુંડળી પાછળની નિહારિકા અને ટેકરીઓ. નક્ષત્રોની મુદ્રાઓ અમારાં પોતાનાં રેખાચિત્રો છે.'
)}</li></ul>
        <h3>${q('What stays with you', 'आपकी जानकारी', 'તમારી માહિતી')}</h3><p class="lead">${q(
  'Names, dates and times never leave this browser: there is no account, no counting of visitors, no server of ours. Only two things go out, and only when you look for a place: the name you type, or for bare numbers the spot rounded to about a kilometre, both to Open-Meteo.',
  'नाम, तारीख़ और समय इस ब्राउज़र से बाहर कभी नहीं जाते: न कोई account, न visitors की गिनती, न हमारा कोई server। सिर्फ़ जगह खोजने पर दो चीज़ें बाहर जाती हैं: लिखा हुआ नाम, या सिर्फ़ नंबर डालने पर लगभग एक किलोमीटर तक गोल की हुई जगह; दोनों Open-Meteo को।',
  'નામ, તારીખ અને સમય આ બ્રાઉઝરની બહાર ક્યારેય જતાં નથી: ન કોઈ account, ન visitors ની ગણતરી, ન અમારું કોઈ server. ફક્ત જગ્યા શોધતી વખતે બે વસ્તુ બહાર જાય છે: લખેલું નામ, અથવા ફક્ત આંકડા નાખતાં લગભગ એક કિલોમીટર સુધી ગોળ કરેલી જગ્યા; બંને Open-Meteo ને.'
)}</p>
        <h3>${q('Sources', 'स्रोत', 'સ્રોત')}</h3><p class="fine">${T(BK.bphs)} 3, 4, 26, 46, 74 · ${T(BK.bj)} 1–2 · ${T(BK.ph)} 1, 2.29, 26 · ${T(BK.ss)} 12.31 · ${T(BK.mp)} 94 · ${T(BK.mc)} 2.1–8, 2.58–60 · NASA/JPL Horizons (DE441) · Yale Bright Star Catalogue (JSON: B. Wade, MIT) · NASA Blue Marble · GeoNames, Open-Meteo (CC BY 4.0) · three.js r170 (MIT) · ${q('pictures: Higgsfield', 'चित्र: Higgsfield', 'ચિત્રો: Higgsfield')}</p><p class="fine">${q(
  'A free, open project under the MIT licence. It is made for seeing and learning; the texts are the words of the old books, not advice on health, money or law.',
  'यह मुफ़्त और open source है (MIT licence)। यह देखने और सीखने के लिए बना है; लिखी बातें पुराने ग्रंथों की हैं, सेहत, पैसे या क़ानून की सलाह नहीं।',
  'આ મફત અને open source છે (MIT licence). આ જોવા અને શીખવા માટે બનેલું છે; લખેલી વાતો જૂના ગ્રંથોની છે, આરોગ્ય, પૈસા કે કાયદાની સલાહ નથી.'
)}</p>`;

      qs('#s-lang', P).onclick = e => {
        const b = e.target.closest('button');

        if (b) setLang(b.dataset.v);
      };

      qs('#s-q', P).onclick = e => {
        const b = e.target.closest('button');

        if (!b) return;
        S.auto = b.dataset.v === 'a';
        S.q = S.auto ? firstQ() : +b.dataset.v;
        mark(qs('#s-q', P), b.dataset.v);
        glSize(G.w, G.h, S.q);
        store.set('q', b.dataset.v);
      };

      qs('#s-fig', P).onchange = e => {
        S.figs = e.target.checked;
        store.set('figs', S.figs);
      };

      qs('#s-trl', P).onchange = e => {
        S.trails = e.target.checked;
        store.set('trails', S.trails);
      };

      qs('#s-swy', P).onchange = e => {
        S.sway = e.target.checked;
        store.set('sway', S.sway);
      };

      qs('#s-full', P).onclick = () => {
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      };

      qs('#s-int', P).onclick = () => {
        left(null);
        intro();
      };
    }

    P.hidden = false;

    if (!re) P.scrollTop = 0;
    measure();

    /* what is filled in needs its size, so it is made when the panel is there */
    const more = {
      leave: () => left(null),
      grown: () => {
        S.walls = null;
      }
    };

    if (k === 'place') {
      const f = Forms.finder(qs('#lp', P), Object.assign({
        id: 'lp',
        label: q('Or look for any place on the Earth', 'या दुनिया की कोई भी जगह खोजें', 'અથવા દુનિયાની કોઈ પણ જગ્યા શોધો'),
        value: PLACE.w,
        blank: true,
        t: () => S.t,
        pick(p, ok) {
          if (p && ok) toPlace(p);
        }
      }, more));

      if (!re) f.focus();
    } else if (k === 'me') {
      const h = qs('#me-f', P);

      if (h) {
        Forms.birth(h, Object.assign({
          done(x) {
            wide = false;
            born(x);
          }
        }, more));

        if (!re && (wide || Forms.editing)) {
          h.previousElementSibling.scrollIntoView({ block: 'start' });
          qs('#bf-name', h).focus({ preventScroll: true });
        }
      }
    }
  }

  function list() {
    if (openL !== 'list') return;
    PL.forEach(p => {
      const z = POS[p].real, n = S.mode === 'n', L = n ? planet(C, p).lon : z.lon, s = Math.floor(L / 30) + 1, h = hFrom(LAG, s), v = n ? 0 : RT_V(p), node = p === 'Rahu' || p === 'Ketu', r = !node && (n ? planet(C, p).retro : v < 0), a = qs('#gl-s-' + p, root), d = qs('#gl-d-' + p, root), e = qs('#gl-a-' + p, root);

      if (!a) return;
      const A = `${sName(s)} · ${houseLbl(h)}${r ? ' · ' + q('retro', 'वक्री', 'વક્રી') : ''}`, B = dms(L % 30, n ? 0 : Math.abs(S.rate) > 1 && !S.live ? 0 : p === 'Moon' ? 1 : 0), g = gocharGood(p, hFrom(planet(C, 'Moon').sign, s)), X = S.view === 's' ? altTxt(z) : !overB() ? padaT(L) : g ? q('✓ favourable', '✓ अनुकूल', '✓ અનુકૂળ') : q('✕ unfavourable', '✕ प्रतिकूल', '✕ પ્રતિકૂળ');
      const N = nakN(L), f = qs('#gl-n-' + p, root), nk = !n && p === 'Moon' && S.fast && Math.abs(S.rate) > 6e5 ? '' : `${nakSvg(N)}${esc(nkName(N))} · ${nkG(N)}`;

      if (f.dataset.n !== (nk && N + lang)) {
        f.dataset.n = nk && N + lang;
        f.innerHTML = nk;
      }

      if (a.textContent !== A) a.textContent = A;

      if (d.textContent !== B) d.textContent = B;

      if (e.textContent !== X) {
        e.textContent = X;
        e.className = S.view === 's' || !overB() ? '' : g ? 'ok' : 'risk';
      }
    });
  }

  function setLang(l) {
    lang = l;
    store.set('lang', l);
    Object.keys(UN).forEach(k => delete UN[k]);
    const o = openL, sc = E['p-left'].scrollTop;
    openL = null;
    shell();
    Nak.names();
    Eng.key = '';
    think(true);
    panel();

    if (o) {
      left(o);
      E['p-left'].scrollTop = sc;
    }

    Labels.I.forEach(x => {
      x.html = '';
    });

    measure();
  }

  /* ── opening, tour, messages ── */
  function cap(t, s) {
    const c = E.cap;

    if (!t) {
      if (!c.hidden) {
        c.classList.remove('on');
        delete c.dataset.on;
        S.walls = null;
        clearTimeout(cap.t);
        cap.t = setTimeout(() => {
          c.hidden = true;
          S.walls = null;
        }, 260);
      }

      return;
    }

    clearTimeout(cap.t);
    c.innerHTML = `<b>${t}</b>${s ? `<span>${s}</span>` : ''}`;
    c.hidden = false;
    c.dataset.on = '1';
    S.walls = null;
    requestAnimationFrame(() => {
      if (c.dataset.on) c.classList.add('on');
    });
  }

  /* the first visit: what is open is only an example */
  let ctaOn = false;
  const wants = () => C.x.ex && !People.list().length && store.get('cta', 1);

  function cta(on) {
    const c = E.cta;
    ctaOn = !!on;

    if (!on) {
      if (!c.hidden) {
        c.hidden = true;
        c.innerHTML = '';
        measure();
      }

      return;
    }

    c.innerHTML = `<button type="button" class="ib x" data-a="cx" aria-label="${q('Close', 'बंद करें', 'બંધ કરો')}">${ic('x')}</button><b>${q('This chart is only an example', 'यह कुंडली सिर्फ़ उदाहरण है', 'આ કુંડળી ફક્ત ઉદાહરણ છે')}</b><span>${q(
  'Put in your date, time and place of birth, and this same sky becomes your own kundali. It is free.',
  'अपनी जन्म-तारीख़, समय और जगह डालें, यही आसमान आपकी अपनी कुंडली बन जाएगा। बिल्कुल मुफ़्त।',
  'તમારી જન્મ-તારીખ, સમય અને જગ્યા નાખો, આ જ આકાશ તમારી પોતાની કુંડળી બની જશે. સાવ મફત.'
)}</span><div class="acts"><button type="button" class="now go" data-a="me">${ic('user')} ${q('Make my kundali', 'मेरी कुंडली बनाएँ', 'મારી કુંડળી બનાવો')}</button><button type="button" class="now" data-a="live">${ic('sky')} ${q('The sky of now', 'अभी का गोचर', 'હમણાંનું ગોચર')}</button></div><p class="lgs">${[['hi', 'हिन्दी'], ['en', 'English'], ['gu', 'ગુજરાતી']].map(
  l => `<button type="button" class="lk" data-lang="${l[0]}" lang="${l[0]}" ${l[0] === lang ? 'aria-current="true"' : ''}>${l[1]}</button>`
).join('')}</p>`;

    c.hidden = false;
    measure();
  }

  let itv = [];
  const later = (f, s) => itv.push(setTimeout(f, s * 1000)),
        stopI = () => {
          itv.forEach(clearTimeout);
          itv = [];
        };

  const moment = x => `${tzD(x.t, zoneOf(x.at), 'long')}${x.nt ? '' : ', ' + Forms.spoken(x.d[3], x.d[4])}`;
  const toRing = () => {
    S.sel = null;
    S.house = S.nak = 0;
    noF();
    panel();
    S.view = 'c';
    mark(E['u-view'], 'c');
    frameSel();
  };

  function intro() {
    stopTour();
    stopI();
    cta(false);
    const x = C.x;

    if (S.mode !== 'n') {
      S.mode = 'n';
      S.trav = null;
      S.t = C.t;
      sky(0);
      mark(E['u-mode'], 'n');
      names();
      clock(true);
      speed();
      life();
      think(true);
    }

    S.intro = 1;

    if (!calm()) {
      S.fg0 = S.T;

      for (let s = 1; s <= 12; s++) Wheel.P[s].fg = 0;
    }

    toRing();
    S.kk = 0;
    S.gv = 0;
    aim.c.yaw = cams.c.yaw = 2.2;
    cams.c.z = 3.4;
    cams.c.pit = 1.0;
    aim.c.z = .98;
    cap(`${esc(moment(x))} · ${esc(T(x.at.n))}`, x.ex ? q(
      'An example: the sky around the Earth at this moment',
      'एक उदाहरण: इस क्षण पृथ्वी के चारों ओर का आकाश',
      'એક ઉદાહરણ: આ ક્ષણે પૃથ્વી ફરતેનું આકાશ'
    ) : q(
      'The sky around the Earth at the moment of this birth',
      'इस जन्म के क्षण पृथ्वी के चारों ओर का आकाश',
      'આ જન્મની ક્ષણે પૃથ્વી ફરતેનું આકાશ'
    ));

    opens(4.4);
  }

  const opens = at => {
    later(() => {
      cap(q('The same sky opens into the chart', 'वही आकाश कुंडली में खुलता है', 'એ જ આકાશ કુંડળીમાં ખૂલે છે'));
      S.view = 'k';
      mark(E['u-view'], 'k');
    }, at);

    later(() => {
      endIntro();
    }, at + 3.8);
  };

  /* a chart has just been made: first to the place on the Earth, then the sky over it at that moment, then the chart */
  function born(x) {
    left(null);
    cta(false);
    stopTour();
    stopI();
    People.open(x.id);
    clear();
    const go = () => {
      S.from = 'l';
      mark(E['u-from'], 'l');
      App.openChart(x, 'n');
      mark(E['u-mode'], 'n');
      names();
      speed();
      clock(true);
      life();
      panel(true);
    };

    if (calm()) {
      go();
      S.view = 'k';
      mark(E['u-view'], 'k');
      frameSel();
      return;
    }

    S.intro = 2;
    go();
    toRing();
    S.earth = true;
    App.goNear(true);
    cap(esc(T(x.at.n)), `${esc(Places.under(x.at))}${Places.under(x.at) ? ' · ' : ''}${esc(Places.numbers(x.at))}`);
    later(() => {
      S.earth = false;
      cap(esc(moment(x)), x.name ? q(
        `The sky around the Earth when ${esc(x.name)} was born`,
        `${esc(x.name)} के जन्म के क्षण पृथ्वी के चारों ओर का आकाश`,
        `${esc(x.name)}ના જન્મની ક્ષણે પૃથ્વી ફરતેનું આકાશ`
      ) : q(
        'The sky around the Earth at the moment of this birth',
        'इस जन्म के क्षण पृथ्वी के चारों ओर का आकाश',
        'આ જન્મની ક્ષણે પૃથ્વી ફરતેનું આકાશ'
      ));
    }, 4.4);

    opens(8.4);
  }

  function endIntro() {
    if (!S.intro) return;
    S.intro = 0;
    S.earth = false;
    stopI();
    cap(null);

    if (S.view !== 'k') {
      S.view = 'k';
      mark(E['u-view'], 'k');
    }

    store.set('seen', 1);

    if (wants()) cta(true); else hint();
  }

  let hinted = 0;

  function hint(off) {
    if (off) {
      if (E.cap.dataset.h) {
        delete E.cap.dataset.h;
        cap(null);
      }

      return;
    }

    if (S.intro || S.sel || S.house || S.nak || ctaOn || hinted > 1) return;
    hinted++;
    cap(S.view === 'k' ? q('Touch any planet or house', 'किसी भी ग्रह या भाव को छूएँ', 'કોઈ પણ ગ્રહ કે ભાવને સ્પર્શો') : q(
      'Touch any planet, sign or nakshatra',
      'किसी भी ग्रह, राशि या नक्षत्र को छूएँ',
      'કોઈ પણ ગ્રહ, રાશિ કે નક્ષત્રને સ્પર્શો'
    ));

    E.cap.dataset.h = '1';
    clearTimeout(hint.t);
    hint.t = setTimeout(() => hint(true), 5200);
  }

  function tour() {
    stopTour();
    hint(true);
    S.tour = { i: -1, t: 0 };
    E['b-tour'].setAttribute('aria-pressed', 'true');
    qs('span', E['b-tour']).textContent = q('Stop', 'रोकें', 'રોકો');
  }

  function stopTour(keep) {
    if (S.intro) endIntro();
    S.earth = false;

    if (!S.tour) return;
    S.tour = null;
    E['b-tour'].setAttribute('aria-pressed', 'false');
    qs('span', E['b-tour']).textContent = q('Tour', 'सैर', 'સફર');
  }

  function toast(h, ms) {
    const t = E.toast;
    t.innerHTML = h;
    t.classList.add('on');
    S.walls = null;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => {
      t.classList.remove('on');
      S.walls = null;
    }, ms || 4200);
  }

  function crossed(p, s) {
    if (p === 'Moon' && Math.abs(S.rate) > 3600) return;
    toast(
      `${orb(p)} ${q(`${T(PN[p])} enters ${sName(s)}`, `${drP(p)} ${drS(s)} राशि में आया`, `${T(PN[p])} ${sName(s)} રાશિમાં આવ્યો`)} · ${esc(houseLbl(hFrom(LAG, s)))}`
    );
  }

  /* ── hands: drag, wheel, pinch, click, keys ── */
  /* what a name in the picture stands for: a graha, a house, the Earth; the tag of a belt leads where the same row of the panel leads */
  function named(id) {
    if (!id) return null;
    const a = id[0], r = id.slice(1);

    if (id === 'e') return { k: 'e' };

    if ((a === 't' || a === 'n') && PL.includes(r)) return { k: a, p: r };

    if (a === 's' && +r) return { k: 'h', s: +r, h: hFrom(LAG, +r) };

    if (a === 'l') {
      const q = Links.B[r];

      return q && q.x ? { k: 't', p: q.x.p } : null;
    }

    if (a === 'b') {
      const q = Belts.B[r], d = q && q.x && q.x.d;

      return !d ? null : S.house ? { k: q.x.layer === 'tr' || S.mode === 'n' ? 't' : 'n', p: d.p } : { k: 'h', h: d.h, s: (LAG + d.h - 2) % 12 + 1 };
    }

    return null;
  }

  function pickAt(x, y, m = 0) {
    const nm = S.cl > .4 ? null : named(Labels.at(x, y, 2));

    if (nm && (nm.k !== 'h' || S.sel && !Labels.at(x, y, 2).startsWith('s'))) return nm;
    let b = null;
    const near = (id, k, p, o) => {
      if (!o.on || S.cl > .4) return;
      const d = Math.hypot(o.sx - x, o.sy - y), r = Math.max(o.sr, 13) + 6;

      if (d < r && (!b || d / r - o.sr * .002 < b.v)) b = { v: d / r - o.sr * .002, k, p, own: d <= o.sr };
    };

    PL.forEach(p => near(0, 't', p, POS[p]));

    if (S.mode === 'b') PL.forEach(p => near(0, 'n', p, SEAL[p]));

    if (b && (!nm || b.own)) return b;

    if (nm) return nm;

    if (S.cl > .4) return null;

    if (S.kk < .5) {
      const n = Nak.at(x, y);

      if (n) return { k: 'q', n };
    }

    if (S.eS && Math.hypot(S.eS.x - x, S.eS.y - y) < S.eS.r + 4) return { k: 'e' };
    let sw = null;

    /* beside a sign's word the panel under the finger decides; the word only where there is no panel */
    if (m) {
      const i = Labels.at(x, y, m), f = named(i);

      if (f && i[0] !== 's') return f;
      sw = f;
    }

    const n = V3((x / G.w) * 2 - 1, 1 - (y / G.h) * 2, .5).unproject(cam), o = cam.position.clone(), d = n.sub(o).normalize();

    if (S.kk > .5) {
      const t = -o.z / d.z;

      if (t < 0) return sw;
      const X = (o.x + d.x * t) / SC + 200, Y = 200 - (o.y + d.y * t) / SC;

      for (let h = 1; h <= 12; h++) if (kbDepth(h, X, Y) > 0) return { k: 'h', s: Wheel.house(h).s, h };

      return sw;
    }

    const A = d.x * d.x + d.z * d.z, B = o.x * d.x + o.z * d.z, Q = o.x * o.x + o.z * o.z - RR * RR, D = B * B - A * Q;

    if (D < 0) return sw;

    for (const t of [(-B - Math.sqrt(D)) / A, (-B + Math.sqrt(D)) / A]) {
      if (t <= 0) continue;
      const Y = o.y + d.y * t;

      if (Y > HH + 1 && Y < HH + 9) return { k: 'q', n: nakN(Math.atan2(-(o.z + d.z * t), o.x + d.x * t) / DEG) };

      if (Math.abs(Y) < HH + 1.01) {
        const l = AST.wrap(Math.atan2(-(o.z + d.z * t), o.x + d.x * t) / DEG), s = Math.floor(l / 30) + 1;

        return { k: 'h', s, h: hFrom(LAG, s) };
      }
    }

    return sw;
  }

  function hands() {
    const cv = document.getElementById('cv'), P = new Map();
    let moved = 0, pinch = 0, x0 = 0, y0 = 0;

    /* a finger trembles: up to here it is a touch, beyond it a drag */
    const slack = e => e.pointerType === 'touch' ? 11 : 5;
    const turn = (dx, dy) => {
      const c = aim.c, k = aim.k, s = aim.s;

      if (S.close && S.gv < .5) {
        App.nearA.yaw -= dx * .0062;
        App.nearA.pit = clamp(App.nearA.pit + dy * .0055, -1.35, 1.35);
      } else if (S.view === 'k') {
        k.yaw = clamp(k.yaw - dx * .0052, -1.15, 1.15);
        k.pit = clamp(k.pit + dy * .0052, -1.0, 1.0);
      } else if (S.view === 'c') {
        c.yaw -= dx * .0056;
        c.pit = clamp(c.pit + dy * .0050, -1.2, 1.35);
      } else {
        S.follow = false;
        const f = cam.fov / G.h;
        s.az -= dx * f * 1.15;
        s.alt = clamp(s.alt + dy * f * 1.15, -80, 88);
      }
    };

    /* in the ring one comes nearer to what lies under the pointer (a nakshatra, a sign, a graha), and going back leads to the middle again */
    /* while one goes on turning the wheel at the same place, the goal stays the same */
    let aimed = null;
    const goal = (x, y) => {
      const n = performance.now();

      if (aimed && n - aimed.t < 800 && Math.hypot(x - aimed.x, y - aimed.y) < 40) {
        aimed.t = n;
        return aimed;
      }

      const h = pickAt(x, y), r = V3((x / G.w) * 2 - 1, 1 - (y / G.h) * 2, .5).unproject(cam), o = cam.position, d = r.sub(o).normalize(), on = t => V3(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t);
      let w = null, m = 1;

      if (h && (h.k === 't' || h.k === 'n'))
        w = (h.k === 't' ? POS : SEAL)[h.p].w.clone();
      else if (h && h.k === 'q') {
        const l = (h.n - .5) * Nak.NQ * DEG;
        w = V3(Math.cos(l) * RR, Nak.SY - 3.4, -Math.sin(l) * RR);

        /* a nakshatra comes to the middle */
        m = 2;
      } else {
        const A = d.x * d.x + d.z * d.z, B = o.x * d.x + o.z * d.z, D = B * B - A * (o.x * o.x + o.z * o.z - RR * RR);

        if (h && h.k === 'h' && D > 0) for (const t of [(-B - Math.sqrt(D)) / A, (-B + Math.sqrt(D)) / A]) if (!w && t > 0 && Math.abs(o.y + d.y * t) < HH + 2)
          w = on(t);

        if (!w) {
          const t = -o.y / d.y;

          if (t > 0 && Math.hypot(o.x + d.x * t, o.z + d.z * t) < RR) w = on(t);
        }
      }

      return aimed = w ? { w, m, x, y, t: n } : null;
    };

    const near3 = (f, x, y) => {
      const c = aim.c, z = clamp(c.z * f, .12, 2.3), r = z / c.z, g = r < 1 && x != null ? goal(x, y) : null;

      if (g) {
        const m = Math.min(1, (1 - r) * g.m);
        c.tx += (g.w.x - c.tx) * m;
        c.ty += (g.w.y - c.ty) * m;
        c.tz += (g.w.z - c.tz) * m;
      } else if (r > 1) {
        const k = c.z >= 1 ? 0 : clamp((1 - z) / (1 - c.z));
        c.tx *= k;
        c.tz *= k;
        c.ty = -5 + (c.ty + 5) * k;
      }

      c.z = z;
    };

    const near2 = (f, x, y) => {
      const k = aim.k, z = clamp(k.z * f, .30, 1.9), r = z / k.z;

      if (r < 1 && x != null) {
        const n = V3((x / G.w) * 2 - 1, 1 - (y / G.h) * 2, .5).unproject(cam), o = cam.position, d = n.sub(o).normalize(), t = -o.z / d.z;

        if (t > 0) {
          const l = 200 * SC;
          k.tx += (clamp(o.x + d.x * t, -l, l) - k.tx) * (1 - r);
          k.ty += (clamp(o.y + d.y * t, -l, l) - k.ty) * (1 - r);
        }
      } else if (r > 1) {
        const m = k.z >= 1 ? 0 : clamp((1 - z) / (1 - k.z));
        k.tx *= m;
        k.ty *= m;
      }

      k.z = z;
    };

    const zoom = (f, x, y) => {
      const c = aim.c, k = aim.k, s = aim.s;

      if (S.close)
        App.nearA.z = clamp(App.nearA.z * f, .55, 2.4);
      else if (S.view === 'k')
        near2(f, x, y);
      else if (S.view === 'c') near3(f, x, y); else s.fov = clamp(s.fov * f, 16, 96);
    };

    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId);
      P.set(e.pointerId, [e.clientX, e.clientY]);
      moved = P.size > 1 ? 999 : 0;
      x0 = e.clientX;
      y0 = e.clientY;
      S.drag = true;

      if (S.intro || S.earth) stopTour();
    });

    cv.addEventListener('pointermove', e => {
      const a = P.get(e.pointerId);

      if (!a) {
        if (e.pointerType === 'mouse') {
          const h = pickAt(e.clientX, e.clientY);
          S.hov = h;
          cv.style.cursor = h ? 'pointer' : 'grab';
        }

        return;
      }

      const dx = e.clientX - a[0], dy = e.clientY - a[1];
      moved = Math.max(moved, Math.hypot(e.clientX - x0, e.clientY - y0));
      a[0] = e.clientX;
      a[1] = e.clientY;

      if (P.size === 2) {
        const v = [...P.values()], d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]);

        if (pinch) zoom(clamp(pinch / d, .8, 1.25), (v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2);
        pinch = d;
      } else if (moved > slack(e)) {
        stopTour();
        turn(dx, dy);
      }
    });

    /* the choice is made with the click, not when the finger leaves: else on a phone the panel opens under the finger and the rest of the same touch presses its × ; a long press sends no click, so it is taken a moment later */
    let tap = null;
    const take = () => {
      const t = tap;
      tap = null;

      if (!t || S.close) return;
      const h = pickAt(t.x, t.y, t.m);

      if (!h)
        clear();
      else if (h.k === 'e')
        view('s');
      else if (h.k === 'h') pickHouse(h.h); else if (h.k === 'q') pickNak(h.n); else pickBody(h.k, h.p);
    };

    cv.addEventListener('click', take);
    const up = e => {
      if (!P.has(e.pointerId)) return;
      P.delete(e.pointerId);
      pinch = 0;

      if (!P.size) S.drag = false;

      if (e.type === 'pointerup' && moved <= slack(e) && !P.size) {
        const t = tap = { x: e.clientX, y: e.clientY, m: e.pointerType === 'touch' ? 9 : 0 };
        setTimeout(() => {
          if (tap === t) take();
        }, 360);
      }
    };

    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => {
      S.hov = null;
    });

    cv.addEventListener('wheel', e => {
      e.preventDefault();
      stopTour();
      zoom(Math.exp(clamp(e.deltaY * (e.ctrlKey ? .010 : .0014), -.25, .25)), e.clientX, e.clientY);
    }, { passive: false });

    cv.addEventListener('dblclick', e => {
      const h = pickAt(e.clientX, e.clientY);

      if (h && (h.k === 't' || h.k === 'n') || S.close) return;
      aim.k.yaw = 0;
      aim.k.pit = .05;
      aim.k.z = 1;
      aim.k.tx = aim.k.ty = 0;
      aim.c.z = 1;
      aim.c.pit = .46;

      if (!S.sel && !S.house && !S.nak) {
        aim.c.tx = aim.c.tz = 0;
        aim.c.ty = -5;
      }

      aim.s.fov = 60;
    });

    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key, btn = e.target.tagName === 'BUTTON';

      if (k === 'Escape') {
        if (S.intro) return stopTour();

        if (S.tour) return stopTour();

        if (S.close) return look(false);

        if (S.sel || S.house || S.nak) return clear();

        if (openL) return left(null);
      } else if (k === '/') {
        e.preventDefault();

        if (openL === 'place') qs('#lp-i', root).focus(); else left('place');
      } else if ('nN'.includes(k)) {
        e.preventDefault();
        left('me');
      } else if ('123'.includes(k) && k)
        view('kcs'['123'.indexOf(k)]);
      else if ('jJ'.includes(k))
        mode('n');
      else if ('gG'.includes(k))
        mode('g');
      else if ('dD'.includes(k))
        mode('b');
      else if ('lL'.includes(k))
        from('l');
      else if ('mM'.includes(k))
        from('m');
      else if (k === ' ' && !btn) {
        e.preventDefault();

        if (S.mode !== 'n') E['b-play'].click();
      } else if (k === '+' || k === '=')
        zoom(.88);
      else if (k === '-')
        zoom(1.14);
      else if (k.startsWith('Arrow') && !/radio|slider/.test(e.target.getAttribute('role') || '')) {
        e.preventDefault();
        turn(k === 'ArrowLeft' ? 26 : k === 'ArrowRight' ? -26 : 0, k === 'ArrowUp' ? 20 : k === 'ArrowDown' ? -20 : 0);
      } else if (k === '[' || k === ']') {
        const i = S.sel ? PL.indexOf(S.sel.p) : -1, n = (i + (k === ']' ? 1 : 8) + 9) % 9;
        pickBody('t', PL[i < 0 && k === '[' ? 8 : n]);
      }
    });

    root.addEventListener('pointerdown', e => {
      held = !!e.target.closest('#p-info');
    });

    const free = () => setTimeout(() => {
      held = false;
    }, 80);

    addEventListener('pointerup', free);
    addEventListener('pointercancel', free);
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'), p = e.target.closest('[data-pick]'), f = e.target.closest('[data-f]'), h = e.target.closest('.dr[data-h]'), nk = e.target.closest('[data-nak]');
      const c = e.target.closest('[data-home],[data-here],[data-go],[data-open],[data-edit],[data-del],[data-new],[data-lang]'), D = c && c.dataset;

      if (c) {
        if (D.lang)
          setLang(D.lang);
        else if (D.home)
          toPlace(People.home(C.x));
        else if (D.here)
          qs('#lp [data-gps]', root).click();
        else if (D.go)
          toPlace(chips[+D.go]);
        else if (D.open) {
          left(null);
          openOne(D.open);
        } else if (D.new || D.edit) {
          Forms.edit(D.edit ? People.find(D.edit) : null);
          wide = true;
          openL = null;
          left('me');
        } else if (D.sure) {
          const id = D.del, was = C.x.id === id;
          People.remove(id);

          if (was) openOne('ex');
          left('me', true);
          qs('#p-left .x', root).focus();
        } else {
          D.sure = '1';
          c.innerHTML = `<span>${q('Delete?', 'हटाएँ?', 'કાઢી નાખું?')}</span>`;
          setTimeout(() => {
            if (document.body.contains(c)) {
              delete c.dataset.sure;
              c.innerHTML = ic('bin');
            }
          }, 4000);
        }
      } else if (a) {
        const k = a.dataset.a;

        if (k === 'x')
          clear();
        else if (k === 'near') {
          stopTour(true);
          look(!S.close);
        } else if (k === 'me')
          left('me');
        else if (k === 'place')
          left('place');
        else if (k === 'live') {
          cta(false);
          mode('g');
          view('c');
        } else if (k === 'cx') {
          store.set('cta', 0);
          cta(false);
          hint();
        } else
          left(null);
      } else if (p) {
        const v = p.dataset.pick;
        pickBody(v[0], v.slice(1));

        if (phone() && openL) left(null);
      } else if (h)
        pickHouse(+h.dataset.h);
      else if (nk)
        pickNak(+nk.dataset.nak);
      else if (f) {
        const [i, j] = f.dataset.f.split('.').map(Number), g = GROUPS[i], x = g.o[j], on = f.getAttribute('aria-pressed') === 'true';
        noF();
        GROUPS.forEach((z, n) => {
          qs('#nf-' + n, root).textContent = T(z.src);
        });

        if (!on) {
          if (S.sel || S.house || S.nak) clear();
          f.setAttribute('aria-pressed', 'true');

          if (x.q) {
            S.nf = new Set(Array.from({ length: 27 }, (_, z) => z + 1).filter(x.q));

            if (S.view === 'k') view('c', true);
          } else S.lit = i ? 'lit' : 'e' + j, S.filter = new Set(Array.from({
            length: 12
          }, (_, z) => z + 1).filter(s => x.f ? x.f(s) : x.h.includes(hFrom(LAG, s))));

          qs('#nf-' + i, root).textContent = T(x.d) + ' (' + T(g.src) + ')';
        }
      }
    });

    root.addEventListener('pointerover', e => {
      const b = e.target.closest('[data-belt]');
      S.hotBelt = b ? +b.dataset.belt : null;
    });

    root.addEventListener('focusin', e => {
      const b = e.target.closest('[data-belt]');
      S.hotBelt = b ? +b.dataset.belt : null;
    });

    /* arrow keys inside a group of choices */
    root.addEventListener('keydown', e => {
      const b = e.target.closest('[role=radio]');

      if (!b || !/Arrow/.test(e.key)) return;
      e.preventDefault();
      const a = qsa('[role=radio]', b.parentNode), i = a.indexOf(b), n = a[(i + (/Right|Down/.test(e.key) ? 1 : a.length - 1)) % a.length];
      const v = n.dataset.v, id = b.closest('[id]').id;
      n.click();
      const z = document.getElementById(id);
      const m = z && qs(`[data-v="${v}"]`, z);

      if (m) m.focus();
    });
  }

  let a10 = 0, a2 = 0;

  return {
    build() {
      S.figs = store.get('figs', true);
      S.trails = store.get('trails', true);
      S.sway = store.get('sway', true);
      const k = store.get('q', 'a');

      if (k !== 'a') {
        S.auto = false;
        S.q = +k;
      }

      shell();
      hands();
    },

    start() {
      measure();

      if (/[?&]nointro/.test(location.search))
        hint();
      else if (!calm() && !store.get('seen', 0)) intro(); else if (wants()) cta(true); else hint();
    },

    sync(x) {
      if (!E['p-info']) return;

      if (x && S.ready) {
        fresh();

        if (openL === 'list') list();
      }
    },

    tick(now) {
      const run = !S.live && S.play && Math.abs(S.rate) > 1;

      if (now - a10 > 95) {
        a10 = now;
        clock();
        live();

        if (run) fresh();
      }

      if (now - a2 > 430) {
        a2 = now;
        list();

        if (LK !== lifeKey()) life(); else lifeTxt();

        if (!run) fresh();
      }

      if (S.tour) {
        const t = S.tour;

        if (now > t.t) {
          t.i++;
          const n = t.i >> 1, far = t.i & 1;
          t.t = now + (far ? 6200 : 5200);

          if (n >= 9) {
            stopTour();
            clear();
          } else if (far)
            look(false);
          else {
            S.close = false;
            S.sel = { layer: layerOf(), p: PL[n] };
            S.house = S.nak = 0;
            S.hotBelt = null;
            panel(true);
            frameSel();
            look(true);
          }
        }
      }
    },

    walls,
    measure,
    pickBody,
    pickHouse,
    pickNak,
    clear,
    crossed,
    mode,
    from,
    view,
    jump,
    now,
    left,
    rate,
    setLang,
    intro,
    endIntro,
    tour,
    altaz,
    until,
    pickAt,
    toPlace,
    openOne,
    born,
    cta,
    noGL(e) {
      const l = document.getElementById('load');

      if (l) l.innerHTML = `<div><b>${q('This browser cannot draw in 3D', 'यह ब्राउज़र 3D नहीं बना पा रहा', 'આ બ્રાઉઝર 3D બનાવી શકતું નથી')}</b><span>${q(
  'WebGL 2 is needed. Open the page in Chrome, Edge or Safari, and switch hardware acceleration on.',
  'WebGL 2 चाहिए। पेज Chrome, Edge या Safari में खोलें और "hardware acceleration" चालू रखें।',
  'WebGL 2 જોઈએ. પેજ Chrome, Edge અથવા Safari માં ખોલો અને "hardware acceleration" ચાલુ રાખો.'
)}</span></div>`;
    }
  };
})();
