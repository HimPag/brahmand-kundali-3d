/* ═══════════════════════════════════════════════════════════════
   Where the nine grahas are, for any moment from 1800 to 2101, as
   seen from the centre of the Earth. Sidereal (Lahiri), mean node.
   It is worked out for every single moment, so that the motion of
   one second is real and not drawn in.
   ═══════════════════════════════════════════════════════════════ */
const AST = (() => {
  const D = Math.PI / 180, AS = D / 3600, J2 = 2451545, AY0 = 23.857092, AUKM = 149597870.7, LT = 0.0057755183, MU = 0.01215058;
  const wrap = x => ((x % 360) + 360) % 360, w180 = x => wrap(x + 180) - 180;

  /* civil time to the uniform time of the planets: since 1972 the counted leap seconds, before that the measured turning of the Earth
       (polynomials of Espenak & Meeus, NASA/TP-2006-214141) */
  const LEAP = [
    [1972, 10],
    [1972.5, 11],
    [1973, 12],
    [1974, 13],
    [1975, 14],
    [1976, 15],
    [1977, 16],
    [1978, 17],
    [1979, 18],
    [1980, 19],
    [1981.5, 20],
    [1982.5, 21],
    [1983.5, 22],
    [1985.5, 23],
    [1988, 24],
    [1990, 25],
    [1991, 26],
    [1992.5, 27],
    [1993.5, 28],
    [1994.5, 29],
    [1996, 30],
    [1997.5, 31],
    [1999, 32],
    [2006, 33],
    [2009, 34],
    [2012.5, 35],
    [2015.5, 36],
    [2017, 37]
  ];

  const DT = [
    [1860, 1800, [13.72, -.332447, .0068612, .0041116, -.00037436, .0000121272, -.0000001699, .000000000875]],
    [1900, 1860, [7.62, .5737, -.251754, .01680668, -.0004473624, 1 / 233174]],
    [1920, 1900, [-2.79, 1.494119, -.0598939, .0061966, -.000197]],
    [1941, 1920, [21.2, .84493, -.0761, .0020936]],
    [1961, 1950, [29.07, .407, -1 / 233, 1 / 2547]],
    [1972, 1975, [45.45, 1.067, -1 / 260, -1 / 718]]
  ];

  const dT = y => {
    if (y >= 1972) {
      let l = 10;

      for (const q of LEAP) if (y >= q[0]) l = q[1];

      return 32.184 + l;
    }

    for (const [to, mid, c] of DT) if (y < to) {
      const u = Math.max(y, 1800) - mid;
      return c.reduceRight((a, b) => a * u + b, 0);
    }
  };

  const jdUT = ms => ms / 864e5 + 2440587.5;
  const jdTT = ms => jdUT(ms) + dT(1970 + ms / 31556952e3) / 86400;
  const cy = jd => (jd - J2) / 36525;
  const pA = T => (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T) / 3600;
  const ayan = T => AY0 + pA(T);
  const COR = {};

  for (const n in ASTD.cor) {
    const c = ASTD.cor[n], b = atob(c.d), a = new Int16Array(c.n * 3), u = new Uint8Array(a.buffer);

    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    COR[n] = {...c, a };
  }

  const W = new Float64Array(6);

  /* heliocentric, ecliptic of J2000: [longitude, latitude, radius] in radians and AU */
  function orb(n, jd, out) {
    const e = ASTD.el[n], T = cy(jd), a = e[0] + e[6] * T, ec = e[1] + e[7] * T, I = (e[2] + e[8] * T) * D, L = e[3] + e[9] * T, w = e[4] + e[10] * T, O = e[5] + e[11] * T;
    const M = w180(L - w) * D;
    let E = M + ec * Math.sin(M);

    for (let k = 0; k < 9; k++) {
      const d = (E - ec * Math.sin(E) - M) / (1 - ec * Math.cos(E));
      E -= d;

      if (Math.abs(d) < 1e-14) break;
    }

    const x = a * (Math.cos(E) - ec), y = a * Math.sqrt(1 - ec * ec) * Math.sin(E), o = (w - O) * D, Or = O * D;
    const co = Math.cos(o), so = Math.sin(o), cO = Math.cos(Or), sO = Math.sin(Or), cI = Math.cos(I), sI = Math.sin(I);
    const X = (co * cO - so * sO * cI) * x + (-so * cO - co * sO * cI) * y, Y = (co * sO + so * cO * cI) * x + (-so * sO + co * cO * cI) * y, Z = so * sI * x + co * sI * y;
    let r = Math.hypot(X, Y, Z), l = Math.atan2(Y, X), b = Math.asin(Z / r);
    const c = COR[n], q = (jd - c.t) / c.h, i = Math.floor(q);

    if (i >= 2 && i < c.n - 3) {
      const f = q - i;
      let dl = 0, db = 0, dr = 0;

      for (let k = -2; k < 4; k++) {
        let w = 1;

        for (let m = -2; m < 4; m++) if (m !== k) w *= (f - m) / (k - m);
        const j = (i + k) * 3;
        dl += w * c.a[j];
        db += w * c.a[j + 1];
        dr += w * c.a[j + 2];
      }

      l += dl * c.s * AS;
      b += db * c.s * AS;
      r *= 1 + dr * c.s * AS;
    }

    out[0] = l;
    out[1] = b;
    out[2] = r;
    return out;
  }

  const vec = (l, b, r, o) => {
    const c = Math.cos(b) * r;
    o[0] = c * Math.cos(l);
    o[1] = c * Math.sin(l);
    o[2] = r * Math.sin(b);
    return o;
  };

  /* Moon from Earth's centre: longitude (mean equinox of date) and latitude in degrees, distance in km */
  function moon(jd) {
    const T = cy(jd), T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
    const Dm = wrap(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) * D, M = wrap(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) * D;
    const Mp = wrap(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) * D, F = wrap(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) * D;
    const Ec = 1 - 0.002516 * T - 0.0000074 * T2, EE = [1, Ec, Ec * Ec, Ec * Ec * Ec], Lr = wrap(L) * D;
    const A1 = wrap(119.75 + 131.849 * T) * D, A2 = wrap(53.09 + 479264.290 * T) * D, A3 = wrap(313.45 + 481266.484 * T) * D, S = Math.sin, C = Math.cos, m = ASTD.moon;
    let l = 0, b = 0, r = 0;

    for (const t of m.l) l += t[4] * EE[Math.abs(t[1])] * S(t[0] * Dm + t[1] * M + t[2] * Mp + t[3] * F);

    for (const t of m.b) b += t[4] * EE[Math.abs(t[1])] * S(t[0] * Dm + t[1] * M + t[2] * Mp + t[3] * F);

    for (const t of m.r) r += t[4] * EE[Math.abs(t[1])] * C(t[0] * Dm + t[1] * M + t[2] * Mp + t[3] * F);
    [1, T, T2, S(A1), C(A1), S(Lr - F), C(Lr - F), S(A2), C(A2)].forEach((x, i) => {
      l += x * m.lx[i];
    });

    [S(Lr), C(Lr), S(A3), C(A3), S(A1 - F), C(A1 - F), S(A1 + F), C(A1 + F), S(Lr - Mp), C(Lr - Mp), S(Lr + Mp), C(Lr + Mp)].forEach((x, i) => {
      b += x * m.bx[i];
    });

    return [L + l / 3600, b / 3600, r];
  }

  const s3 = [0, 0, 0], e3 = [0, 0, 0], m3 = [0, 0, 0], p3 = [0, 0, 0];

  function earth(jd, o) {
    orb('emb', jd, s3);
    vec(s3[0], s3[1], s3[2], o);
    const m = moon(jd);
    vec((m[0] - pA(cy(jd))) * D, m[1] * D, m[2] / AUKM * MU, m3);
    o[0] -= m3[0];
    o[1] -= m3[1];
    o[2] -= m3[2];
    return o;
  }

  const KEY = { Mercury: 'mer', Venus: 'ven', Mars: 'mars', Jupiter: 'jup', Saturn: 'sat' };

  function geo(p, jd, o) {
    earth(jd, e3);

    if (p === 'Sun') {
      o[0] = -e3[0];
      o[1] = -e3[1];
      o[2] = -e3[2];
      return o;
    }

    orb(KEY[p], jd, s3);
    vec(s3[0], s3[1], s3[2], o);
    o[0] -= e3[0];
    o[1] -= e3[1];
    o[2] -= e3[2];
    return o;
  }

  /* mean ascending node of the Moon, equinox of date */
  const node = T => 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000;

  /* {lon, lat, dist}: sidereal longitude and latitude in degrees, distance in AU (0 for the nodes) */
  function pos(p, ms) {
    const jd = jdTT(ms), T = cy(jd);

    if (p === 'Rahu' || p === 'Ketu') return {
      lon: wrap(node(T) - ayan(T) + (p === 'Ketu' ? 180 : 0)),
      lat: 0,
      dist: 0
    };

    if (p === 'Moon') {
      const m = moon(jd - 1.28 / 86400);

      return { lon: wrap(m[0] - ayan(T)), lat: m[1], dist: m[2] / AUKM };
    }

    let r = 1;
    geo(p, jd, p3);
    r = Math.hypot(p3[0], p3[1], p3[2]);

    for (let k = 0; k < 2; k++) {
      geo(p, jd - r * LT, p3);
      r = Math.hypot(p3[0], p3[1], p3[2]);
    }

    const l = Math.atan2(p3[1], p3[0]), b = Math.asin(p3[2] / r);
    const eta = (47.0029 * T - 0.03302 * T * T) * AS, P = 174.876384 * D + (-869.8089 * T + 0.03536 * T * T) * AS;
    const A = Math.cos(eta) * Math.cos(b) * Math.sin(P - l) - Math.sin(eta) * Math.sin(b), B = Math.cos(b) * Math.cos(P - l), C = Math.cos(eta) * Math.sin(b) + Math.sin(eta) * Math.cos(b) * Math.sin(P - l);

    return { lon: wrap((P - Math.atan2(A, B)) / D - AY0), lat: Math.asin(C) / D, dist: r };
  }

  const lon = (p, ms) => pos(p, ms).lon;

  /* degrees per day, measured over one hour around the moment */
  const speed = (p, ms) => w180(lon(p, ms + 18e5) - lon(p, ms - 18e5)) * 24;

  /* km per second towards (−) or away from (+) us */
  const radial = (p, ms) => (pos(p, ms + 18e5).dist - pos(p, ms - 18e5).dist) * AUKM / 3600;
  const eps = T => (84381.406 - 46.836769 * T) / 3600;
  const gmst = ms => {
    const d = jdUT(ms) - J2, T = d / 36525;
    return wrap(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T);
  };

  function asc(ms, lat, lonE) {
    const T = cy(jdTT(ms)), e = eps(T) * D, r = (gmst(ms) + lonE) * D;
    return wrap(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(lat * D) * Math.sin(e))) / D - ayan(T));
  }

  /* sidereal-ecliptic direction (three.js axes: x = 0° Mesha, y = north of the ecliptic, z = −90°) → local sky (x east, y up, z south); column-major 3×3 */
  function sky(ms, lat, lonE) {
    const T = cy(jdTT(ms)), a = ayan(T) * D, e = eps(T) * D, th = (gmst(ms) + lonE) * D, f = lat * D, m = [];

    for (const v of [[1, 0, 0], [0, 0, 1], [0, -1, 0]]) {
      /* the three axes, written as ecliptic x,y,z */
      const x = v[0] * Math.cos(a) - v[1] * Math.sin(a), y0 = v[0] * Math.sin(a) + v[1] * Math.cos(a), y = y0 * Math.cos(e) - v[2] * Math.sin(e), z = y0 * Math.sin(e) + v[2] * Math.cos(e);
      const u = x * Math.cos(th) + y * Math.sin(th), east = -x * Math.sin(th) + y * Math.cos(th);
      m.push(east, u * Math.cos(f) + z * Math.sin(f), -(-u * Math.sin(f) + z * Math.cos(f)));
    }

    return m;
  }

  /* Earth's own axes in the same frame: [pole, direction of Greenwich on the equator] */
  function globe(ms) {
    const T = cy(jdTT(ms)), a = ayan(T) * D, e = eps(T) * D, th = gmst(ms) * D;
    const q = (x, y, z) => {
      const Y = y * Math.cos(e) + z * Math.sin(e), Z = -y * Math.sin(e) + z * Math.cos(e), X = x;
      return [X * Math.cos(a) + Y * Math.sin(a), Z, -(-X * Math.sin(a) + Y * Math.cos(a))];
    };

    return { pole: q(0, 0, 1), gw: q(Math.cos(th), Math.sin(th), 0) };
  }

  /* the Sun as seen from a body, true direction in three.js axes (for the lit side and the phase) */
  function sunDir(p, ms) {
    const u = q => {
      const l = q.lon * D, b = q.lat * D, c = Math.cos(b) * q.dist;
      return [c * Math.cos(l), Math.sin(b) * q.dist, -c * Math.sin(l)];
    };

    const S = u(pos('Sun', ms)), B = p ? u(pos(p, ms)) : [0, 0, 0], d = [S[0] - B[0], S[1] - B[1], S[2] - B[2]], n = Math.hypot(...d) || 1;
    return d.map(x => x / n);
  }

  /* RA/Dec (J2000, degrees) → sidereal ecliptic longitude and latitude */
  function star(ra, dec) {
    const e = 23.4392911 * D, a = ra * D, d = dec * D, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
    return [wrap(Math.atan2(y * Math.cos(e) + z * Math.sin(e), x) / D - AY0), Math.asin(-y * Math.sin(e) + z * Math.cos(e)) / D];
  }

  return {
    D,
    AUKM,
    wrap,
    w180,
    pos,
    lon,
    speed,
    radial,
    asc,
    sky,
    globe,
    sunDir,
    star,
    ayan: ms => ayan(cy(jdTT(ms))),
    gmst,
    orb,
    jdTT,
    jdUT
  };
})();
