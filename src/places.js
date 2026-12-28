/* ═══════════════════════════════════════════════════════════════
   Places: where somebody was born, or from where the sky of now is
   seen. A name is looked for in the list of this page first and then
   at Open-Meteo (its data: GeoNames). A link or a pair of numbers from
   Google Maps is read here. All that ever leaves this page is the
   typed name, or, for bare numbers, the spot rounded to a kilometre.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Places = (() => {
  const FIND = 'https://geocoding-api.open-meteo.com/v1/search', CLOCK = 'https://api.open-meteo.com/v1/forecast';

  /* ── zones ── some browsers know a zone only by its older name */
  const OLD = {
          'Asia/Kolkata': 'Asia/Calcutta',
          'Asia/Kathmandu': 'Asia/Katmandu',
          'Asia/Yangon': 'Asia/Rangoon',
          'Asia/Ho_Chi_Minh': 'Asia/Saigon',
          'Europe/Kyiv': 'Europe/Kiev',
          'America/Nuuk': 'America/Godthab',
          'America/Argentina/Buenos_Aires': 'America/Buenos_Aires',
          'Pacific/Kanton': 'Pacific/Enderbury',
          'Pacific/Chuuk': 'Pacific/Truk',
          'Pacific/Pohnpei': 'Pacific/Ponape',
          'Atlantic/Faroe': 'Atlantic/Faeroe'
        },
        KN = {};

  const knows = z => {
    if (KN[z] == null) try {
      new Intl.DateTimeFormat('en-GB', { timeZone: z });
      KN[z] = true;
    } catch (e) {
      KN[z] = false;
    }

    return KN[z];
  };

  const zone = z => typeof z !== 'string' || !z ? null : knows(z) ? z : OLD[z] && knows(OLD[z]) ? OLD[z] : null;

  /* ── one way of writing for all ── digits and Gujarati letters become their sisters, marks and gaps go */
  const digits = s => s.replace(/[०-९૦-૯]/g, c => String((c.charCodeAt(0) & 15) - 6));
  const deva = s => s.normalize('NFD').replace(/[\u0A81-\u0AE3]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180));
  const plain = s => deva(digits(String(s || ''))).toLowerCase().replace(/[\u0300-\u036f\u093c\u200b-\u200d]/g, '').replace(/ँ/g, 'ं').replace(/ळ/g, 'ल').replace(/[ङञणनम]्(?=[क-म])/g, 'ं').replace(/[\s.'’`\-_,()]+/g, '');

  /* the many ways to spell an Indian name in Latin letters, brought together: Jaypur, Jaipur; Vrundavan, Vrindavan; Dvarka, Dwarka */
  const soft = s => s.replace(/w/g, 'v').replace(/ph/g, 'f').replace(/([tdbgkjs])h/g, '$1').replace(/chh/g, 'ch').replace(/c(?!h)/g, 'k').replace(/q/g, 'k').replace(/z/g, 'j').replace(/ay(?![aeiou])/g, 'ai').replace(/y/g, 'i').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ru/g, 'ri').replace(/([bdfgjkmnptv])r(?=[^aeiou])/g, '$1ri').replace(/(.)\1+/g, '$1').replace(/a$/, '');

  /* a Devanagari word in Latin letters, likeliest spelling first; the inherent a is silent at the end and between two spoken vowels */
  const CO = {
          क: 'k',
          ख: 'kh',
          ग: 'g',
          घ: 'gh',
          ङ: 'n',
          च: 'ch',
          छ: 'chh',
          ज: 'j',
          झ: 'jh',
          ञ: 'n',
          ट: 't',
          ठ: 'th',
          ड: 'd',
          ढ: 'dh',
          ण: 'n',
          त: 't',
          थ: 'th',
          द: 'd',
          ध: 'dh',
          न: 'n',
          प: 'p',
          फ: 'ph',
          ब: 'b',
          भ: 'bh',
          म: 'm',
          य: 'y',
          र: 'r',
          ल: 'l',
          ळ: 'l',
          व: 'v',
          श: 'sh',
          ष: 'sh',
          स: 's',
          ह: 'h'
        },
        VO = {
          अ: 'a',
          आ: 'a',
          इ: 'i',
          ई: 'i',
          उ: 'u',
          ऊ: 'u',
          ऋ: 'ri',
          ऍ: 'e',
          ए: 'e',
          ऐ: 'ai',
          ऑ: 'o',
          ओ: 'o',
          औ: 'au'
        },
        MA = {
          'ा': 'a',
          'ि': 'i',
          'ी': 'i',
          'ु': 'u',
          'ू': 'u',
          'ृ': 'ri',
          'ॅ': 'e',
          'े': 'e',
          'ै': 'ai',
          'ॉ': 'o',
          'ो': 'o',
          'ौ': 'au'
        };

  function latin(text) {
    const word = w => {
      const S = [];
      let c = '';
      const a = [...w];

      for (let i = 0; i < a.length; i++) {
        const x = a[i], y = a[i + 1];

        if (CO[x]) {
          let k = x === 'व' && c ? 'w' : CO[x];

          if (y === '़') {
            k = { ज: 'z', फ: 'f', ड: 'r', ढ: 'rh' }[x] || k;
            i++;
          }

          c += k;
          const z = a[i + 1];

          if (z === '्') {
            i++;
            continue;
          }

          if (MA[z]) {
            S.push([c, MA[z]]);
            i++;
          } else
            S.push([c, '*']);

          c = '';
        } else if (VO[x])
          S.push(['', VO[x]]);
        else if (x === 'ं' || x === 'ँ') {
          const l = S[S.length - 1];

          if (l) l[2] = 'पफबभम'.includes(y) ? 'm' : 'n';
        } else if (x !== '्' && x !== 'ः') S.push([x, '']);
      }

      if (c) S.push([c, '']);
      const n = S.length, say = del => S.map((q, i) => q[0] + (q[1] === '*' ? (del.has(i) ? '' : 'a') : q[1]) + (q[2] || '')).join('');
      const last = n > 1 && S[n - 1][1] === '*' && !S[n - 1][2] ? [n - 1] : [],
            mid = order => {
              const d = new Set(last);
              order.forEach(i => {
                if (S[i][1] === '*' && !S[i][2] && S[i - 1][1] && !d.has(i - 1) && S[i + 1][1] && !d.has(i + 1))
                  d.add(i);
              });

              return say(d);
            };

      const idx = [...Array(Math.max(0, n - 2)).keys()].map(i => i + 1);
      return [mid(idx.slice().reverse()), mid(idx), say(new Set(last)), say(new Set())];
    };

    const W = deva(text).split(/\s+/).filter(Boolean).map(word);
    return W.length ? [...new Set([0, 1, 2, 3].map(k => W.map(w => w[k]).join(' ')))] : [];
  }

  /* ── the list of this page ── */
  const LIST = CITIES.map(c => {
    const k = [c[0], c[1], c[2]].concat((c[8] || '').split(',')).filter(Boolean).map(plain);

    return {
      n: L3(c[0], c[1], c[2]),
      cc: c[3],
      lat: c[4],
      lon: c[5],
      z: zone(ZONES[c[6]]) || 'UTC',
      st: c[7] < 0 ? null : L3(...STATES[c[7]]),
      k: [...new Set(k)],
      sf: [...new Set(k.filter(x => /^[a-z]/.test(x)).map(soft))]
    };
  });

  const country = cc => {
    try {
      return cc ? new Intl.DisplayNames([loc()], { type: 'region' }).of(cc) : '';
    } catch (e) {
      return cc || '';
    }
  };

  /* what is kept of a place: no more than is needed */
  const own = c => ({ lat: c.lat, lon: c.lon, n: c.n, st: c.st, cc: c.cc, z: c.z });
  const city = name => own(LIST.find(c => c.n.en === name));

  function here(q) {
    const p = plain(q.split(',')[0]);

    if (p.length < 2) return [];
    const f = /^[a-z]/.test(p) ? soft(p) : soft(plain(latin(q.split(',')[0])[0] || '')), o = [];
    LIST.forEach((c, i) => {
      let r = 9;

      for (const k of c.k) r = Math.min(r, k === p ? 0 : k.startsWith(p) ? 1 : p.length > 3 && k.includes(p) ? 3 : 9);

      if (r > 1 && f.length > 2) for (const k of c.sf)
        r = Math.min(r, k === f ? 1.5 : f.length > 3 && k.startsWith(f) ? 2 : 9);

      if (r < 9) o.push([r, i]);
    });

    return o.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 5).map(x => own(LIST[x[1]]));
  }

  /* ── the internet ── */
  async function get(url) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);

    try {
      const r = await fetch(url, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });

      if (!r.ok) throw new Error('HTTP ' + r.status);

      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }

  const memo = {};
  async function ask(name) {
    const k = lang + '|' + name;

    if (memo[k]) return memo[k];
    const j = await get(`${FIND}?name=${encodeURIComponent(name)}&count=20&language=${lang}&format=json`);

    return memo[k] = (j.results || []).filter(r => /^(PPL|ADM|PCL|ISL|RGN)/.test(r.feature_code || '')).map(r => ({
      lat: +r.latitude.toFixed(4),
      lon: +r.longitude.toFixed(4),
      n: r.name,
      st: /[?]/.test(r.admin1 || '') ? null : r.admin1 || null,
      cc: r.country_code || '',
      z: zone(r.timezone),
      tz: r.timezone,
      pop: r.population || 0,
      ppl: /^PPL/.test(r.feature_code)
    }));
  }

  /* in degrees: 1 is about 111 km */
  const far = (a, b) => Math.hypot(a.lat - b.lat, AST.w180(a.lon - b.lon) * Math.cos(a.lat * DEG));

  /* what is found for a typed name; the biggest places of just this name first, and Indian ones a little before others */
  async function there(q) {
    const head = q.split(',')[0].trim(), names = /[\u0900-\u097f\u0a80-\u0aff]/.test(head) ? [head, ...latin(head)] : [q.trim(), head];
    let a = [];

    for (const n of [...new Set(names)]) {
      if (plain(n).length < 2) continue;
      a = await ask(n);

      if (a.length) break;
    }

    const p = plain(head), w = r => Math.log10(r.pop + 10) + (r.cc === 'IN' ? 1.6 : 0) + (plain(r.n) === p ? 1.4 : 0) + (r.ppl ? 1 : 0), tail = q.split(',').slice(1).map(plain).filter(x => x.length > 2);
    const fits = r => tail.length && tail.some(x => plain(r.st).includes(x) || plain(country(r.cc)).includes(x)) ? 3 : 0;
    return a.slice().sort((x, y) => w(y) + fits(y) - w(x) - fits(x));
  }

  const merge = (mine, net) => {
    const o = mine.slice();
    net.forEach(r => {
      if (!o.some(c => far(c, r) < (plain(T(c.n)) === plain(r.n) || Object.values(c.n).some(n => plain(n) === plain(r.n)) ? .25 : .03)))
        o.push(r);
    });

    return o.slice(0, 8);
  };

  /* a bare spot: its clock from the internet, else that of the nearest city of the list, else after the Sun */
  const nearest = p => LIST.reduce((b, c) => {
    const d = far(p, c);

    return !b || d < b.d ? { d, c } : b;
  }, null);

  async function spot(lat, lon, name) {
    const p = { lat: +lat.toFixed(4), lon: +lon.toFixed(4) }, b = nearest(p);
    p.cc = b.d < 1.2 ? b.c.cc : '';
    p.n = name || (b.d < .25 ? L3('near ' + b.c.n.en, b.c.n.hi + ' के पास', b.c.n.gu + ' પાસે') : numbers(p));

    if (!name && b.d >= .25) p.bare = 1;

    try {
      const j = await get(`${CLOCK}?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&timezone=auto`);
      p.z = zone(j.timezone);

      if (!p.z && isFinite(j.utc_offset_seconds)) {
        p.z = 'UTC';
        p.off = j.utc_offset_seconds / 60;
      }
    } catch (e) {}

    if (!p.z) {
      p.guess = 1;

      if (b.d < 6)
        p.z = b.c.z;
      else {
        p.z = 'UTC';
        p.off = Math.round(lon / 15) * 60;
      }
    }

    return p;
  }

  /* a result that came with a zone this browser does not know */
  const whole = async r => r.z ? r : Object.assign({}, r, await spot(r.lat, r.lon, r.n));

  /* ── links and numbers ── */
  const fit = (a, b, name) => {
    a = +a;
    b = +b;

    if (Math.abs(a) > 90 && Math.abs(b) <= 90) [a, b] = [b, a];

    return isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 ? {
      lat: clamp(a, -89.5, 89.5),
      lon: b,
      name
    } : null;
  };

  /* gives {lat, lon, name}, {name} for a link that holds only a name, {short:1} for one that cannot be read from here, or nothing for plain words */
  function read(text) {
    let s = digits(String(text || '').trim());

    if (!s) return null;
    const link = /^(https?:\/\/|geo:|(www\.)?google\.|maps\.)/i.test(s);

    if (/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.page|share\.google|osm\.org\/go)/i.test(s)) return { short: 1 };
    const N = '(-?\\d{1,3}(?:\\.\\d+)?)';

    if (link) {
      let u = s;

      try {
        u = decodeURIComponent(s.replace(/\+/g, ' '));
      } catch (e) {}

      const pl = /\/(?:maps\/)?(?:place|search)\/([^/@?#]+)/.exec(u), nm = pl && !/^[\s\d.,°'"′″NSEW+-]+$/i.test(pl[1]) ? pl[1].trim() : '';
      const pin = [...u.matchAll(new RegExp('!3d' + N + '!4d' + N, 'g'))].pop();

      if (pin) return fit(pin[1], pin[2], nm);
      const os = /[?&]mlat=(-?[\d.]+)&mlon=(-?[\d.]+)/.exec(u);

      if (os) return fit(os[1], os[2], nm);

      for (const r of [
        '[?&](?:q|query|ll|sll|center|destination|daddr|coordinate|cp|markers)=(?:loc:)?\\s*' + N + '\\s*[,~ ]\\s*' + N,
        '/(?:place|search|dir/[^/]*)/\\s*' + N + '\\s*,\\s*' + N,
        '^geo:' + N + ',' + N,
        '@' + N + ',' + N,
        '#map=[\\d.]+/' + N + '/' + N
      ]) {
        const m = new RegExp(r, 'i').exec(u);

        if (m && !(+m[1] === 0 && +m[2] === 0)) return fit(m[1], m[2], nm);
      }

      const w = /[?&](?:q|query|daddr|destination)=([^&#]+)/.exec(u);

      return nm || w ? { name: nm || w[1].trim() } : { short: 1 };
    }

    /* degrees, minutes, seconds; the letter stands behind the numbers, or before them */
    const before = /^\s*[NSEW]/i.test(s),
          dms = [...s.toUpperCase().matchAll(
            before ? /([NSEW])\s*(\d{1,3})\s*[°º]\s*(\d{1,2}(?:\.\d+)?)\s*['’′]\s*(?:(\d{1,2}(?:\.\d+)?)\s*(?:["”″]|''))?()/g : /()(\d{1,3})\s*[°º]\s*(\d{1,2}(?:\.\d+)?)\s*['’′]\s*(?:(\d{1,2}(?:\.\d+)?)\s*(?:["”″]|'')\s*)?([NSEW])?/g
          )];

    if (dms.length === 2) {
      const v = dms.map(m => {
        const d = m[1] || m[5] || '', x = +m[2] + (+m[3] || 0) / 60 + (+m[4] || 0) / 3600;

        return { d, x: /[SW]/.test(d) ? -x : x };
      });

      return /[EW]/.test(v[0].d) ? fit(v[1].x, v[0].x) : fit(v[0].x, v[1].x);
    }

    const m = new RegExp('^\\(?\\s*' + N + '\\s*°?\\s*([NS])?\\s*[,; ]\\s*' + N + '\\s*°?\\s*([EW])?\\s*\\)?$', 'i').exec(s);

    if (m) return fit(/s/i.test(m[2] || '') ? -Math.abs(m[1]) : m[1], /w/i.test(m[4] || '') ? -Math.abs(m[3]) : m[3]);

    return null;
  }

  /* ── words ── */
  const numbers = p => `${Math.abs(p.lat).toFixed(2)}° ${p.lat < 0 ? 'S' : 'N'}, ${Math.abs(p.lon).toFixed(2)}° ${p.lon < 0 ? 'W' : 'E'}`;
  const under = p => [T(p.st), country(p.cc)].filter((x, i, a) => x && x !== T(p.n) && a.indexOf(x) === i).join(', ');
  const okay = p => !!p && isFinite(p.lat) && Math.abs(p.lat) <= 90 && isFinite(p.lon) && Math.abs(p.lon) <= 180 && p.n != null && !!zone(p.z) && (p.off == null || Math.abs(p.off) <= 960);

  /* to look at the spot in Google Maps; opened only when it is pressed */
  const gmap = p => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`;

  return {
    LIST,
    zone,
    plain,
    soft,
    latin,
    city,
    here,
    there,
    merge,
    spot,
    whole,
    read,
    numbers,
    under,
    country,
    okay,
    gmap,
    far
  };
})();
