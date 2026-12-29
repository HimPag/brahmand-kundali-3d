/* ═══════════════════════════════════════════════════════════════
   Core: language, names, the rules of signs and lords, the running
   dasha, and the shape of the twelve houses of the North-Indian chart.
   Nothing here knows whose chart it is.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('bk3d.' + k);
      return v === null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },

  set(k, v) {
    try {
      localStorage.setItem('bk3d.' + k, JSON.stringify(v));
    } catch (e) {}
  }
};

let lang = ['hi', 'en', 'gu'].includes(store.get('lang', 'hi')) ? store.get('lang', 'hi') : 'hi';
const NOWMS = Date.now(), DAY = 864e5;
const qs = (s, r = document) => r.querySelector(s), qsa = (s, r = document) => Array.from(r.querySelectorAll(s));

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => (({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
})[c]));

/* a text in three languages; Gujarati falls back to Hindi */
const L3 = (en, hi, gu) => ({ en, hi, gu: gu == null ? hi : gu });

function T(o) {
  if (o == null) return '';

  if (typeof o === 'string' || typeof o === 'number') return String(o);
  const v = o[lang];

  if (v != null && v !== '') return v;

  return lang === 'gu' ? (o.hi != null ? o.hi : o.en) : (o.en != null ? o.en : '');
}

const loc = () => (({ hi: 'hi-IN', en: 'en-GB', gu: 'gu-IN' })[lang]);

const fmtD = t => new Date(t).toLocaleDateString(loc(), {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});

const fmtM = t => new Date(t).toLocaleDateString(loc(), { month: 'short', year: 'numeric', timeZone: 'UTC' });

const ORD = {
  hi: [['1ला', '2रा', '3रा', '4था', '5वाँ', '6ठा'], ['1ले', '2रे', '3रे', '4थे', '5वें', '6ठे'], 'वाँ', 'वें'],
  gu: [['1લો', '2જો', '3જો', '4થો', '5મો', '6ઠ્ઠો'], ['1લા', '2જા', '3જા', '4થા', '5મા', '6ઠ્ઠા'], 'મો', 'મા']
};

const ord = n => lang === 'en' ? (n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)])) : (ORD[lang][0][n - 1] || n + ORD[lang][2]);

/* the form used before a postposition: "2रे भाव में" */
const ordO = n => lang === 'en' ? ord(n) : (ORD[lang][1][n - 1] || n + ORD[lang][3]);

const houseLbl = n => ord(n) + T(L3(' house', ' भाव', ' ભાવ'));

/* ── clocks: z is the name of a time zone, or a fixed number of minutes ahead of UTC ── */
const tzAt = (t, z) => typeof z === 'number' ? [t + z * 6e4, 'UTC'] : [t, z];

const tzD = (t, z, month) => {
  const [u, n] = tzAt(t, z);

  return new Date(u).toLocaleDateString(loc(), {
    day: 'numeric',
    month: month || 'short',
    year: 'numeric',
    timeZone: n
  });
};

const tzT = (t, z, sec) => {
  const [u, n] = tzAt(t, z);

  return new Date(u).toLocaleTimeString('en-GB', Object.assign({
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: n
  }, sec ? { second: '2-digit' } : {}));
};

const tzWeek = (t, z) => {
  const [u, n] = tzAt(t, z);

  return new Date(u).toLocaleDateString(loc(), { weekday: 'long', timeZone: n });
};

const TZF = {};

/* how far the clock is ahead of UTC at a moment, in milliseconds */
function tzOff(t, z) {
  if (typeof z === 'number') return z * 6e4;
  const f = TZF[z] || (TZF[z] = new Intl.DateTimeFormat('en-US', {
          timeZone: z,
          hourCycle: 'h23',
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        })),
        p = {};

  f.formatToParts(t).forEach(x => {
    p[x.type] = +x.value;
  });

  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000;
}

/* the moment at which this clock shows this day and time; where summer time leaps over an hour the later one, where an hour comes twice the first one */
function tzMoment(y, m, d, h, mi, z) {
  const u = Date.UTC(y, m - 1, d, h, mi), a = u - tzOff(u - DAY, z), b = u - tzOff(u + DAY, z), ok = t => t + tzOff(t, z) === u;
  return ok(a) && ok(b) ? Math.min(a, b) : ok(b) ? b : a;
}

