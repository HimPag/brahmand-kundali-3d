/* ═══════════════════════════════════════════════════════════════
   A chart from nothing but a moment and a place: rising sign, nine
   grahas, their dignity, the dasha of the whole life and the
   ashtakavarga. All of it is worked out in the browser.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
/* the planet tables of astro_data.js are good for these years */
const T_MIN = Date.UTC(1800, 0, 2), T_MAX = Date.UTC(2100, 11, 30);

const signOf = x => Math.floor(x / 30) + 1, nakOf = x => Math.floor(x / (40 / 3)) + 1, padaOf = x => Math.floor((x % (40 / 3)) / (10 / 3)) + 1;
const dm2 = x => [Math.floor(x % 30), Math.floor((x % 1) * 60)];
const NODE = p => p === 'Rahu' || p === 'Ketu';

/* the part of a sign where a graha is in its moolatrikona (BPHS, ch. 3): sign, from degree, to degree */
const MOOL = {
  Sun: [5, 0, 20],
  Moon: [2, 3, 30],
  Mars: [1, 0, 12],
  Mercury: [6, 15, 20],
  Jupiter: [9, 0, 10],
  Venus: [7, 0, 15],
  Saturn: [11, 0, 20]
};

function dignity(p, lon) {
  const s = signOf(lon), d = lon % 30, g = digOf(p, s), m = MOOL[p];
  return g !== 'exalted' && g !== 'debil' && m && s === m[0] && d >= m[1] && d < m[2] ? 'moolt' : g;
}

/* backwards motion; the mean nodes always go backwards, Sun and Moon never */
const goesBack = (p, t) => NODE(p) ? true : p === 'Sun' || p === 'Moon' ? false : AST.speed(p, t) < 0;

/* how near to the Sun a graha is lost in its light, in degrees; the second list is for backwards motion */
const DR_ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 },
      DR_ORB_R = { Mercury: 12, Venus: 8 };

function isCombust(p, lon, retro, sun) {
  if (!DR_ORB[p]) return false;
  const g = Math.abs(((lon - sun + 540) % 360) - 180);
  return g <= (retro && DR_ORB_R[p] ? DR_ORB_R[p] : DR_ORB[p]);
}

/* the nine grahas at a moment */
function grahasAt(t) {
  const sun = AST.lon('Sun', t);

  return PL.map(p => {
    const lon = AST.lon(p, t), sign = signOf(lon), retro = goesBack(p, t);

    return {
      p,
      lon,
      sign,
      deg: dm2(lon),
      nak: nakOf(lon),
      pada: padaOf(lon),
      retro,
      dig: dignity(p, lon),
      combust: isCombust(p, lon, retro, sun)
    };
  });
}

/* what takes the weakness of a debilitated graha away: the lord of its sign or of its exaltation sign in a kendra from the lagna or the Moon,
   the lord of its sign beside it or looking at it, or exaltation in the navamsha */
function bhanga(pl, lag) {
  const by = p => pl.find(x => x.p === p),
        KEN = [1, 4, 7, 10],
        moon = by('Moon').sign,
        nav = x => {
          const s = signOf(x), k = Math.floor((x % 30) / (10 / 3));
          return ([1, 10, 7, 4][(s - 1) % 4] - 1 + k) % 12 + 1;
        };

  return pl.filter(x => x.dig === 'debil' && !NODE(x.p)).filter(x => {
    const a = LORD[x.sign], b = LORD[EXALT[x.p]], ken = q => q !== x.p && (KEN.includes(hFrom(lag, by(q).sign)) || KEN.includes(hFrom(moon, by(q).sign)));
    return ken(a) || ken(b) || nav(x.lon) === EXALT[x.p] || a !== x.p && (by(a).sign === x.sign || DR_ASP[a].includes(hFrom(by(a).sign, x.sign)));
  }).map(x => x.p);
}

/* the 120 years of the Vimshottari dasha, counted from the Moon's place in its nakshatra; a year has 365.25 days */
function vimshottari(t, moon) {
  const Y = 365.25 * DAY, f = (moon % (40 / 3)) / (40 / 3), i0 = Math.floor(moon / (40 / 3)) % 9, out = [];
  let a = t - f * VIM_Y[VIM_ORDER[i0]] * Y;

  for (let k = 0; k < 10; k++) {
    const l = VIM_ORDER[(i0 + k) % 9], e = a + VIM_Y[l] * Y, ad = [];
    let b = a;

    for (let j = 0; j < 9; j++) {
      const m = VIM_ORDER[(i0 + k + j) % 9], c = b + VIM_Y[l] * VIM_Y[m] / 120 * Y;
      ad.push({ l: m, s: b, e: c });
      b = c;
    }

    out.push({ l, s: a, e, ad });
    a = e;
  }

  return out;
}

