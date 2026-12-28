/* ═══════════════════════════════════════════════════════════════
   Two things to fill in: the field in which a place is looked for,
   and the form for a birth.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Forms = (() => {
  const q = (en, hi, gu) => T(L3(en, hi, gu));

  /* a piece of the Earth with a pin; only to see that the place is the right one */
  function map(cv, p, birth) {
    const w = cv.clientWidth || 290, h = cv.clientHeight || 116, d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    const x = cv.getContext('2d'), I = EARTH_IMG, W = I.naturalWidth, H = I.naturalHeight;

    if (!W) return;
    x.setTransform(d, 0, 0, d, 0, 0);
    const span = 58, k = w / span, la = clamp(p.lat, -90 + h / k / 2, 90 - h / k / 2), X = l => w / 2 + AST.w180(l - p.lon) * k, Y = b => h / 2 - (b - la) * k, x0 = X(-180);
    x.imageSmoothingQuality = 'high';

    for (const pass of [0, 1]) {
      x.globalCompositeOperation = pass ? 'lighter' : 'source-over';
      x.globalAlpha = pass ? .75 : 1;

      for (const o of [-360, 0, 360]) x.drawImage(I, 0, 0, W, H, x0 + o * k, Y(90), 360 * k, 180 * k);
    }

    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.strokeStyle = 'rgba(190,205,255,.16)';
    x.lineWidth = 1;
    x.beginPath();

    for (let l = -180; l < 180; l += 10) {
      const a = X(l);

      if (a > 0 && a < w) {
        x.moveTo(a, 0);
        x.lineTo(a, h);
      }
    }

    for (let b = -80; b < 90; b += 10) {
      const a = Y(b);

      if (a > 0 && a < h) {
        x.moveTo(0, a);
        x.lineTo(w, a);
      }
    }

    x.stroke();
    x.fillStyle = 'rgba(255,236,190,.62)';
    Places.LIST.forEach(c => {
      const a = X(c.lon), b = Y(c.lat);

      if (a > 0 && a < w && b > 0 && b < h && Places.far(c, p) > .3) {
        x.beginPath();
        x.arc(a, b, 1.1, 0, 7);
        x.fill();
      }
    });

    const a = X(p.lon), b = Y(p.lat);
    x.fillStyle = birth ? '#ffc65c' : '#7fe3ff';
    x.strokeStyle = 'rgba(2,3,10,.9)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(a, b);
    x.bezierCurveTo(a - 3, b - 6, a - 8, b - 10, a - 8, b - 16);
    x.arc(a, b - 16, 8, Math.PI, 0);
    x.bezierCurveTo(a + 8, b - 10, a + 3, b - 6, a, b);
    x.fill();
    x.stroke();
    x.fillStyle = '#0a1024';
    x.beginPath();
    x.arc(a, b - 16, 3, 0, 7);
    x.fill();
  }

  /* ── the field for a place ── o: id, label, value, birth, t() = the moment whose clock is shown, pick(place), leave() */
  function finder(host, o) {
    const id = o.id;
    let val = o.value || null, list = [], act = -1, run = 0, timer = 0;
    host.innerHTML = `<label class="fl" for="${id}-i">${o.label}</label><div class="fi">${icon('search')}<input id="${id}-i" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-l" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${q('City, village or Maps link', 'शहर, गाँव या Maps link', 'શહેર, ગામ અથવા Maps link')}"><button type="button" class="ib" data-gps aria-label="${q('Use my location', 'मेरी अभी की जगह', 'મારી હાલની જગ્યા')}" title="${q('Use my location', 'मेरी अभी की जगह', 'મારી હાલની જગ્યા')}">${icon('aim')}</button></div>
      <ul class="fr" id="${id}-l" role="listbox" aria-label="${q('Places found', 'मिली हुई जगहें', 'મળેલી જગ્યાઓ')}" hidden></ul><p class="fs" id="${id}-s" role="status" hidden></p><div class="fm" id="${id}-m" hidden></div>`;

    const E = k => document.getElementById(id + '-' + k), I = E('i'), U = E('l'), M = E('m');
    const say = (t, c) => {
      const s = E('s');

      if (!s) return;
      s.hidden = !t;
      s.className = 'fs ' + (c || '');
      s.innerHTML = t || '';
    };

    const open = on => {
      U.hidden = !on;
      I.setAttribute('aria-expanded', String(on));

      if (!on) {
        act = -1;
        I.removeAttribute('aria-activedescendant');
      }

      if (o.grown) o.grown();
    };

    const show = () => {
      U.innerHTML = list.map(
        (p, i) => `<li role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${i === act}">${icon('pin')}<span><b>${esc(T(p.n))}</b><i>${esc(Places.under(p) || Places.numbers(p))}</i></span></li>`
      ).join('');

      open(list.length > 0);

      if (act > -1)
        I.setAttribute('aria-activedescendant', id + '-o' + act);
      else
        I.removeAttribute('aria-activedescendant');
    };

    const card = () => {
      if (!val || !document.body.contains(M)) {
        M.hidden = true;
        return;
      }

      const z = zoneOf(val);
      M.hidden = false;
      M.innerHTML = `<canvas aria-hidden="true"></canvas><div><b>${esc(T(val.n))}</b><span>${esc(Places.under(val))}</span><span>${val.bare ? '' : esc(Places.numbers(val)) + ' · '}${tzName(o.t ? o.t() : Date.now(), z)}</span><a href="${esc(Places.gmap(val))}" target="_blank" rel="noopener noreferrer">${q('Look at it in Google Maps', 'Google Maps में देख लें', 'Google Maps માં જોઈ લો')} ${icon('out')}</a></div>`;
      map(M.firstChild, val, o.birth);
    };

    async function take(p) {
      run++;
      clearTimeout(timer);
      open(false);

      if (!p.z) {
        say(q('Finding its clock…', 'वहाँ की घड़ी देख रहे हैं…', 'ત્યાંની ઘડિયાળ જોઈએ છીએ…'));
        p = await Places.whole(p);
      }

      val = { lat: p.lat, lon: p.lon, n: p.n, st: p.st || null, cc: p.cc || '', z: p.z };

      for (const k of ['off', 'bare']) if (p[k] != null) val[k] = p[k];

      if (!document.body.contains(I)) return;
      I.value = o.blank ? '' : T(val.n);
      first = true;
      say(p.guess ? q(
        'The clock of this place is a guess from the nearest city. Please check it.',
        'इस जगह की घड़ी पास के शहर से मानी है। एक बार जाँच लें।',
        'આ જગ્યાની ઘડિયાળ નજીકના શહેર પરથી માની છે. એક વાર ચકાસી લો.'
      ) : '', 'warn');

      card();
      o.pick(val, true);
    }

    async function spot(r) {
      const me = ++run;
      say(q('Reading the place…', 'जगह पढ़ रहे हैं…', 'જગ્યા વાંચીએ છીએ…'));
      open(false);
      const p = await Places.spot(r.lat, r.lon, r.name);

      if (me === run) take(p);
    }

    /* what was typed or pasted; now = do not wait for more letters */
    function look(now, pasted) {
      clearTimeout(timer);
      const s = I.value.trim(), r = Places.read(s);
      act = -1;
      const me = ++run;

      if (!s) {
        list = [];
        show();
        say('');
        return;
      }

      if (r && r.short) {
        list = [];
        show();

        return say(q(
          'A short link cannot be read from here. Open it, then copy the long address from the address bar; or press long on the spot in the map and copy the two numbers.',
          'छोटा link यहाँ से नहीं पढ़ा जा सकता। उसे खोलें और ऊपर address bar से लंबा link copy करें; या नक्शे में जगह को देर तक दबाकर दो नंबर copy करें।',
          'ટૂંકી link અહીંથી વાંચી શકાતી નથી. તેને ખોલીને ઉપરના address bar માંથી લાંબી link copy કરો; અથવા નકશામાં જગ્યાને લાંબું દબાવી બે આંકડા copy કરો.'
        ), 'warn');
      }

      if (r && r.lat != null) {
        if (pasted || now || /^(http|geo)/i.test(s)) return void spot(r);
        list = [];
        show();
        return say(q('Press Enter to take this spot.', 'इस जगह को लेने के लिए Enter दबाएँ।', 'આ જગ્યા લેવા Enter દબાવો.'));
      }

      const w = r && r.name || s, mine = Places.here(w);
      list = mine;
      show();

      if (Places.plain(w).length < 2) return say('');
      say(mine.length ? '' : q('Searching…', 'खोज रहे हैं…', 'શોધીએ છીએ…'));
      timer = setTimeout(async () => {
        try {
          const net = await Places.there(w);

          if (me !== run) return;
          const was = act > -1 ? list[act] : null;
          list = Places.merge(mine, net);
          act = was ? list.indexOf(was) : -1;
          show();
          say(list.length ? '' : q(
            'Nothing found. Try the nearest bigger town, another spelling, or a Google Maps link.',
            'कुछ नहीं मिला। पास का बड़ा शहर, दूसरी spelling या Google Maps का link डालकर देखें।',
            'કંઈ મળ્યું નહીં. નજીકનું મોટું શહેર, બીજી spelling અથવા Google Maps ની link નાખી જુઓ.'
          ));
        } catch (e) {
          if (me !== run) return;
          say(q(
            'No internet: only the cities of this page can be found, or type the two numbers of the place.',
            'इंटरनेट नहीं मिला: अभी सिर्फ़ इस page के शहर मिलेंगे, या जगह के दो नंबर (latitude, longitude) डालें।',
            'ઇન્ટરનેટ મળ્યું નહીં: હમણાં ફક્ત આ page નાં શહેરો મળશે, અથવા જગ્યાના બે આંકડા (latitude, longitude) નાખો.'
          ), 'warn');
        }
      }, now ? 0 : 320);
    }

    I.addEventListener('input', e => {
      if (val) {
        val = null;
        M.hidden = true;
        o.pick(null);
      }

      look(false, e.inputType === 'insertFromPaste');
    });

    I.addEventListener('focus', () => {
      if (val) I.select();
    });

    /* as in the address bar of a browser: the first press takes the whole name, and what is typed then replaces it; a second press puts the mark between the letters */
    let first = true;
    I.addEventListener('blur', () => {
      first = true;
    });

    I.addEventListener('click', () => {
      if (val && first && I.selectionStart === I.selectionEnd) I.setSelectionRange(0, I.value.length);
      first = false;
    });

    I.addEventListener('keydown', e => {
      const n = list.length, on = !U.hidden;

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!n) return;
        e.preventDefault();
        act = (act + (e.key === 'ArrowDown' ? 1 : n)) % n;

        if (act < 0) act = n - 1;
        show();
        const el = document.getElementById(id + '-o' + act);

        if (el) el.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();

        if (on && n) take(list[Math.max(0, act)]); else if (!val) look(true);
      } else if (e.key === 'Escape') {
        e.stopPropagation();

        if (on) open(false); else if (o.leave) o.leave();
      }
    });

    U.addEventListener('pointerdown', e => e.preventDefault());
    U.addEventListener('click', e => {
      const l = e.target.closest('li');

      if (l) take(list[+l.dataset.i]);
    });

    host.querySelector('[data-gps]').addEventListener('click', () => {
      if (!navigator.geolocation)
        return say(q('This browser does not tell the place.', 'यह ब्राउज़र जगह नहीं बताता।', 'આ બ્રાઉઝર જગ્યા જણાવતું નથી.'), 'warn');

      const me = ++run;
      say(q('Asking the browser for your place…', 'ब्राउज़र से आपकी जगह पूछ रहे हैं…', 'બ્રાઉઝરને તમારી જગ્યા પૂછીએ છીએ…'));
      navigator.geolocation.getCurrentPosition(g => {
        if (me === run) spot({ lat: g.coords.latitude, lon: g.coords.longitude });
      }, () => {
        if (me === run) say(q(
          'The place was not given. Type the name of your city.',
          'जगह नहीं मिली। अपने शहर का नाम लिख दें।',
          'જગ્યા મળી નહીં. તમારા શહેરનું નામ લખો.'
        ), 'warn');
      }, { maximumAge: 6e5, timeout: 12e3 });
    });

    if (val) {
      if (!o.blank) I.value = T(val.n);
      card();
    }

    return {
      get value() {
        return val;
      },

      focus() {
        I.focus({ preventScroll: true });
      },

      card,
      typed: () => I.value.trim(),
      find: () => look(true)
    };
  }

  /* ── the form for a birth ── what is being written is kept while the panel is closed or the language changes */
  const none = () => ({
    id: null,
    name: '',
    d: '',
    m: 0,
    y: '',
    h: '',
    mi: '',
    ap: 'AM',
    nt: false,
    at: null,
    off: null,
    keep: true
  });

  let F = none();
  const MONTHS = () => Array.from({
    length: 12
  }, (_, i) => new Date(Date.UTC(2020, i, 15)).toLocaleDateString(loc(), { month: 'long', timeZone: 'UTC' }));

  const num = s => {
    const v = String(s).replace(/[०-९૦-૯]/g, c => String((c.charCodeAt(0) & 15) - 6)).trim();
    return /^\d+$/.test(v) ? +v : NaN;
  };

  /* "+5:30", "5.5", "-3", "UTC+05:45" → minutes */
  function offset(s) {
    const m = /^\s*(?:UTC|GMT)?\s*([+−-])?\s*(\d{1,2})(?:(?::|h)(\d{1,2})(?::(\d{1,2}))?|(\.\d+))?\s*$/i.exec(String(s));

    if (!m) return null;
    const v = (+m[2] + (+m[3] || 0) / 60 + (+m[4] || 0) / 3600 + (+m[5] || 0)) * 60 * (m[1] && m[1] !== '+' ? -1 : 1);
    return Math.abs(v) <= 960 ? v : null;
  }

  /* what is written so far: a moment, or what is still missing (the field and the words for it) */
  function check() {
    const d = num(F.d), y = num(F.y);
    let h = num(F.h), mi = F.mi === '' && F.h !== '' ? 0 : num(F.mi);
    const no = (f, en, hi, gu) => ({ f, t: q(en, hi, gu) });

    if (!(d >= 1 && d <= 31))
      return no('d', 'Which day of the month?', 'तारीख़ का दिन लिखें (1 से 31)।', 'તારીખનો દિવસ લખો (1 થી 31).');

    if (!F.m) return no('m', 'Which month?', 'महीना चुनें।', 'મહિનો પસંદ કરો.');

    if (!(y >= 1800 && y <= 2100))
      return no('y', 'The year, from 1800 to 2100.', 'साल लिखें, 1800 से 2100 तक।', 'વર્ષ લખો, 1800 થી 2100 સુધી.');

    if (d > new Date(Date.UTC(y, F.m, 0)).getUTCDate())
      return no('d', 'This month does not have that many days.', 'इस महीने में इतने दिन नहीं होते।', 'આ મહિનામાં આટલા દિવસ નથી હોતા.');

    if (F.nt) {
      h = 12;
      mi = 0;
    } else {
      if (!(h >= 0 && h <= 23)) return no(
        'h',
        'The hour of birth, 1 to 12, or 0 to 23.',
        'जन्म का घंटा लिखें, 1 से 12, या 0 से 23।',
        'જન્મનો કલાક લખો, 1 થી 12, અથવા 0 થી 23.'
      );

      if (!(mi >= 0 && mi <= 59)) return no('mi', 'Minutes from 0 to 59.', 'मिनट 0 से 59 तक।', 'મિનિટ 0 થી 59 સુધી.');

      if (h >= 1 && h <= 12) h = h % 12 + (F.ap === 'PM' ? 12 : 0);
    }

    if (!F.at)
      return no('p', 'Choose the place from the list.', 'जगह लिखकर नीचे की सूची से चुनें।', 'જગ્યા લખીને નીચેની યાદીમાંથી પસંદ કરો.');

    const at = Object.assign({}, F.at);

    if (F.off != null) at.off = F.off;
    const t = tzMoment(y, F.m, d, h, mi, zoneOf(at));

    if (t < T_MIN || t > T_MAX)
      return no('y', 'The year, from 1800 to 2100.', 'साल 1800 से 2100 के बीच होना चाहिए।', 'વર્ષ 1800 થી 2100 વચ્ચે હોવું જોઈએ.');

    return {
      x: Object.assign({
        id: F.id || 'c' + Date.now().toString(36),
        name: F.name.trim(),
        d: [y, F.m, d, h, mi],
        t,
        at
      }, F.nt ? { nt: 1 } : {})
    };
  }

  const part = h => h >= 4 && h < 12 ? q('in the morning', 'सुबह', 'સવારે') : h >= 12 && h < 16 ? q('in the afternoon', 'दोपहर', 'બપોરે') : h >= 16 && h < 20 ? q('in the evening', 'शाम', 'સાંજે') : q('at night', 'रात', 'રાત્રે');

  /* 15:00 → "दोपहर 3:00" */
  const spoken = (h, mi) => {
    const a = `${h % 12 || 12}:${String(mi).padStart(2, '0')}`;
    return lang === 'en' ? `${a} ${part(h)}` : `${part(h)} ${a}`;
  };

  function birth(host, o) {
    const M = MONTHS(), in2 = (k, ph, max) => `<input id="bf-${k}" type="text" inputmode="numeric" maxlength="${max}" autocomplete="off" placeholder="${ph}" aria-label="${ph}" value="${esc(F[k])}">`;
    host.innerHTML = `<form class="bf" novalidate><label class="fl" for="bf-name">${q('Name', 'नाम', 'નામ')} <i>${q('if you like', 'चाहें तो', 'ઇચ્છો તો')}</i></label><input id="bf-name" type="text" maxlength="40" autocomplete="off" spellcheck="false" value="${esc(F.name)}">
      <fieldset><legend class="fl">${q('Date of birth', 'जन्म की तारीख़', 'જન્મની તારીખ')}</legend><div class="f3">${in2('d', q('Day', 'दिन', 'દિવસ'), 2)}<select id="bf-m" aria-label="${q('Month', 'महीना', 'મહિનો')}"><option value="0">${q('Month', 'महीना', 'મહિનો')}</option>${M.map((m, i) => `<option value="${i + 1}" ${F.m === i + 1 ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>${in2('y', q('Year', 'साल', 'વર્ષ'), 4)}</div></fieldset>
      <fieldset><legend class="fl">${q('Time of birth', 'जन्म का समय', 'જન્મનો સમય')}</legend><div class="f3 tm">${in2('h', q('Hour', 'घंटा', 'કલાક'), 2)}<span aria-hidden="true">:</span>${in2('mi', q('Minute', 'मिनट', 'મિનિટ'), 2)}<div class="seg sm" id="bf-ap" role="radiogroup" aria-label="AM / PM">${['AM', 'PM'].map(a => `<button type="button" role="radio" data-v="${a}" aria-checked="${F.ap === a}"><span>${a}</span></button>`).join('')}</div></div>
        <label class="tg"><span>${q('I do not know the time', 'समय पता नहीं', 'સમય ખબર નથી')}</span><input type="checkbox" id="bf-nt" ${F.nt ? 'checked' : ''}></label><p class="fs warn" id="bf-ntw" ${F.nt ? '' : 'hidden'}>${q(
  'Then noon is taken: the planets are nearly right, but the lagna and the houses are not certain.',
  'तब दोपहर 12 बजे मानेंगे: ग्रह लगभग सही रहेंगे, पर लग्न और भाव पक्के नहीं।',
  'ત્યારે બપોરના 12 માનીશું: ગ્રહો લગભગ સાચા રહેશે, પણ લગ્ન અને ભાવ પાકા નહીં.'
)}</p></fieldset>
      <div id="bf-pl" class="fd"></div>
      <div class="bz" id="bf-z" hidden><span id="bf-zt"></span><button type="button" class="lk" id="bf-zb">${q('Change', 'बदलें', 'બદલો')}</button><div id="bf-zf" hidden><label class="fl" for="bf-o">${q('Ahead of UTC by', 'UTC से कितना आगे', 'UTC થી કેટલું આગળ')}</label><input id="bf-o" type="text" autocomplete="off" placeholder="+5:30" value=""><p class="fine">${q(
  'For old births: some cities kept a clock of their own. Change this only when you know it.',
  'पुराने जन्मों के लिए: कुछ शहर अपनी अलग घड़ी रखते थे। पक्का पता हो, तभी बदलें।',
  'જૂના જન્મો માટે: કેટલાંક શહેરો પોતાની અલગ ઘડિયાળ રાખતાં. પાકી ખબર હોય તો જ બદલો.'
)}</p></div></div>
      <p class="sum" id="bf-sum" aria-live="polite" hidden></p>
      <label class="tg"><span>${q('Remember it in this browser', 'इस ब्राउज़र में याद रखें', 'આ બ્રાઉઝરમાં યાદ રાખો')}</span><input type="checkbox" id="bf-k" ${F.keep ? 'checked' : ''}></label>
      <p class="fs risk" id="bf-e" role="alert" hidden></p><button type="submit" class="now go wide">${icon('spark')} ${F.id ? q('Save and show', 'सहेजें और दिखाएँ', 'સાચવો અને બતાવો') : q('Make the kundali', 'कुंडली बनाएँ', 'કુંડળી બનાવો')}</button>
      <p class="fine">${q(
  'Name, date and time stay in this browser; they are sent nowhere. Only the place you type goes to the free place search of Open-Meteo.',
  'नाम, तारीख़ और समय इसी ब्राउज़र में रहते हैं, कहीं भेजे नहीं जाते। सिर्फ़ जगह का लिखा हुआ नाम Open-Meteo की मुफ़्त खोज को जाता है।',
  'નામ, તારીખ અને સમય આ જ બ્રાઉઝરમાં રહે છે, ક્યાંય મોકલાતાં નથી. ફક્ત જગ્યાનું લખેલું નામ Open-Meteo ની મફત શોધને જાય છે.'
)}</p></form>`;

    const $ = k => document.getElementById('bf-' + k), form = host.firstElementChild;
    let told = false;
    const at = Object.assign({}, F.at || {});

    if (F.off != null && F.at) at.off = F.off;
    const P = finder($('pl'), {
      id: 'bf-p',
      label: q('Place of birth', 'जन्म की जगह', 'જન્મની જગ્યા'),
      value: F.at ? at : null,
      birth: true,
      t: () => {
        const c = check();
        return c.x ? c.x.t : Date.UTC(num(F.y) || 2000, 5, 1);
      },

      pick(p) {
        F.at = p ? Object.assign({}, p) : null;

        if (p && p.off != null && p.z === 'UTC') F.off = p.off; else if (p) F.off = null;
        live();
      },

      leave: o.leave,
      grown: o.grown
    });

    function live() {
      const c = check(), z = $('z');
      z.hidden = !F.at;

      if (F.at) {
        const t = c.x ? c.x.t : Date.UTC(num(F.y) >= 1800 && num(F.y) <= 2100 ? num(F.y) : 2000, (F.m || 6) - 1, 15), n = F.off != null ? F.off : F.at.z;
        $('zt').innerHTML = `${q('Clock there', 'वहाँ की घड़ी', 'ત્યાંની ઘડિયાળ')}: <b>${tzName(t, n)}</b>${F.off != null ? ` (${q('typed by hand', 'हाथ से डाली', 'હાથે નાખેલી')})` : ''}`;
      }

      const s = $('sum');
      s.hidden = !c.x;

      if (c.x) {
        const n = zoneOf(c.x.at);
        s.innerHTML = `${esc(tzWeek(c.x.t, n))}, ${esc(tzD(c.x.t, n, 'long'))}, ${F.nt ? q('time not known', 'समय पता नहीं', 'સમય ખબર નથી') : esc(spoken(c.x.d[3], c.x.d[4]))}<br>${esc(T(c.x.at.n))}`;
      }

      if (told && c.x) {
        $('e').hidden = true;
        ['d', 'm', 'y', 'h', 'mi'].forEach(k => $(k).removeAttribute('aria-invalid'));
      }

      const h = num(F.h), big = h === 0 || h > 12;
      qsa('#bf-ap button', host).forEach(b => {
        b.setAttribute('aria-checked', String(big && !F.nt ? b.dataset.v === (h >= 12 ? 'PM' : 'AM') : b.dataset.v === F.ap));
        b.disabled = big || F.nt;
      });

      $('h').disabled = $('mi').disabled = F.nt;
      $('ntw').hidden = !F.nt;
    }

    ['d', 'y', 'h', 'mi', 'name'].forEach(k => $(k).addEventListener('input', e => {
      F[k] = e.target.value;
      live();
    }));

    /* the hour is complete: on to the minutes, so 630 and 0630 can be typed in one go */
    $('h').addEventListener('input', e => {
      const v = e.target.value;

      if (e.inputType === 'insertText' && e.target.selectionStart === v.length && num(v) != null && (v.length === 2 || num(v) > 2)) {
        $('mi').focus();
        $('mi').select();
      }
    });

    $('m').addEventListener('change', e => {
      F.m = +e.target.value;
      live();
    });

    $('nt').addEventListener('change', e => {
      F.nt = e.target.checked;
      live();
    });

    $('k').addEventListener('change', e => {
      F.keep = e.target.checked;
    });

    $('ap').addEventListener('click', e => {
      const b = e.target.closest('button');

      if (b) {
        F.ap = b.dataset.v;
        live();
      }
    });

    $('zb').addEventListener('click', () => {
      const f = $('zf');
      f.hidden = !f.hidden;

      if (!f.hidden) {
        $('o').focus();
      } else {
        F.off = null;
        $('o').value = '';
        live();
      }

      $('zb').textContent = f.hidden ? q('Change', 'बदलें', 'બદલો') : q('Leave as it was', 'पहले जैसा', 'પહેલાં જેવું');
    });

    $('o').addEventListener('input', e => {
      const v = offset(e.target.value);
      F.off = v;
      e.target.setAttribute('aria-invalid', String(v == null && !!e.target.value.trim()));
      live();
    });

    form.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && o.leave) {
        e.stopPropagation();
        o.leave();
      }
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const c = check();
      told = true;

      if (c.x) {
        const x = People.save(c.x, F.keep);
        F = none();
        o.done(x);
        return;
      }

      const er = $('e');
      er.hidden = false;
      er.textContent = c.t;
      const f = c.f === 'p' ? document.getElementById('bf-p-i') : $(c.f);

      if (c.f === 'p' && P.typed()) P.find();

      if (f) {
        f.setAttribute('aria-invalid', 'true');
        f.focus();
      }
    });

    live();
    return P;
  }

  return {
    finder,
    birth,
    offset,
    spoken,
    part,
    /* write an old chart into the form again, or empty it */
    edit(x) {
      F = none();

      if (!x) return;
      const [y, m, d, h, mi] = x.d;
      Object.assign(F, {
        id: x.id,
        name: x.name || '',
        d: String(d),
        m,
        y: String(y),
        h: x.nt ? '' : String(h % 12 || 12),
        mi: x.nt ? '' : String(mi).padStart(2, '0'),
        ap: h >= 12 ? 'PM' : 'AM',
        nt: !!x.nt,
        at: x.at,
        off: x.at.off != null ? x.at.off : null,
        keep: People.kept(x)
      });
    },

    get editing() {
      return F.id;
    },

    get begun() {
      return !!(F.name || F.d || F.y || F.h || F.at);
    }
  };
})();