/* the midnight before a moment, on this clock; n = days later */
function tzMidnight(t, z, n) {
  const e = new Date(t + tzOff(t, z));
  return tzMoment(e.getUTCFullYear(), e.getUTCMonth() + 1, e.getUTCDate() + (n || 0), 0, 0, z);
}

const tzName = (t, z) => {
  const m = Math.round(tzOff(t, z) / 6e4), a = Math.abs(m);
  return 'UTC' + (m ? (m < 0 ? '−' : '+') + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : '') : '');
};

/* the clock of a place: the one typed by hand, or that of its zone */
const zoneOf = pl => pl.off != null ? pl.off : pl.z;

/* ── icons: one stroke style ── */
const ICON_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  diya: '<path d="M12 3c2 3 4 4.5 4 7.5a4 4 0 0 1-8 0C8 7.5 10 6 12 3z"/><path d="M4 16h16l-2 4H6z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  spark: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 14v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.7-2.7-3-6-3"/>',
  child: '<circle cx="12" cy="6" r="3"/><path d="M12 9v6M8 21l4-6 4 6M7 12h10"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/>',
  kundali: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 3l18 18M21 3 3 21M12 3 3 12l9 9 9-9z"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7.5 5v14M16.5 5v14" stroke-width="3"/>',
  back: '<path d="M17 4.5v15L5 12z" fill="currentColor" stroke="none"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1"/>',
  sky: '<path d="M3 19h18"/><path d="M5 19a7 7 0 0 1 14 0"/><path d="M12 5v3M5.6 8.6l1.8 1.8M18.4 8.6l-1.8 1.8"/>',
  ring: '<ellipse cx="12" cy="12" rx="9.5" ry="4.2"/><circle cx="12" cy="12" r="2"/><path d="M12 7.8v-3M12 19.2v-3"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  out: '<path d="M14 4H6v16h8"/><path d="M10 12h11M17 8l4 4-4 4"/>',
  tour: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
  bin: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  aim: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M12 21.5c-4-4.6-6.5-8-6.5-11.5a6.5 6.5 0 0 1 13 0c0 3.5-2.5 6.9-6.5 11.5z"/><circle cx="12" cy="10" r="2.4"/>',
  moon: '<path d="M20 14.6A8.6 8.6 0 1 1 10.2 4a6.9 6.9 0 0 0 9.8 10.6z"/>',
  down: '<path d="m6 9.5 6 6 6-6"/>'
};