/* ashtakavarga: the houses in which each giver places a point (BPHS, ch. 66); givers in the order Sun … Saturn, lagna */
const AVG = {
  Sun: [
    [1, 2, 4, 7, 8, 9, 10, 11],
    [3, 6, 10, 11],
    [1, 2, 4, 7, 8, 9, 10, 11],
    [3, 5, 6, 9, 10, 11, 12],
    [5, 6, 9, 11],
    [6, 7, 12],
    [1, 2, 4, 7, 8, 9, 10, 11],
    [3, 4, 6, 10, 11, 12]
  ],

  Moon: [
    [3, 6, 7, 8, 10, 11],
    [1, 3, 6, 7, 10, 11],
    [2, 3, 5, 6, 9, 10, 11],
    [1, 3, 4, 5, 7, 8, 10, 11],
    [1, 4, 7, 8, 10, 11, 12],
    [3, 4, 5, 7, 9, 10, 11],
    [3, 5, 6, 11],
    [3, 6, 10, 11]
  ],

  Mars: [
    [3, 5, 6, 10, 11],
    [3, 6, 11],
    [1, 2, 4, 7, 8, 10, 11],
    [3, 5, 6, 11],
    [6, 10, 11, 12],
    [6, 8, 11, 12],
    [1, 4, 7, 8, 9, 10, 11],
    [1, 3, 6, 10, 11]
  ],

  Mercury: [
    [5, 6, 9, 11, 12],
    [2, 4, 6, 8, 10, 11],
    [1, 2, 4, 7, 8, 9, 10, 11],
    [1, 3, 5, 6, 9, 10, 11, 12],
    [6, 8, 11, 12],
    [1, 2, 3, 4, 5, 8, 9, 11],
    [1, 2, 4, 7, 8, 9, 10, 11],
    [1, 2, 4, 6, 8, 10, 11]
  ],

  Jupiter: [
    [1, 2, 3, 4, 7, 8, 9, 10, 11],
    [2, 5, 7, 9, 11],
    [1, 2, 4, 7, 8, 10, 11],
    [1, 2, 4, 5, 6, 9, 10, 11],
    [1, 2, 3, 4, 7, 8, 10, 11],
    [2, 5, 6, 9, 10, 11],
    [3, 5, 6, 12],
    [1, 2, 4, 5, 6, 7, 9, 10, 11]
  ],

  Venus: [
    [8, 11, 12],
    [1, 2, 3, 4, 5, 8, 9, 11, 12],
    [3, 5, 6, 9, 11, 12],
    [3, 5, 6, 9, 11],
    [5, 8, 9, 10, 11],
    [1, 2, 3, 4, 5, 8, 9, 10, 11],
    [3, 4, 5, 8, 9, 10, 11],
    [1, 2, 3, 4, 5, 8, 9, 11]
  ],

  Saturn: [
    [1, 2, 4, 7, 8, 10, 11],
    [3, 6, 11],
    [3, 5, 6, 10, 11, 12],
    [6, 8, 9, 10, 11, 12],
    [5, 6, 11, 12],
    [6, 11, 12],
    [3, 5, 6, 11],
    [1, 3, 4, 6, 10, 11]
  ]
};

function ashtakavarga(pl, lag) {
  const from = PL.slice(0, 7).map(p => pl.find(x => x.p === p).sign).concat([lag]), out = {};

  for (const p in AVG) {
    const row = out[p] = Array(12).fill(0);
    AVG[p].forEach((a, i) => a.forEach(h => {
      row[(from[i] + h - 2) % 12]++;
    }));
  }

  return out;
}

/* the whole chart */
function makeChart(t, pl) {
  const asc = AST.asc(t, pl.lat, pl.lon),
        lagna = { lon: asc, sign: signOf(asc), deg: dm2(asc), nak: nakOf(asc), pada: padaOf(asc) },
        planets = grahasAt(t);

  return {
    t,
    lagna,
    planets,
    bhanga: bhanga(planets, lagna.sign),
    vim: vimshottari(t, planets[1].lon),
    bav: ashtakavarga(planets, lagna.sign)
  };
}

/* the chart of a passing moment: what a child born here now would get; the rising sign is given, the slow tables are left out */
function passingChart(t, lag, planets) {
  return { t, lagna: { sign: lag }, planets, bhanga: bhanga(planets, lag) };
}