const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON_PATHS[n] || ''}</svg>`;

/* ── names ── */
const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

const PN = {
  Sun: L3('Sun', 'सूर्य', 'સૂર્ય'),
  Moon: L3('Moon', 'चन्द्र', 'ચંદ્ર'),
  Mars: L3('Mars', 'मंगल', 'મંગળ'),
  Mercury: L3('Mercury', 'बुध', 'બુધ'),
  Jupiter: L3('Jupiter', 'गुरु', 'ગુરુ'),
  Venus: L3('Venus', 'शुक्र', 'શુક્ર'),
  Saturn: L3('Saturn', 'शनि', 'શનિ'),
  Rahu: L3('Rahu', 'राहु', 'રાહુ'),
  Ketu: L3('Ketu', 'केतु', 'કેતુ'),
  Lagna: L3('Lagna', 'लग्न', 'લગ્ન')
};

const PA = {
  Sun: L3('Su', 'सू', 'સૂ'),
  Moon: L3('Mo', 'चं', 'ચં'),
  Mars: L3('Ma', 'मं', 'મં'),
  Mercury: L3('Me', 'बु', 'બુ'),
  Jupiter: L3('Ju', 'गु', 'ગુ'),
  Venus: L3('Ve', 'शु', 'શુ'),
  Saturn: L3('Sa', 'श', 'શ'),
  Rahu: L3('Ra', 'रा', 'રા'),
  Ketu: L3('Ke', 'के', 'કે'),
  Lagna: L3('As', 'ल', 'લ')
};

const SN = [
  null,
  L3('Aries', 'मेष', 'મેષ'),
  L3('Taurus', 'वृषभ', 'વૃષભ'),
  L3('Gemini', 'मिथुन', 'મિથુન'),
  L3('Cancer', 'कर्क', 'કર્ક'),
  L3('Leo', 'सिंह', 'સિંહ'),
  L3('Virgo', 'कन्या', 'કન્યા'),
  L3('Libra', 'तुला', 'તુલા'),
  L3('Scorpio', 'वृश्चिक', 'વૃશ્ચિક'),
  L3('Sagittarius', 'धनु', 'ધન'),
  L3('Capricorn', 'मकर', 'મકર'),
  L3('Aquarius', 'कुंभ', 'કુંભ'),
  L3('Pisces', 'मीन', 'મીન')
];

const NK = [
  null,
  L3('Ashwini', 'अश्विनी', 'અશ્વિની'),
  L3('Bharani', 'भरणी', 'ભરણી'),
  L3('Krittika', 'कृत्तिका', 'કૃત્તિકા'),
  L3('Rohini', 'रोहिणी', 'રોહિણી'),
  L3('Mrigashira', 'मृगशिरा', 'મૃગશીર્ષ'),
  L3('Ardra', 'आर्द्रा', 'આર્દ્રા'),
  L3('Punarvasu', 'पुनर्वसु', 'પુનર્વસુ'),
  L3('Pushya', 'पुष्य', 'પુષ્ય'),
  L3('Ashlesha', 'अश्लेषा', 'આશ્લેષા'),
  L3('Magha', 'मघा', 'મઘા'),
  L3('Purva Phalguni', 'पूर्वाफाल्गुनी', 'પૂર્વા ફાલ્ગુની'),
  L3('Uttara Phalguni', 'उत्तराफाल्गुनी', 'ઉત્તરા ફાલ્ગુની'),
  L3('Hasta', 'हस्त', 'હસ્ત'),
  L3('Chitra', 'चित्रा', 'ચિત્રા'),
  L3('Swati', 'स्वाती', 'સ્વાતિ'),
  L3('Vishakha', 'विशाखा', 'વિશાખા'),
  L3('Anuradha', 'अनुराधा', 'અનુરાધા'),
  L3('Jyeshtha', 'ज्येष्ठा', 'જ્યેષ્ઠા'),
  L3('Mula', 'मूल', 'મૂળ'),
  L3('Purva Ashadha', 'पूर्वाषाढ़ा', 'પૂર્વાષાઢા'),
  L3('Uttara Ashadha', 'उत्तराषाढ़ा', 'ઉત્તરાષાઢા'),
  L3('Shravana', 'श्रवण', 'શ્રવણ'),
  L3('Dhanishta', 'धनिष्ठा', 'ધનિષ્ઠા'),
  L3('Shatabhisha', 'शतभिषा', 'શતભિષા'),
  L3('Purva Bhadrapada', 'पूर्वाभाद्रपद', 'પૂર્વા ભાદ્રપદ'),
  L3('Uttara Bhadrapada', 'उत्तराभाद्रपद', 'ઉત્તરા ભાદ્રપદ'),
  L3('Revati', 'रेवती', 'રેવતી')
];

const DIGN = {
  exalted: L3('Exalted', 'उच्च', 'ઉચ્ચ'),
  moolt: L3('Moolatrikona', 'मूलत्रिकोण', 'મૂળત્રિકોણ'),
  own: L3('Own sign', 'स्वगृही', 'સ્વગૃહી'),
  friend: L3('Friend\'s sign', 'मित्र-राशि', 'મિત્ર-રાશિ'),
  neutral: L3('Neutral sign', 'सम-राशि', 'સમ-રાશિ'),
  enemy: L3('Enemy\'s sign', 'शत्रु-राशि', 'શત્રુ-રાશિ'),
  debil: L3('Debilitated', 'नीच', 'નીચ')
};

const LORD = [null, 'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];

const EXALT = { Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7, Rahu: 2, Ketu: 8 };

const OWN = {
  Sun: [5],
  Moon: [4],
  Mars: [1, 8],
  Mercury: [3, 6],
  Jupiter: [9, 12],
  Venus: [2, 7],
  Saturn: [10, 11],
  Rahu: [11],
  Ketu: [8]
};

const NATREL = {
  Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn'] },
  Moon: { f: ['Sun', 'Mercury'], e: [] },
  Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury'] },
  Mercury: { f: ['Sun', 'Venus'], e: ['Moon'] },
  Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] },
  Venus: { f: ['Mercury', 'Saturn'], e: ['Sun', 'Moon'] },
  Saturn: { f: ['Mercury', 'Venus'], e: ['Sun', 'Moon', 'Mars'] }
};

function digOf(p, sign) {
  if (sign === EXALT[p]) return 'exalted';

  if (sign === (EXALT[p] + 5) % 12 + 1) return 'debil';

  if (OWN[p] && OWN[p].indexOf(sign) > -1) return 'own';

  if (p === 'Rahu' || p === 'Ketu') return 'neutral';
  const l = LORD[sign], r = NATREL[p];
  return r.f.indexOf(l) > -1 ? 'friend' : r.e.indexOf(l) > -1 ? 'enemy' : 'neutral';
}

const hFrom = (a, b) => ((b - a + 12) % 12) + 1;
const pName = p => T(PN[p]), pAbbr = p => T(PA[p]), sName = s => T(SN[s]), nkName = n => T(NK[n]);

/* ── dasha: the lords of a moment, down to the third level ── */
const VIM_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

const VIM_Y = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };

const planet = (c, p) => c.planets.find(x => x.p === p);

function running(c, t) {
  const md = c.vim.find(m => m.s <= t && t < m.e);

  if (!md) return null;
  const ad = md.ad.find(a => a.s <= t && t < a.e), pds = ad ? pdList(ad) : [];

  return { md, ad, pd: pds.find(p => p.s <= t && t < p.e), pds };
}

function pdList(ad) {
  const dur = ad.e - ad.s, i = VIM_ORDER.indexOf(ad.l), out = [];
  let t = ad.s;

  for (let k = 0; k < 9; k++) {
    const l = VIM_ORDER[(i + k) % 9], d = dur * VIM_Y[l] / 120;
    out.push({ l, s: t, e: t + d });
    t += d;
  }

  return out;
}

/* good transit houses counted from the birth Moon (Phaladeepika, ch. 26) */
const GOOD_FROM_MOON = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11]
};

const gocharGood = (p, h) => GOOD_FROM_MOON[p].indexOf(h) > -1;

/* ── the North-Indian chart: twelve houses in a square of 400 ── */
const KB_POLY = {
  1: '200,0 300,100 200,200 100,100',
  2: '0,0 200,0 100,100',
  3: '0,0 100,100 0,200',
  4: '0,200 100,100 200,200 100,300',
  5: '0,200 100,300 0,400',
  6: '0,400 100,300 200,400',
  7: '200,400 100,300 200,200 300,300',
  8: '200,400 300,300 400,400',
  9: '400,400 300,300 400,200',
  10: '400,200 300,300 200,200 300,100',
  11: '400,200 300,100 400,0',
  12: '400,0 300,100 200,0'
};

/* each house as inward half-planes, so "how far inside" is one line */
const KB_E = {};

Object.keys(KB_POLY).forEach(h => {
  const v = KB_POLY[h].split(' ').map(q => q.split(',').map(Number)), cx = v.reduce((a, q) => a + q[0], 0) / v.length, cy = v.reduce((a, q) => a + q[1], 0) / v.length;
  KB_E[h] = v.map((a, i) => {
    const b = v[(i + 1) % v.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let nx = (b[1] - a[1]) / L, ny = (a[0] - b[0]) / L;

    if ((cx - a[0]) * nx + (cy - a[1]) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }

    return [nx, ny, nx * a[0] + ny * a[1]];
  });
});

const kbDepth = (h, x, y) => Math.min(...KB_E[h].map(e => e[0] * x + e[1] * y - e[2]));

/* free horizontal stretch for a row of text inside house h */
function kbSpan(h, y1, y2, m, fixed) {
  let l = -1e9, r = 1e9;

  for (const e of KB_E[h]) for (const y of [y1, y2]) {
    const rhs = e[2] + m - e[1] * y;

    if (Math.abs(e[0]) < 1e-6) {
      if (rhs > 1e-6) return null;
      continue;
    }

    const x = rhs / e[0];

    if (e[0] > 0) l = Math.max(l, x); else r = Math.min(r, x);
  }

  for (const o of fixed) {
    if (o.y2 + 2 < y1 || o.y1 - 2 > y2 || o.x2 + 4 < l || o.x1 - 4 > r) continue;

    if (o.x1 - 4 - l >= r - o.x2 - 4) r = o.x1 - 4; else l = o.x2 + 4;
  }

  return r - l > 4 ? [l, r] : null;
}
