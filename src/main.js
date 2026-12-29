/* ═══════════════════════════════════════════════════════════════
   One moment of time, one place on the Earth, three ways to look:
   the chart, the ring around the Earth, and the sky above us.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const EARTH_IMG = document.getElementById('earth-src');

/* C: the chart that is open. LAG: the sign in the first house: of the birth, or in the live sky the one that rises now at the place; with S.from='m' the sign of the birth Moon, in every mode.
   PLACE: b = where the chart was born, w = from where the live sky is seen: the same place, until another one is chosen */
let C = null, LAG = 1;

const PLACE = { b: null, w: null };

const TONE = {
  ok: rgb('#2fe08c'),
  warn: rgb('#ffb52e'),
  risk: rgb('#ff4257'),
  none: rgb('#4f79c9'),
  lit: rgb('#ffdf9a'),
  e0: rgb('#ff7426'),
  e1: rgb('#cf9350').multiplyScalar(1.85),
  e2: rgb('#b9e2ff'),
  e3: rgb('#1f9dff')
};

const KR = { Sun: 4.5, Moon: 4.2, Mars: 4, Mercury: 3.7, Jupiter: 4.7, Venus: 4, Saturn: 3.3, Rahu: 3.6, Ketu: 3.4 };

const HW = [
  null,
  L3('self', 'स्वयं', 'સ્વયં'),
  L3('wealth', 'धन', 'ધન'),
  L3('effort', 'पराक्रम', 'પરાક્રમ'),
  L3('home', 'सुख', 'સુખ'),
  L3('children', 'संतान', 'સંતાન'),
  L3('illness, debt', 'रोग-ऋण', 'રોગ-ઋણ'),
  L3('marriage', 'विवाह', 'લગ્નજીવન'),
  L3('longevity', 'आयु', 'આયુ'),
  L3('fortune', 'भाग्य', 'ભાગ્ય'),
  L3('work', 'कर्म', 'કર્મ'),
  L3('gains', 'लाभ', 'લાભ'),
  L3('losses', 'व्यय', 'વ્યય')
];

const MLG = L3('Moon as lagna', 'चन्द्र लग्न', 'ચંદ્ર લગ્ન');
const HIC = [null, 'user', 'coins', 'flag', 'home', 'child', 'pulse', 'heart', 'hourglass', 'diya', 'brief', 'trend', 'out'];

const S = {
  view: 'k',
  mode: 'n',
  from: 'l',
  clock: Date.now(),
  live: true,
  rate: 1,
  play: true,
  t: 0,
  sel: null,
  house: 0,
  nak: 0,
  nf: null,
  hov: null,
  K: 1,
  kk: 1,
  gv: 0,
  filter: null,
  lit: 'lit',
  trails: true,
  figs: true,
  sway: true,
  dom: { l: 0, r: 0, t: 64, b: 92 },
  T: 0,
  intro: 0,
  tour: null,
  q: 2,
  auto: true,
  step: null
};

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .5, 2600);

const POS = {},
      SEAL = {},
      BELT = [],
      SLOT = {},
      Eng = { o: null, L: null, occ: null, tr: null, key: '', at: 0, t: 0 };

PL.forEach(p => {
  POS[p] = {
    lon: 0,
    lat: 0,
    dist: 0,
    sign: 1,
    w: V3(),
    dir: V3(),
    sun: V3(1, 0, 0),
    sx: 0,
    sy: 0,
    sr: 0,
    front: true
  };

  SEAL[p] = { w: V3(), sx: 0, sy: 0, sr: 0, front: true };
});

/* ── which chart, which place ── */
const placeNow = () => S.mode === 'n' ? PLACE.b : PLACE.w;

/* another chart, and if one likes another mode: the grahas walk to its moment, and the wheel turns to its lagna */
function openChart(x, m) {
  const go = () => {
    C = makeChart(x.t, x.at);
    C.id = x.id;
    C.x = x;
    PLACE.b = x.at;
    PLACE.w = People.place(x);
    DH.h = null;

    for (const p in RT)
      RT[p].h = null;

    Eng.key = '';

    if (m) S.mode = m;
  };

  if (S.ready && (S.mode !== 'g' || m && m !== 'g'))
    travel(go);
  else {
    go();

    if (S.ready) think(true);
  }
}

/* another place for the live sky */
function goTo(pl) {
  const go = () => {
    PLACE.w = pl;
    Eng.key = '';
  };

  if (S.ready && S.mode !== 'n') travel(go); else go();
}

/* what rises at the shown place at the shown moment; in the live sky it is the lagna. Counted from the Moon the sign of the birth Moon is the first house */
const moonB = () => planet(C, 'Moon');

function rise() {
  const pl = placeNow();
  S.rt = fastT();
  S.asc = AST.asc(S.rt, pl.lat, pl.lon);
  const l = S.from === 'm' ? moonB().sign : S.mode === 'g' ? signOf(S.asc) : C.lagna.sign;

  if (l === LAG) return;
  LAG = l;
  Wheel.lagna(l, S.kk <= 0 || calm() || !S.ready);

  if (S.ready && S.house && !S.drag) frameSel();
}

/* ── what the moment means ── */
const bright = t => drBright(AST.lon('Moon', t), AST.lon('Sun', t));

function think(force) {
  const t = S.t,
        now = performance.now(),
        key = [
          S.mode,
          S.from,
          LAG,
          C.id,
          PL.map(p => POS[p].sign + (p !== 'Sun' && p !== 'Moon' && goesBack(p, t) ? 'r' : '')).join(),
          lang
        ].join('|');

  /* a new sign, station or lagna: at once (in fast time four times a second); else soon after a leap in time, and once a second */
  if (!force && now - Eng.at < (key !== Eng.key ? (Math.abs(S.rate) > 3600 && !S.live ? 240 : 0) : Math.abs(t - Eng.t) > 18e5 ? 240 : 900))
    return;

  const fresh = key !== Eng.key;
  Eng.key = key;
  Eng.at = now;
  Eng.t = t;
  Eng.tr = grahasAt(t);

  /* the live sky alone is read as the chart of a child born here now; together with a birth chart, or counted from the birth Moon, it is read as a transit over that chart */
  if (!overB() && S.mode === 'g') {
    Eng.o = { c: passingChart(t, LAG, Eng.tr), lag: LAG, items: Eng.tr, tr: [] };
    Eng.L = { natal: {}, tr: drBuild(Eng.o).natal };
  } else {
    Eng.o = { c: C, lag: LAG, items: C.planets, tr: S.mode === 'n' ? [] : Eng.tr };
    Eng.L = drBuild(Eng.o);
  }

  const bn = drBright(planet(C, 'Moon').lon, planet(C, 'Sun').lon), bt = bright(t), occ = {};

  for (let s = 1; s <= 12; s++) occ[s] = { n: [], tr: [] };
  C.planets.forEach(x => occ[x.sign].n.push({ p: x.p, v: drNature(x.p, C.planets, bn).v }));

  if (S.mode !== 'n') Eng.tr.forEach(x => occ[x.sign].tr.push({ p: x.p, v: drNature(x.p, Eng.tr, bt).v }));

  for (let s = 1; s <= 12; s++) {
    const q = occ[s], a = S.mode === 'g' ? q.tr : q.n.concat(q.tr), up = a.some(x => x.v > 0), dn = a.some(x => x.v < 0);
    q.all = a;
    q.tone = !a.length ? 'none' : up && dn ? 'warn' : up ? 'ok' : 'risk';
  }

  Eng.occ = occ;

  if (fresh || force) UI.sync(fresh);
}

const layerOf = () => S.mode === 'n' ? 'natal' : 'tr';

/* is the passing sky read over the open birth chart? */
const overB = () => S.mode === 'b' || S.mode === 'g' && S.from === 'm';

const looks = () => {
  /* the belts to show now */
  if (!Eng.L) return [];

  if (S.sel) {
    const L = Eng.L[S.sel.layer];

    return L ? L[S.sel.p].map(d => ({ d, layer: S.sel.layer })) : [];
  }

  if (S.house) {
    const L = Eng.L[layerOf()], o = [];
    PL.forEach(p => L[p].forEach(d => {
      if (d.h === S.house) o.push({ d, layer: layerOf() });
    }));

    return o.slice(0, 9);
  }

  return [];
};

/* ── places of the planets inside a house of the chart ── */
const PACK = {};

function pack(h, n) {
  const key = h + '.' + n;

  if (PACK[key]) return PACK[key];
  const W0 = 27, H0 = 40.5, sn = snBox(h), V = KB_POLY[h].split(' ').map(q => q.split(',').map(Number)), y0 = Math.min(...V.map(a => a[1])), y1 = Math.max(...V.map(a => a[1])), cx = V.reduce((a, q) => a + q[0], 0) / V.length, cy = (y0 + y1) / 2;
  let best = null;

  for (let s = 1; s > .44 && !best; s -= .07) {
    const w = W0 * s, hh = H0 * s, gap = 3.2 * s;

    for (let R = 1; R <= 5; R++) {
      const tot = R * hh + (R - 1) * 2;

      if (tot > y1 - y0 - 4) break;

      for (let i = 0; i <= 26; i++) {
        const y = y0 + 2 + (y1 - y0 - 4 - tot) * i / 26, rows = [];
        let cap = 0;

        for (let r = 0; r < R; r++) {
          const a = y + r * (hh + 2), sp = kbSpan(h, a, a + hh, 3.2, [sn]);
          const c = sp ? Math.floor((sp[1] - sp[0] + gap) / (w + gap)) : 0;
          rows.push({ a, sp, c });
          cap += c;
        }

        if (cap < n) continue;
        const mid = y + tot / 2, cost = Math.abs(mid - cy) * .5 + R * 3 + Math.max(0, cap - n) * .2 + (R > n ? 99 : 0);

        if (!best || cost < best.cost) best = { cost, rows, s, w, hh, gap };
      }
    }

    if (best) {
      let left = n;
      const act = best.rows;
      act.forEach(r => r.k = 0);

      while (left > 0) {
        const r = act.filter(r => r.k < r.c).sort((a, b) => a.k / a.c - b.k / b.c || b.c - a.c)[0];
        r.k++;
        left--;
      }

      const P = [];
      act.forEach(r => {
        if (!r.k) return;
        const g = Math.min(best.gap * 3.2, Math.max(best.gap, (r.sp[1] - r.sp[0] - r.k * best.w) / (r.k + 1))), tw = r.k * best.w + (r.k - 1) * g, x = clamp(cx - tw / 2, r.sp[0], r.sp[1] - tw);

        for (let i = 0; i < r.k; i++)
          P.push([(x + best.w / 2 + i * (best.w + g) - 200) * SC, (200 - (r.a + best.hh * .30)) * SC]);
      });

      return PACK[key] = { P, s: best.s };
    }
  }

  return PACK[key] = {
    P: Array.from({
      length: n
    }, (_, i) => [(cx - 200) * SC + (i % 4 - 1.5) * 7, (200 - cy) * SC + (Math.floor(i / 4) - .5) * 9]),
    s: .42
  };
}

/* where the name of the sign stands: at the corner nearest to the middle of the chart */
function snAt(h) {
  const V = KB_POLY[h].split(' ').map(q => q.split(',').map(Number)), a = V.reduce((p, q) => Math.hypot(q[0] - 200, q[1] - 200) < Math.hypot(p[0] - 200, p[1] - 200) ? q : p), side = [3, 5, 9, 11].includes(h);
  const cx = V.reduce((s, q) => s + q[0], 0) / V.length, cy = V.reduce((s, q) => s + q[1], 0) / V.length;

  if (side) return [a[0] + Math.sign(cx - a[0]) * 34, a[1]];

  if (h === 4 || h === 10) return [a[0] + (h === 4 ? -37 : 37), 200];

  return [a[0], a[1] + Math.sign(cy - a[1]) * 35];
}

const snBox = h => {
  const p = snAt(h);

  return { x1: p[0] - 23, x2: p[0] + 23, y1: p[1] - 10, y2: p[1] + 10 };
};

function slots(dt) {
  const want = {}, sm = 1 - .14 * Wheel.W.tr.value;

  for (let s = 1; s <= 12; s++) {
    const p = Wheel.P[s], m = p.mx, a = [];

    if (S.mode !== 'g') C.planets.forEach(x => {
      if (x.sign === s) a.push([S.mode === 'n' ? 't' : 'n', x.p, x.lon]);
    });

    if (S.mode !== 'n') PL.forEach(p => {
      if (POS[p].sign === s) a.push(['t', p, POS[p].lon]);
    });

    if (!a.length) continue;
    a.sort((x, y) => x[2] - y[2]);
    const A = pack(p.a, a.length), B = m ? pack(p.b, a.length) : A, z = (i, j) => p.cen[j] + (mix(A.P[i][j], B.P[i][j], m) - p.cen[j]) * sm;
    a.forEach((x, i) => want[x[0] + x[1]] = [z(i, 0), z(i, 1), mix(A.s, B.s, m) * sm, s]);
  }

  for (const id in want) {
    const w = want[id], q = SLOT[id] || (SLOT[id] = { x: w[0], y: w[1], s: w[2] });

    if (dt == null) {
      q.x = w[0];
      q.y = w[1];
      q.s = w[2];
    } else {
      if (q.sg === w[3]) {
        q.x += Wheel.P[q.sg].dx;
        q.y += Wheel.P[q.sg].dy;
      }

      /* it stands on its panel and goes with it */q.x = damp(q.x, w[0], 5.5, dt);
      q.y = damp(q.y, w[1], 5.5, dt);
      q.s = damp(q.s, w[2], 5.5, dt);
    }

    q.sg = w[3];
    q.on = true;
  }

  for (let s = 1; s <= 12; s++) Wheel.P[s].dx = Wheel.P[s].dy = 0;

  for (const id in SLOT) if (!want[id]) {
    SLOT[id].on = false;
    SLOT[id].sg = 0;
  }
}

/* ── time ── */
const shownT = () => S.mode === 'n' ? C.t : S.live ? Date.now() : S.clock;

/* one turn of the sky, in milliseconds */
const SID = 86164090.5;

/* a day or a month per second: the ground keeps one hour of the stars, so the sky stands still and only the grahas walk */
function fastT() {
  const f = S.fast = S.mode !== 'n' && !S.live && S.play && Math.abs(S.rate) >= 86400;

  if (f) {
    if (S.rt0 == null) S.rt0 = S.t;

    return S.rt0 + Math.round((S.t - S.rt0) / SID) * SID;
  }

  S.rt0 = null;
  return S.t;
}

const settle = () => {
  if (S.fast && S.rt) travel(() => {
    S.clock = S.rt;
  });
};

function travel(fn) {
  /* change the moment and let the planets walk there */
  const from = {};
  PL.forEach(p => {
    from[p] = { lon: POS[p].lon, lat: POS[p].lat, dist: POS[p].dist };
  });

  const t0 = S.t;
  S.eq = S.ready ? Earth.g.quaternion.clone() : null;
  fn();
  S.t = shownT();
  S.fwd = S.t >= t0;
  S.mq = S.ready && S.T > .1 ? MQ.setFromRotationMatrix(MS).clone() : null;
  S.trav = calm() || Math.abs(S.t - t0) < 3e5 ? null : {
    a: 0,
    d: clamp(1.1 + Math.log10(1 + Math.abs(S.t - t0) / DAY) * .42, 1.1, 2.8),
    from
  };

  rise();
  think(true);
}

function sky(dt) {
  if (S.mode !== 'n' && !S.live && S.play) {
    S.clock = clamp(S.clock + dt * 1000 * S.rate, T_MIN, T_MAX);

    if (S.clock === T_MIN || S.clock === T_MAX) S.play = false;
  }

  S.t = shownT();
  const v = S.trav;

  if (v) {
    v.a += dt / v.d;

    if (v.a >= 1) S.trav = null;
  }

  const e = S.trav ? ease(v.a) : 1;
  PL.forEach(p => {
    const q = POS[p], z = AST.pos(p, S.t), old = q.sign;
    let lon = z.lon, lat = z.lat, dist = z.dist;

    if (S.trav) {
      const f = v.from[p], node = p === 'Rahu' || p === 'Ketu';
      let d = AST.wrap(lon - f.lon);

      if ((S.fwd === node)) d -= 360;

      if (Math.abs(d) < .5) d = AST.w180(lon - f.lon);
      lon = AST.wrap(f.lon + d * e);
      lat = mix(f.lat, lat, e);
      dist = mix(f.dist, dist, e);
    }

    q.lon = lon;
    q.lat = lat;
    q.dist = dist;
    q.sign = Math.floor(lon / 30) + 1;
    q.real = z;
    dirOf(lon, lat, q.dir);
    const s = AST.sunDir(p === 'Rahu' || p === 'Ketu' ? null : p, S.t);
    q.sun.set(...s);

    if (old !== q.sign && !S.trav && S.ready) {
      Wheel.P[q.sign].fl = 1;

      if (S.mode !== 'n' && Math.abs(S.rate) <= 86400) UI.crossed(p, q.sign);
    }
  });
}

/* ── the three cameras ── every one goes softly to its own aim */
const cams = {
        k: { yaw: .0, pit: .05, z: 1, tx: 0, ty: 0 },
        c: { yaw: 2.2, pit: .46, z: 1, tx: 0, ty: -5, tz: 0 },
        s: { az: 180, alt: 20, fov: 60 }
      },
      aim = JSON.parse(JSON.stringify(cams));

cams.k.yaw = aim.k.yaw = -.26;
cams.k.pit = aim.k.pit = .24;

const MQ = new THREE.Quaternion(),
      pose = { c: { p: V3(), q: new THREE.Quaternion(), f: 38 }, s: { p: V3(), q: new THREE.Quaternion(), f: 72 } },
      MM = new THREE.Matrix4(),
      MS = new THREE.Matrix4(),
      MI = new THREE.Matrix4(),
      v1 = V3(),
      v2 = V3(),
      UP = V3(0, 1, 0),
      ZEN = V3(0, 1, 0);

/* the part of the picture that no panel covers. When a panel opens or closes, the picture glides over to its new place (roomNow is the place it glides to) */
const roomNow = () => {
        const d = S.dom;

        return {
          w: Math.max(200, G.w - d.l - d.r),
          h: Math.max(200, G.h - d.t - d.b),
          x: d.l + (G.w - d.l - d.r) / 2,
          y: d.t + (G.h - d.t - d.b) / 2
        };
      },
      room = { at: '' },
      free = () => room.at ? room : roomNow();

function glide(dt) {
  const r = roomNow(), at = G.w + 'x' + G.h, k = room.at !== at || calm() ? 1e6 : 7;

  for (const j in r)
    room[j] = damp(room[j] || 0, r[j], k, dt);

  room.at = at;
}

function fit(half, halfH, f) {
  const F = free(), t = Math.tan(f * DEG / 2);
  return Math.max(halfH / (t * F.h / G.h), half / (t * (F.w / G.h)));
}

/* the distance from which the whole ring is seen */
const slim = () => clamp((1.25 - free().w / free().h) / .7),
      ringD = () => {
        const n = slim();
        return fit(mix(112, 96, n), 66, 38) * mix(1.12, 1.0, n);
      };

function cameras(dt) {
  glide(dt);
  const kz = calm() ? 60 : 4.2;

  for (const k in cams) for (const j in cams[k])
    cams[k][j] = damp(cams[k][j], aim[k][j], j === 'z' || j === 'fov' ? 5 : kz, dt);

  const sw = S.sway && !calm() && !S.drag ? 1 : 0;
  S.sw = damp(S.sw || 0, sw, 1.5, dt);
  const wob = Math.sin(S.T * .32) * .075 * S.sw, wob2 = Math.sin(S.T * .21 + 1) * .03 * S.sw;

  if (S.view === 'c' && !S.sel && !S.house && !S.nak && !S.drag && S.sway && !calm()) aim.c.yaw += dt * .018;
  const orbit = (o, yaw, pit, dist, tx, ty, tz) => {
    o.p.set(tx + Math.sin(yaw) * Math.cos(pit) * dist, ty + Math.sin(pit) * dist, tz + Math.cos(yaw) * Math.cos(pit) * dist);
    o.q.setFromRotationMatrix(MM.lookAt(o.p, v1.set(tx, ty, tz), UP));
  };

  const nar = slim(), a = cams.k, b = cams.c, c = cams.s, K = ease(S.kk);

  /* chart ↔ ring: one flight around the middle, a little farther away on the way */
  orbit(
    pose.c,
    mix(b.yaw, near(b.yaw, a.yaw + wob), K),
    mix(clamp(b.pit + nar * .12, -1.45, 1.45), a.pit + wob2, K),
    mix(ringD() * b.z, fit(92, 91, 34) * a.z, K) * (1 + .34 * Math.sin(Math.PI * K)),
    mix(b.tx, a.tx, K),
    mix(b.ty, a.ty, K),
    mix(b.tz, 0, K)
  );

  const az = c.az * DEG, al = c.alt * DEG;
  v1.set(Math.sin(az) * Math.cos(al), Math.sin(al), -Math.cos(az) * Math.cos(al)).applyMatrix4(MI);
  ZEN.set(0, 1, 0).applyMatrix4(MI);
  pose.s.q.setFromRotationMatrix(MM.lookAt(v2.set(0, 0, 0), v1, ZEN));
  pose.s.f = c.fov * mix(1.12, 1, smooth(.8, 1, free().w / free().h));
  const g = S.gv, P = cam.position;
  P.copy(pose.c.p);
  cam.quaternion.copy(pose.c.q);
  let f = mix(38, 34, K);

  if (g > 0) {
    const e = smooth(0, .56, g);
    P.lerp(v2.copy(ZEN).multiplyScalar(10.2), Math.pow(e, 1.35));

    if (g >= .55) P.set(0, 0, 0);
    cam.quaternion.slerp(pose.s.q, smooth(.06, .62, g));
    f = mix(f, pose.s.f, smooth(.1, .8, g));
  }

  f = closeUp(dt, f);
  cam.fov = f;
  cam.aspect = G.w / G.h;
  const F = free();
  cam.setViewOffset(G.w, G.h, (G.w / 2 - F.x), (G.h / 2 - F.y) * (1 - .6 * g * (1 - ease(S.cl || 0))), G.w, G.h);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  U.uCam.value.copy(P);
}

/* the local axes of a place at a moment: x east, y up, z south */
function frameOf(t, pl, M) {
  const m = AST.sky(t, pl.lat, pl.lon);
  return M.set(m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, 0, 0, 0, 1);
}

const MF = new THREE.Matrix4();

/* standing on the ground: turn to the chosen graha or house, where it is at this moment, and stay with it */
function aimSky() {
  /* a Moon at a month a second goes round once a second: let it pass, do not spin after it */
  if (!S.sel && !S.house && !S.nak || S.fly) return;
  const t = S.fast ? S.rt : shownT(), s = aim.s, n = S.sel && S.sel.layer === 'natal';
  let lon, lat = 0;

  if (S.nak)
    lon = (S.nak - .5) * Nak.NQ;
  else if (S.house)
    lon = ((LAG + S.house - 2) % 12 + .5) * 30;
  else if (n)
    lon = planet(C, S.sel.p).lon;
  else {
    const z = S.fast ? POS[S.sel.p] : AST.pos(S.sel.p, t);
    lon = z.lon;
    lat = z.lat;
  }

  const h = dirOf(lon, lat, v1).applyMatrix4(frameOf(t, placeNow(), MF));
  s.az = near(s.az * DEG, Math.atan2(h.x, -h.z)) / DEG;
  s.alt = clamp(Math.asin(clamp(h.y, -1, 1)) / DEG + (S.nak ? 16 : S.house ? 4 : 2), -55, 75);
}

function frameSel() {
  /* after a choice: turn so that planet and houses are all in the picture */
  const c = aim.c, k = aim.k;
  S.follow = !!(S.sel || S.house || S.nak);

  if (S.view === 's') aimSky();

  if (S.sel) {
    const n = S.sel.layer === 'natal' && S.mode === 'b', lon = n ? planet(C, S.sel.p).lon : POS[S.sel.p].lon, l = lon * DEG, r = n ? RR : GD[S.sel.p][1];
    c.yaw = near(c.yaw, Math.PI / 2 + l + .62);
    c.pit = .52;
    c.z = .86;
    c.tx = Math.cos(l) * r * .20;
    c.tz = -Math.sin(l) * r * .20;
    c.ty = -6;
    const id = (n ? 'n' : 't') + S.sel.p, q = SLOT[id];

    if (q) {
      k.tx = q.x * .10;
      k.ty = q.y * .06;
      k.yaw = clamp(q.x / 84 * -.30, -.32, .32);
      k.pit = .20;
      k.z = .98;
    }
  } else if (S.house) {
    const l = ((LAG + S.house - 2) % 12 + .5) * 30 * DEG;
    c.yaw = near(c.yaw, Math.PI / 2 + l + .28);
    c.pit = .40;
    c.z = .84;
    c.tx = Math.cos(l) * 16;
    c.tz = -Math.sin(l) * 16;
    c.ty = -7;
    const p = Wheel.house(S.house);
    k.tx = p.cen[0] * .12;
    k.ty = p.cen[1] * .08;
    k.yaw = clamp(p.cen[0] / 84 * -.26, -.3, .3);
    k.pit = .14;
    k.z = .98;
  } else if (S.nak) {
    const l = (S.nak - .5) * Nak.NQ * DEG;

    /* u: how many points of the picture one unit shall have, so that the small letters can be read */
    const F = free(), u = clamp(Math.min(F.w, F.h * 1.5) / 75, 6.2, 10);
    c.yaw = near(c.yaw, -Math.PI / 2 + l + .12);
    c.pit = .13;
    c.z = clamp((G.h / (2 * Math.tan(19 * DEG) * u) - 40) / ringD(), .13, .6);
    c.tx = Math.cos(l) * 60;
    c.tz = -Math.sin(l) * 60;
    c.ty = HH + 3;
    k.tx = k.ty = 0;
    k.yaw = -.2;
    k.pit = .2;
    k.z = 1;
  } else {
    c.tx = c.tz = 0;
    c.ty = -5;
    c.z = 1;
    c.pit = .46;
    k.tx = k.ty = 0;
    k.yaw = -.26;
    k.pit = .24;
    k.z = 1;
  }
}

const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));

/* a close look: the planet's own face fills the picture; one may walk around it */
const nearP = { yaw: 0, pit: .1, z: 1 },
      nearA = { yaw: 0, pit: .1, z: 1 },
      CT = V3(),
      Z1 = V3(),
      QN = new THREE.Quaternion();

const NB = { w: V3(), n: V3(), r: 4.6, sign: true },
      SB = {},
      EB = { w: V3(), r: 9 },
      body = () => {
        if (S.earth) return EB;

        if (S.sel) return (S.sel.layer === 'natal' && S.mode === 'b' ? SEAL : POS)[S.sel.p];

        if (S.nak) {
          const l = (S.nak - .5) * Nak.NQ * DEG;
          NB.w.set(Math.cos(l) * RR, Nak.SY - 4.4, -Math.sin(l) * RR);
          NB.n.set(-Math.cos(l), 0, Math.sin(l));
          return NB;
        }

        if (!S.house) return null;
        const a = Figures.A[(LAG + S.house - 2) % 12 + 1];
        SB.w = a.w;
        SB.r = a.r * .47;
        SB.n = a.n;
        SB.sign = true;
        return SB;
      };

/* the deva stands beside his graha when there is room for both. DV: his place, counted from the graha in its own radius; he keeps it while one walks around */
const DV = V3(), DF = V3(0, 0, 1), DW = V3(), CC = V3(), RV = V3();

const roomy = () => roomNow().w > 300;

/* how free the view is from P to the middle of a body at Z with radius rz: 0 = the ball at w (radius r) stands in between, 1 = nothing in the way */
const B1 = V3(), B2 = V3();

function freeOf(P, Z, rz, w, r) {
  B1.copy(Z).sub(P);
  const d = B1.length() || 1;
  B1.divideScalar(d);
  B2.copy(w).sub(P);
  const a = B2.dot(B1);

  if (a < -r * 1.6 || a > d - rz * .4) return 1;
  const side = B2.addScaledVector(B1, -a).length(), lim = r * 1.9 + rz * 1.7 * clamp(a / d);
  return smooth(lim * .85, lim * 1.25, side);
}

/* the same for the deva, who is wide and flat: every ball steps aside that is not wholly behind him or clear of his sides */
function freeFlat(P, Z, rz, w, r) {
  B1.copy(Z).sub(P);
  const d = B1.length() || 1;
  B1.divideScalar(d);
  B2.copy(w).sub(P);
  const a = B2.dot(B1);

  if (a < r * .5 || a > d + r + rz * .4) return 1;
  const m = d / a, x = B2.addScaledVector(B1, -a).length() * m, lim = rz * .86 + r * m;
  return smooth(lim * .94, lim * 1.16, x);
}

/* how much a ball far behind meets the edge of the body one looks at: two discs in one another are hard to read */
function inLine(P, Z, rz, w, r) {
  B1.copy(Z).sub(P);
  const d = B1.length() || 1;
  B1.divideScalar(d);
  B2.copy(w).sub(P);
  const a = B2.dot(B1);

  if (a < d) return 0;
  const m = d / a, x = B2.addScaledVector(B1, -a).length() * m, R = rz + r * m;
  return 1 - smooth(R * .80, R * 1.10, x);
}

/* the wall of the ring between the eye and a body: frames and sculptures would stand in the way */
function wall(P, Z) {
  const x = Z.x - P.x, z = Z.z - P.z, a = x * x + z * z, b = P.x * x + P.z * z, D = b * b - a * (P.x * P.x + P.z * P.z - RR * RR);

  if (D < 0 || a < 1e-6) return 0;

  for (const s of [-1, 1]) {
    const t = (-b + s * Math.sqrt(D)) / a;

    if (t > 0 && t < 1 && Math.abs(P.y + (Z.y - P.y) * t) < HH + 7) return 1;
  }

  return 0;
}

/* where the deva stands when one looks from the direction (yaw, pitch): at the left of his graha, a little behind */
const lookDir = (y, t, o) => o.set(Math.sin(y) * Math.cos(t), Math.sin(t), Math.cos(y) * Math.cos(t));

function beside(y, t, o) {
  const c = Math.cos(y), s = Math.sin(y), p = Math.sin(t), q = Math.cos(t);
  return o.set(-c * 3.05 - s * q * .5 - p * s * .12, -p * .5 + q * .12, s * 3.05 - c * q * .5 - p * c * .12);
}

function goNear(on) {
  if (on && S.earth) {
    /* to the Earth, to the side where the place lies */
    ZEN.set(0, 1, 0).applyMatrix4(MM.copy(frameOf(S.rt, placeNow(), MF)).transpose());
    nearA.yaw = nearP.yaw = Math.atan2(ZEN.x, ZEN.z) + .30;
    nearA.pit = nearP.pit = clamp(Math.asin(clamp(ZEN.y, -1, 1)) * .72 + .10, -1.1, 1.1);
    nearA.z = .60;
    nearP.z = 1.1;
    S.close = true;
    return;
  }

  if (on && !S.sel && (S.house || S.nak)) {
    /* the sculpture of a sign: from the side on which we already are */
    const q = body();
    v1.copy(cam.position).sub(q.w);

    if (S.kk < .5 && v1.dot(q.n) < 0) v2.copy(q.n).negate(); else v2.copy(q.n);
    nearA.yaw = Math.atan2(v2.x, v2.z) + (S.kk > .5 ? clamp(v1.x * .004, -.3, .3) : .22);
    nearA.pit = .12;
    nearP.yaw = nearA.yaw - (calm() ? 0 : .35);
    nearP.pit = .2;
    nearA.z = 1;
    nearP.z = 1.25;
  }

  if (on && S.sel) {
    S.dv = roomy();
    const q = body(), p = S.sel.p;
    v1.copy(cam.position).sub(q.w).normalize();

    /* from the side where light falls */
    if (S.kk < .5 && S.gv < .5 && q.sun && p !== 'Sun' && p !== 'Rahu' && p !== 'Ketu')
      v1.multiplyScalar(.45).add(q.sun).normalize();

    let yaw = Math.atan2(v1.x, v1.z), pit = clamp(Math.asin(clamp(v1.y, -1, 1)) * .5, -.36, .36);

    if (S.kk < .5 && S.gv < .5) {
      /* of all directions the freest one, as near as possible to the first */
      const R0 = q.r * (p === 'Saturn' ? 1.35 : 1), n = fit(R0 * (S.dv ? 3.75 : 2.5), R0 * (S.dv ? 2.28 : 2.5), 38), P = V3(), E1 = V3();
      let best = null;

      for (const dp of [0, .28, -.28, .55]) for (const dy of [0, .3, -.3, .6, -.6, .95, -.95, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5, 3.1]) {
        const y = yaw + dy, t = clamp(pit + dp, -.6, .6);
        lookDir(y, t, P).multiplyScalar(n).add(q.w);

        if (S.dv) P.addScaledVector(beside(y, t, v2), .5 * q.r);
        let c = Math.abs(dy) * .6 + Math.abs(dp) * .8;
        c += wall(P, q.w) * 3 + wall(P, E1.set(Math.cos(y), 0, -Math.sin(y)).multiplyScalar(q.r * 1.6).add(q.w)) * 1.5;

        if (S.dv) {
          c += wall(P, beside(y, t, v2).multiplyScalar(q.r).add(q.w)) * 2 + (Math.hypot(v2.x, v2.z) > RR - 3 ? 2.6 : 0);
          c += (1 - freeFlat(P, v2, q.r * 1.95, Z1, 9)) * 1.5;
        }

        PL.forEach(o => {
          const b = POS[o];

          if (b !== q) {
            c += (1 - freeOf(P, q.w, q.r, b.w, b.r)) * 4 + inLine(P, q.w, q.r, b.w, b.r) * .75;

            if (S.dv) c += (1 - freeFlat(P, v2, q.r * 1.95, b.w, b.r)) * 2.2;
          }
        });

        c += (1 - freeOf(P, q.w, q.r, Z1, 9)) * 4;

        if (!best || c < best.c) best = { c, y, t };
      }

      yaw = best.y;
      pit = best.t;
    }

    nearA.yaw = nearP.yaw = yaw;
    nearA.pit = nearP.pit = pit;
    nearA.z = 1;
    nearP.z = 1.25;
    lookDir(yaw, pit, DF);
    beside(yaw, pit, DV);
  }

  S.close = !!on && !!(S.sel || S.house || S.nak);
}

function closeUp(dt, f) {
  const q = body(), on = S.close && !!q;

  if (!q) S.close = false;

  if (on) S.lv = !!S.nak;
  S.cl = calm() ? (on ? 1 : 0) : clamp((S.cl || 0) + (on ? dt / 1.9 : -dt / 1.3));

  if (q) {
    CT.copy(q.w);
    S.cr = q.r;
    S.cs = !!q.sign;
  }

  for (const j in nearP)
    nearP[j] = damp(nearP[j], nearA[j], 5, dt);

  S.dk = damp(S.dk || 0, S.sel && S.close && S.dv && roomy() ? 1 : 0, calm() ? 60 : 4, dt);

  if (S.cl <= 0) {
    S.dk = 0;
    return f;
  }

  const e = ease(S.cl), r = S.cr * (S.sel && S.sel.p === 'Saturn' ? 1.35 : 1), P = cam.position, hw = mix(2.5, 3.75, S.dk), hh = mix(2.5, 2.28, S.dk);
  CC.copy(CT);

  if (S.gv > .5) {
    RV.crossVectors(CT, ZEN).normalize();
    CC.addScaledVector(RV, -1.5 * S.cr * S.dk);
    QN.setFromRotationMatrix(MM.lookAt(v2.set(0, 0, 0), v1.copy(CC), S.lv ? UP : ZEN));
    cam.quaternion.slerp(QN, e);
    const F = free();
    /* the band of the nakshatras lies slanting in the sky: for reading it is held level, and the land steps aside */ return mix(f, 2 * Math.atan(r * nearP.z / CT.length() * Math.max(hh * G.h / F.h, hw * G.h / F.w)) / DEG, e);
  }

  CC.addScaledVector(DV, .5 * S.cr * S.dk);
  const n = fit(r * hw, r * hh, f) * nearP.z;
  v2.set(Math.sin(nearP.yaw) * Math.cos(nearP.pit), Math.sin(nearP.pit), Math.cos(nearP.yaw) * Math.cos(nearP.pit)).multiplyScalar(n).add(CC);
  P.lerp(v2, e);
  QN.setFromRotationMatrix(MM.lookAt(P, CC, UP));
  cam.quaternion.slerp(QN, smooth(0, .7, S.cl));
  return f;
}

/* a wide lens stretches balls near the edge of the picture; this takes the stretch out again */
const FW = V3(), VD = V3();

function round(w, o) {
  VD.copy(w).sub(cam.position).normalize();
  const c = clamp(FW.dot(VD), .45, 1);
  o.c = c;
  o.e.copy(FW).addScaledVector(VD, -FW.dot(VD));

  if (o.e.lengthSq() > 1e-8) o.e.normalize();

  return o;
}

/* ── one picture ── */
const dm = d => `${Math.floor(d)}°${String(Math.floor(d % 1 * 60)).padStart(2, '0')}′`;

/* LT: over the seals of the nakshatras, for the names of the signs */
const LV = V3(), col = new THREE.Color(), proj = V3(), LT = (Nak.TOP + 4) / 28 + .5;

function toScreen(w, o) {
  proj.copy(w).applyMatrix4(cam.matrixWorldInverse);
  const z = -proj.z;
  proj.applyMatrix4(cam.projectionMatrix);
  o.sx = (proj.x * .5 + .5) * G.w;
  o.sy = (-proj.y * .5 + .5) * G.h;
  o.front = z > 1;
  o.z = z;
  return o;
}

const pxPer = z => G.h / (2 * Math.tan(cam.fov * DEG / 2) * Math.max(z, 1));

function update(dt) {
  S.T += dt * (calm() ? .25 : 1);
  U.uT.value = S.T % 5000;

  /* one after another: ring → ground, chart ↔ ring */
  const kd = calm() ? .02 : 2.5, gd = calm() ? .02 : 2.7;

  if (!S.hold) {
    if (S.view === 'k') {
      if (S.gv > 0) S.gv = Math.max(0, S.gv - dt / gd); else S.kk = Math.min(1, S.kk + dt / kd);
    } else {
      S.kk = Math.max(0, S.kk - dt / kd);

      if (S.view === 's') {
        if (S.kk <= .02) S.gv = Math.min(1, S.gv + dt / gd);
      } else
        S.gv = Math.max(0, S.gv - dt / gd);
    }
  }

  sky(dt);
  rise();
  Wheel.step(dt);
  think();
  slots(dt);
  Nak.rest(dt);
  const pl = placeNow(), rt = S.rt;
  S.fly = !!(S.fast && S.sel && S.sel.layer === 'tr' && S.sel.p === 'Moon' && Math.abs(S.rate) > 6e5);
  frameOf(rt, pl, MS);

  if (S.trav && S.mq) MS.makeRotationFromQuaternion(MQ.setFromRotationMatrix(MS).slerp(S.mq, 1 - ease(S.trav.a)));
  MI.copy(MS).transpose();

  if (S.follow && S.view === 's') aimSky();
  cameras(dt);
  FW.set(0, 0, -1).applyQuaternion(cam.quaternion);
  const g = S.gv, ground = smooth(.50, .56, g), inside = g >= .55, ring = 1;
  const sel = S.sel, LK = looks(), aimS = {};
  LK.forEach(x => {
    const s = S.house ? x.d.fs : x.d.s;
    aimS[s] = aimS[s] ? (aimS[s] === x.d.tone ? x.d.tone : 'warn') : x.d.tone;
  });

  const nakS = S.nak ? nakSigns(S.nak) : null, selSign = sel ? (sel.layer === 'natal' ? planet(C, sel.p).sign : POS[sel.p].sign) : S.house ? (LAG + S.house - 2) % 12 + 1 : 0;

  /* panels */
  for (let s = 1; s <= 12; s++) {
    const p = Wheel.P[s], o = Eng.occ[s], foc = sel || S.house || S.nak, isT = !!aimS[s], own = s === selSign, hv = S.hov && S.hov.k === 'h' && S.hov.s === s, flt = S.filter && !foc ? S.filter.has(s) : null;
    let act = o.all.length ? 1 : 0, tone = o.tone, dim = 1, hot = hv ? .55 : 0, up = hv ? .8 : 0;
    const nearBy = S.cl > 0 && !(S.house && own) ? mix(1, .42, ease(S.cl)) : 1;

    if (sel) {
      if (isT) {
        act = 1;
        tone = aimS[s];
        hot = .42;
        up = .9;
      } else if (own) {
        act = act * .8;
        up = .35;
      } else {
        act *= .22;
        dim = .42;
      }
    } else if (S.house) {
      if (own) {
        hot = .55;
        up = 1.1;
      } else {
        act *= .25;
        dim = isT ? .62 : .42;
      }
    } else if (nakS) {
      if (nakS.includes(s)) {
        hot = .35;
        up = .4;
      } else {
        act *= .3;
        dim = .5;
      }
    } else if (flt != null) {
      if (flt) {
        act = 1;
        tone = S.lit;
        hot = .45;
        up = .8;
      } else {
        dim = .3;
        act *= .2;
      }
    } else if (S.nf) {
      act *= .5;
      dim = .62;
    }

    p.act = damp(p.act, act, 4.5, dt);
    p.dim = damp(p.dim, dim * nearBy, 5, dt);
    p.hot = damp(p.hot, hot, 8, dt);
    p.u0 = damp(p.u0, up, 6, dt);
    p.up = p.u0 + Wheel.W.tr.value * (s & 1) * 1.2;
    /* while the wheel turns every second panel is a little higher, so that neighbours pass each other */p.tone.lerp(TONE[tone], 1 - Math.exp(-5 * dt));
    p.fl = Math.max(0, (p.fl || 0) - dt / 1.8);
    p.u.uFl.value = p.fl;
    p.u.uEl0.value = 1;
    p.n = 0;
  }

  Wheel.W.node.value = POS.Rahu.lon * DEG;
  Wheel.W.cl = S.nak ? 0 : ease(S.cl || 0);
  Wheel.set(S.kk, 1, g * .8 + (1 - S.kk) * .15);

  /* pools of light under the planets */
  const pool = (s, x, y, c, k, r, w) => {
    const p = Wheel.P[s];

    if (p.n > 5) return;
    const i = p.n++;
    p.u.uP.value[i].set(x, y, k, r);
    p.u.uPc.value[i].set(c);
    p.u.uPw.value[i].copy(w);
  };

  /* grahas */
  PL.forEach(p => {
    const q = POS[p],
          P = Wheel.P[q.sign],
          k = P.k,
          sl = SLOT['t' + p] || { x: 0, y: 0, s: 1 },
          b = GD[p],
          node = p === 'Rahu' || p === 'Ketu',
          on = S.sel && S.sel.p === p && (S.sel.layer === 'tr' || S.mode === 'n'),
          hv = S.hov && S.hov.k === 't' && S.hov.p === p;

    const R = mix(shellR(p, q.dist), node ? RR - 5.6 : 91, smooth(0, .55, g));
    LV.copy(q.dir).multiplyScalar(R);
    const bs = Math.sin(k * Math.PI);
    v1.set(sl.x, sl.y, 9.5 + P.up * 5 + Math.sin(S.T * .9 + sl.x) * .35);
    q.w.copy(LV).lerp(v1, k);
    q.w.y += bs * 16;
    q.e = damp(q.e || 1, on ? 1.28 : hv ? 1.14 : 1, 7, dt);
    let r = mix(b[0] * mix(1, .72, g), KR[p] * sl.s * 1.02, k) * q.e;

    /* in the close look a body that comes in between steps aside; by a sign of the ring only its own guests stay, in the chart they would stand on the sculpture, so there it stands alone */
    q.hk = damp(
      q.hk == null ? 1 : q.hk,
      S.close && S.cl > .05 && (g < .5 || S.cs) && q !== body() ? S.cs && (q.sign === selSign) === (S.kk > .5) ? 0 : Math.min(
        freeOf(cam.position, CT, S.cr * (S.cs ? 2.2 : 1), q.w, r),
        S.dk > .05 ? freeFlat(cam.position, DW, S.cr * 1.95, q.w, r) : 1
      ) : 1,
      5,
      dt
    );

    r *= Math.max(q.hk, .002);
    const low = inside && v2.copy(q.dir).applyMatrix4(MS).y < -.01, dim = (sel && !on ? .40 : S.house && !LK.some(x => x.d.p === p) && q.sign !== selSign ? .35 : 1) * (low ? .55 : 1);
    q.d = damp(q.d == null ? 1 : q.d, dim, 6, dt);
    Graha.place(p, {
      pos: q.w,
      r,
      dir: q.dir,
      sun: q.sun,
      k,
      t: S.T,
      dim: q.d,
      sel: on ? 1 : 0,
      fill: mix(
        (1 - smooth(.4, .7, g)) * (1 + (p === 'Moon' ? .3 : p === 'Mercury' ? 1.2 : 2.4) * smooth(-.25, .6, -v1.copy(cam.position).sub(q.w).normalize().dot(q.sun))),
        1,
        k
      ),

      lon: q.lon * DEG,
      sq: round(q.w, q.sq || (q.sq = { e: V3(), c: 1 }))
    });

    q.r = r;
    toScreen(q.w, q);
    q.sr = r * pxPer(q.z);
    q.on = q.front && q.sx > -60 && q.sx < G.w + 60 && q.sy > -60 && q.sy < G.h + 60;
    const f = q.lon / 30 % 1;
    pool(
      q.sign,
      mix((f - .5) * 52.36, sl.x - P.cen[0], k),
      mix(RR * Math.tan(q.lat * DEG), sl.y - P.cen[1], k),
      GC[p],
      .85 * q.d * (p === 'Sun' ? 1 - .72 * ground * (S.day || 0) : 1),
      mix(5.5, r * 1.75, k),
      q.w
    );
  });

  /* birth planets as gems, when both are shown */
  const both = S.mode === 'b' ? 1 : 0;
  S.gem = damp(S.gem || 0, both, 4, dt);
  Gems.g.visible = S.gem > .01;

  if (Gems.g.visible) C.planets.forEach((x, i) => {
    const q = SEAL[x.p],
          P = Wheel.P[x.sign],
          k = P.k,
          sl = SLOT['n' + x.p] || { x: P.cen[0], y: P.cen[1], s: .8 },
          l = x.lon * DEG,
          on = S.sel && S.sel.p === x.p && S.sel.layer === 'natal',
          hv = S.hov && S.hov.k === 'n' && S.hov.p === x.p;

    q.w.set(Math.cos(l) * (RR - 4.4), 0, -Math.sin(l) * (RR - 4.4)).lerp(v1.set(sl.x, sl.y, 9 + P.up * 5), k);
    q.w.y += Math.sin(k * Math.PI) * 16;
    q.e = damp(q.e || 1, on ? 1.35 : hv ? 1.18 : 1, 7, dt);
    const dim = S.sel && !on ? .45 : S.house && x.sign !== selSign ? .4 : 1;
    q.d = damp(q.d == null ? 1 : q.d, dim, 6, dt);
    v2.set(-Math.cos(l), 0, Math.sin(l)).lerp(v1.set(0, 0, 1), k).normalize();

    if (!inside && k < .5 && v1.copy(cam.position).sub(q.w).dot(v2) < 0) v2.negate();
    q.hk = damp(
      q.hk == null ? 1 : q.hk,
      S.close && S.cl > .05 && (g < .5 || S.cs) && q !== body() ? S.cs && (x.sign === selSign) === (S.kk > .5) ? 0 : Math.min(
        freeOf(cam.position, CT, S.cr * (S.cs ? 2.2 : 1), q.w, 3),
        S.dk > .05 ? freeFlat(cam.position, DW, S.cr * 1.95, q.w, 3) : 1
      ) : 1,
      5,
      dt
    );

    const r = mix(2.5, 3.0 * sl.s, k) * q.e * S.gem * Math.max(q.hk, .002);
    Gems.place(x.p, { pos: q.w, r, n: v2, t: S.T, i, dim: q.d, sel: on ? 1 : [0, 1, .7, .45][dashaOf(x.p)] });
    q.r = r;
    toScreen(q.w, q);
    q.sr = r * 1.45 * pxPer(q.z);
    q.on = q.front && S.gem > .5;
    const f = x.lon / 30 % 1;
    pool(
      x.sign,
      mix((f - .5) * 52.36, sl.x - P.cen[0], k),
      mix(0, sl.y - P.cen[1], k),
      GEM[x.p],
      .4 * q.d * S.gem,
      mix(4.2, r * 1.7, k),
      q.w
    );
  });

  windows();
  Wheel.W.sun.value.copy(POS.Sun.w);
  Wheel.W.sunK.value = POS.Sun.d * mix(1, .35, g);

  for (let s = 1; s <= 12; s++) {
    const p = Wheel.P[s];

    for (let i = p.n; i < 6; i++) p.u.uP.value[i].z = 0;
    const mine = S.house && s === selSign && S.close, crowd = Eng.occ[s].all.length && !mine ? p.k : 0;
    const wait = S.fg0 != null && S.T < S.fg0 + .45 + (12 - s) * .20;
    p.fg = damp(p.fg == null ? 1 : p.fg, S.figs && !wait ? (p.dim < .6 && !(S.cl > 0) ? .62 : 1) : 0, S.figs ? 2.6 : 5, dt);
    p.cr = damp(p.cr || 0, crowd, 4, dt);
    p.co = damp(p.co || 0, g < .5 && p.k < .5 && !mine ? hides(s) : 0, 6, dt);
    p.u.uSol.value = damp(p.u.uSol.value, mine ? 1 : 0, 4, dt);
    Figures.set(s, p.fg, p.cr, p.co, mine ? 0 : ease(S.cl || 0));
  }

  /* the deva beside his graha */
  const dq = S.sel ? body() : null;

  if (dq && S.cl > 0) {
    if (inside) {
      RV.crossVectors(CT, ZEN).normalize();
      DW.copy(CT).addScaledVector(RV, -3.05 * S.cr).addScaledVector(ZEN, .12 * S.cr);
      v2.copy(CT).negate();
      Devata.set(S.sel.p, S.dk * smooth(.25, .7, S.cl), DW, v2, ZEN, S.cr * 1.95, dq, dt);
    } else {
      DW.copy(DV).multiplyScalar(S.cr).add(CT);
      Devata.set(S.sel.p, S.dk * smooth(.25, .7, S.cl), DW, DF, UP, S.cr * 1.95, dq, dt);
    }
  } else
    Devata.set(null, 0, null, null, null, 0, null, dt);

  /* belts */
  const have = new Set();
  Belts.B.forEach((b, i) => {
    const x = LK[i];
    b.on = !!x && (!S.trav);

    if (x) {
      const id = x.layer + x.d.p + x.d.n + (S.house ? 'h' : '');

      if (b.id !== id) {
        b.id = id;
        b.g = -(i * .16);
        b.a = 0;
        b.dur = .95;
      }

      const n = x.layer === 'natal' && S.mode === 'b', src = n ? SEAL[x.d.p] : POS[x.d.p];
      b.x = x;
      Belts.put(i, src.w, src.r, x.d.s, {
        tone: TONE[x.d.tone],
        col: col.set(GC[x.d.p]),
        lane: S.house ? i % 3 : ({ 3: 0, 4: 0, 5: 0, 7: 1, 8: 2, 9: 2, 10: 2 })[x.d.n],
        hot: S.hotBelt === i ? 1 : 0,
        sky: inside
      });
    }
  });

  Belts.step(dt);

  if (S.cl > 0) {
    const k = 1 - ease(S.cl);
    Belts.B.forEach(b => {
      b.u.uA.value *= k;

      if (b.u.uA.value < .004) b.m.visible = false;
    });
  }

  touch(dt, both);
  Trails.set(S.t, (1 - S.kk) * (1 - smooth(0, .5, g)) * (S.trails && !S.trav ? 1 : 0), sel && sel.layer === 'tr' ? sel.p : null);

  /* the birth lagna, and what rises now */
  const gk = (1 - smooth(0, .3, S.kk));
  const gl = S.from === 'm' ? moonB().lon : C.lagna.lon, gw = S.gl === gl;

  if (!gw && (S.g0 || 0) < .03) S.gl = gl;
  S.g0 = damp(S.g0 || 0, !gw || S.mode === 'g' && S.from !== 'm' ? 0 : 1, gw ? 5 : 12, dt);

  if (S.gl != null) Wheel.gate(0, S.gl, gk * .9 * S.g0);
  S.gk = damp(S.gk || 0, S.mode === 'n' || S.fast ? 0 : 1, 5, dt);
  Wheel.gate(1, S.asc, gk * .75 * S.gk);
  const hiP = sel ? (sel.layer === 'natal' && S.mode === 'b' ? planet(C, sel.p).lon : POS[sel.p].lon) : null;
  Nak.hi(0, hiP != null ? Math.floor(hiP / (40 / 3)) + 1 : 0, col.set(sel ? GC[sel.p] : '#fff'), hiP != null ? 1.3 : 0);
  Earth.set(S.fast && Math.abs(S.rate) > 86400 ? rt : S.t, POS.Sun.dir, S.trav && S.eq, S.trav ? ease(S.trav.a) : 1);
  Earth.pin(pl, S.mode === 'n', dt);
  const er = 9 * (1 - smooth(0, .5, S.kk));
  S.ek = damp(
    S.ek == null ? 1 : S.ek,
    S.close && S.cl > .05 && g < .5 ? S.cs ? 0 : Math.min(freeOf(cam.position, CT, S.cr, Z1, 9), S.dk > .05 ? freeFlat(cam.position, DW, S.cr * 1.95, Z1, 9) : 1) : 1,
    5,
    dt
  );

  Earth.g.visible = er > .01 && !inside && S.ek > .01;
  Earth.g.scale.setScalar(Math.max(er * S.ek, .001));
  const sl = POS.Sun.dir, ml = POS.Moon.dir, lit = (1 - Math.cos((POS.Moon.lon - POS.Sun.lon) * DEG)) / 2;
  v1.copy(sl).applyMatrix4(MS);
  v2.copy(ml).applyMatrix4(MS);
  S.day = clamp((v1.y + .12) / .34);
  Sky.set(
    ground,
    MI,
    v1,
    v2,
    lit,
    .2 * (1 - S.kk * .55) * (1 + .5 * g),
    mix(.34, 1.15, ease(S.kk)) * (1 - smooth(0, .45, g)),
    1 - .52 * S.day * ease(S.cl || 0),
    S.lv ? 1 - ease(S.cl || 0) : 1
  );

  Wheel.W.day.value = ground * S.day;
  Wheel.W.lit.value = mix(1, mix(.80, 1.35, S.day), ground);
  Post.bloom = mix(.13, .085, ground * S.day);
  Post.veilC(col.setRGB(mix(.012, .42, S.day), mix(.022, .62, S.day), mix(.07, 1.0, S.day)));
  Post.veil = smooth(.36, .52, g) * (1 - smooth(.57, .78, g)) * .97 + (S.fade || 0);
}

/* a graha, a birth gem or the Earth behind the glass, as we look now: tell the panel (and the next one, when it stands at the border) where to open */
function windows() {
  for (let s = 1; s <= 12; s++) Wheel.P[s].wn = 0;
  const P = cam.position, c0 = P.x * P.x + P.z * P.z - RR * RR, all = Wheel.W.win.value;
  let n = 0;

  if (S.kk < .5 && S.gv < .5 && c0 > 0) {
    const put = (w, r) => {
      const x = w.x - P.x, z = w.z - P.z, a = x * x + z * z, b = P.x * x + P.z * z, D = b * b - a * c0;

      if (D <= 0) return;
      const t = (-b - Math.sqrt(D)) / a;
      const y = Math.abs(P.y + (w.y - P.y) * t);

      if (t <= 0 || t >= 1 || y > HH + 7 + r * 1.4) return;
      const R = r * (1 - smooth(.1, .5, S.kk));

      if (n < 5) all[n++].set(w.x, w.y, w.z, R);

      if (y > HH + 3 + r * 1.4) return;
      const l = Math.atan2(-(P.z + z * t), P.x + x * t), m = r * 1.5 * t / RR, s0 = Math.floor(AST.wrap((l - m) / DEG) / 30) + 1, s1 = Math.floor(AST.wrap((l + m) / DEG) / 30) + 1;

      for (const s of s0 === s1 ? [s0] : [s0, s1]) {
        const p = Wheel.P[s];

        if (p.wn < 3) p.u.uW.value[p.wn++].set(w.x, w.y, w.z, R);
      }
    };

    PL.forEach(p => {
      const q = POS[p];

      if (q.r > .3) put(q.w, q.r * (p === 'Saturn' ? 1.7 : 1.12));
    });

    if (S.gem > .3) C.planets.forEach(x => {
      const q = SEAL[x.p];

      if (q.r > .3) put(q.w, q.r * 1.25);
    });

    if (Earth.g.visible) put(Z1, 9.3);
  }

  for (let s = 1; s <= 12; s++) {
    const p = Wheel.P[s];

    for (let i = p.wn; i < 3; i++) p.u.uW.value[i].w = 0;
  }

  for (; n < 5; n++) all[n].w = 0;
}

/* in the ring: does the sculpture of sign s stand before a graha, or before the Earth, as we look now? */
const HB = {};

function hides(s) {
  const a = Figures.A[s], o = toScreen(a.w, HB), r = a.r * .8 * pxPer(o.z);

  if (!o.front) return 0;
  let k = 0;
  const t = (q, w) => {
    if (q.z > o.z + 4) {
      const d = Math.hypot(q.sx - o.sx, q.sy - o.sy) - q.sr - r;

      if (d < 0) k = Math.max(k, w);
    }
  };

  PL.forEach(p => t(POS[p], 1));

  if (S.gem > .3) C.planets.forEach(x => {
    if (SEAL[x.p].sx != null) t(SEAL[x.p], .75);
  });

  return k;
}

/* 1 mahadasha, 2 antardasha, 3 pratyantar: the lords of the shown moment */
const DSN = [
        null,
        L3('mahadasha', 'महादशा', 'મહાદશા'),
        L3('antardasha', 'अंतर्दशा', 'અંતર્દશા'),
        L3('pratyantar', 'प्रत्यंतर', 'પ્રત્યંતર')
      ],
      DH = { h: null, r: null };

const dashaOf = p => {
  const h = Math.floor(S.t / 36e5);

  if (DH.h !== h) {
    DH.h = h;
    DH.r = S.t >= C.t ? running(C, S.t) : null;
  }

  const r = DH.r;
  return !r ? 0 : r.md && r.md.l === p ? 1 : r.ad && r.ad.l === p ? 2 : r.pd && r.pd.l === p ? 3 : 0;
};

/* a live planet on a birth degree: a thread of light between the two */
const ORB = 10 / 3, Z0 = V3();

function touch(dt, both) {
  Links.B.forEach(q => {
    q.on = false;
    q.x = null;
  });

  if (both && !S.trav) {
    let i = 0;
    PL.forEach(p => C.planets.forEach(x => {
      const d = Math.abs(AST.w180(POS[p].lon - x.lon));

      if (d > ORB || i >= Links.B.length) return;
      const a = POS[p], b = SEAL[x.p], k = Wheel.P[x.sign].k, L = a.w.distanceTo(b.w);
      v1.set(0, 3 + L * .10, 0).multiplyScalar(1 - k);
      v2.copy(b.w).sub(a.w);
      Links.put(i, a.w, b.w, v1.clone(), rgb(GC[p]), rgb(GEM[x.p]), mix(1.9, 1.3, k));
      Links.B[i].x = { p, n: x.p, d };
      i++;
    }));

    /* and on the degree of the birth lagna */
    const k = Wheel.P[C.lagna.sign].k, l = C.lagna.lon * DEG;

    if (k < .02) PL.forEach(p => {
      const d = Math.abs(AST.w180(POS[p].lon - C.lagna.lon));

      if (d > ORB || i >= Links.B.length) return;
      Links.put(i, POS[p].w, Z0.set(Math.cos(l) * RR, 10, -Math.sin(l) * RR), v1.set(0, 4, 0), rgb(GC[p]), rgb('#ffc65c'), 1.9);
      Links.B[i].x = { p, n: 'Lagna', d };
      i++;
    });
  }

  Links.step(dt);
}

function labelsNow(now) {
  S.eS = null;
  const g = S.gv, moving = (S.kk > 0 && S.kk < 1) || (g > 0 && g < 1), chart = S.kk > .5, F = S.dom;
  Labels.k = chart;
  const walls = UI.walls(), discs = [], turning = Wheel.turning && S.kk > 0;
  const done = () => {
    Labels.solve(G.w, G.h, walls, S.kk < .5 ? discs.concat(Nak.SEALS.filter(q => q.near).map(q => ({
      id: q.id,
      x: q.x,
      y: q.y,
      r: q.r * 1.3
    }))) : discs, now);

    Nak.under(Labels.boxes(), walls.concat(S.kk < .5 && S.gv < .5 ? discs.map(d => {
      const k = d.r * (d.id === 'tSaturn' ? 2.35 : 1.55);

      return { x0: d.x - k, x1: d.x + k, y0: d.y - k * .85, y1: d.y + k * .85 };
    }) : []), toScreen, pxPer);

    /* a star name half covered by a graha, or by the opening in front of it, is taken away whole */const dy = S.gv > .5 && S.day > .3;

    if (S.dy !== dy) {
      S.dy = dy;
      document.getElementById('lb').classList.toggle('day', dy);
    }
  };

  if (S.cl > .4) return done();

  if ((!moving || S.kk > .93) && !turning) {
    /* signs and houses */
    for (let s = 1; s <= 12; s++) {
      const p = Wheel.P[s], h = p.h, o = {};
      let fix = false, pts = null;

      if (chart) {
        const a = snAt(h);
        LV.set((a[0] - 200) * SC, (200 - a[1]) * SC, 1.5 + p.up * 5);
        fix = true;
      } else {
        const mid = (s - .5) * 30 * DEG, front = (cam.position.x * Math.cos(mid) - cam.position.z * Math.sin(mid)) > RR * .92 && g < .5;
        pts = [];
        (front ? [[.17, .93, 0], [.83, .93, 0], [.5, -.24, 1], [.17, .1, 0], [.83, .1, 0]] : [[.5, LT, -1], [.24, LT, -1], [.76, LT, -1], [.5, -.24, 1]]).forEach(q => {
          const z = toScreen(Wheel.at(s, q[0], q[1], LV), {});

          if (z.front) pts.push([z.sx, z.sy, q[2]]);
        });

        Wheel.at(s, .5, .5, LV);
      }

      toScreen(LV, o);

      if (!o.front || o.sx < -40 || o.sx > G.w + 40 || o.sy < -20 || o.sy > G.h + 20) continue;
      const tn = Eng.occ[s].tone, far = !chart && g < .5 && o.z > pose.c.p.length() * 1.02;

      /* no house of the chart may be without a name: the smaller the chart, the fewer the words; at last the number of the sign alone, as on paper */
      const nm = `<b>${esc(sName(s))}</b>` + (chart ? ` <em>${s}</em>` : ''), ml = S.from === 'm' && h === 1, hs = icon(ml ? 'moon' : HIC[h]) + esc(T(L3('House', 'भाव', 'ભાવ'))) + ' ' + h, full = `${nm}<small>${hs} · ${esc(T(ml ? MLG : HW[h]))}</small>`, wide = chart ? pxPer(o.z) * 400 * SC : 0;
      Labels.put('s' + s, 'lb-s', {
        html: !chart ? full : wide > 450 ? [full, `${nm}<small>${hs}</small>`, nm] : wide > 385 ? [`${nm}<small>${hs}</small>`, nm] : wide > 255 ? [nm] : [`<em>${s}</em>`],
        short: chart ? `<em>${s}</em>` : '',
        x: o.sx,
        y: o.sy,
        pri: chart ? 60 : 14 - (far ? 4 : 0),
        fix,
        pts,
        op: p.dim < .6 ? .5 : 1,
        cls: (far ? 'far ' : '') + (chart && wide <= 255 ? 'num ' : '') + (S.house === h ? 'hot' : '')
      });
    }

    /* the nakshatra of a body: more is written the nearer one comes, and always for the chosen one */
    const nkT = (L, z, on) => {
      const u = pxPer(z), a = chart ? u > 5.0 : u > 7.6, b = chart ? u > 6.8 : u > 10;

      if (!a && !on) return [];
      const n = Math.floor(AST.wrap(L) / (40 / 3)) + 1, h = `<small class="nkl">${nakSvg(n)}${esc(nkName(n))} · ${Math.floor(AST.wrap(L) % (40 / 3) / (10 / 3)) + 1}</small>`;
      return (b || on ? [h + `<small class="nkl">${esc(T(NKD[n].d))} (${esc(T(NKV[NKD[n].v].n))})</small>`] : []).concat(h);
    };

    const zc = z => pxPer(z) > (chart ? 6.8 : 10) ? ' zm' : '',
          withN = (h, L, z, on) => {
            const a = S.fast ? [] : nkT(L, z, on);
            return a.length ? a.map(x => h + x).concat(h) : h;
          };

    /* planets */
    PL.forEach(p => {
      const q = POS[p];

      if (!q.on) return;
      const on = S.sel && S.sel.p === p && (S.sel.layer === 'tr' || S.mode === 'n'), d = q.lon % 30, deg = `${Math.floor(d)}°${String(Math.floor(d % 1 * 60)).padStart(2, '0')}′`, rt = p !== 'Rahu' && p !== 'Ketu' && p !== 'Sun' && p !== 'Moon' && retroNow(p);
      let sub = chart ? deg : `${esc(sName(q.sign))} ${deg}`;

      if (g > .5) {
        v1.copy(q.dir).applyMatrix4(MS);

        if (v1.y < -.02) sub += ` · ${esc(T(L3('below the horizon', 'क्षितिज के नीचे', 'ક્ષિતિજ નીચે')))}`;
      }

      discs.push({ id: 't' + p, x: q.sx, y: q.sy, r: q.sr });
      Labels.put('t' + p, 'lb-p', {
        html: withN(
          `<b style="--c:${GC[p]}">${esc(pName(p))}${rt ? `<u>${esc(T(L3('retro', 'वक्री', 'વક્રી')))}</u>` : ''}</b><small>${sub}</small>`,
          q.lon,
          q.z,
          on
        ),

        short: `<b style="--c:${GC[p]}">${esc(pAbbr(p))}</b>`,
        x: q.sx,
        y: q.sy,
        r: q.sr,
        pri: on ? 90 : chart ? 40 : 30,
        op: q.d < .6 ? .55 : 1,
        cls: (on ? 'hot ' : '') + (chart ? 'nr' : '') + zc(q.z)
      });
    });

    if (S.mode === 'b') C.planets.forEach(x => {
      const q = SEAL[x.p];

      if (!q.on) return;
      const ds = dashaOf(x.p);
      const on = S.sel && S.sel.p === x.p && S.sel.layer === 'natal';
      discs.push({ id: 'n' + x.p, x: q.sx, y: q.sy, r: q.sr });
      Labels.put('n' + x.p, 'lb-n', {
        html: withN(
          `<b>${chart && lang === 'en' ? esc(pAbbr(x.p)) : esc(pName(x.p))}</b><small>${esc(T(L3('birth', 'जन्म', 'જન્મ')))} ${x.deg[0]}°${ds ? ` · <q>${esc(T(DSN[ds]))}</q>` : ''}</small>`,
          x.lon,
          q.z,
          on
        ),

        short: `<b>${esc(pAbbr(x.p))}</b>`,
        x: q.sx,
        y: q.sy,
        r: q.sr,
        pri: on ? 88 : chart ? 38 : 22,
        op: q.d < .6 ? .55 : 1,
        cls: (on ? 'hot ' : '') + (chart ? 'nr' : '') + zc(q.z)
      });
    });

    /* belts */
    Belts.B.forEach((b, i) => {
      if (!b.on || b.g < .55 || !b.x) return;
      const o = toScreen(b.mid, {}), d = b.x.d;

      if (!o.front) return;
      Labels.put('b' + i, 'lb-b', {
        html: `<b>${S.house ? esc(pName(d.p)) + ' · ' : ''}${esc(drOrd(d.n))} ${esc(T(L3('drishti', 'दृष्टि', 'દૃષ્ટિ')))}</b><span class="${d.tone}">${drPct(d.v)} ${esc(T(DR_TW[d.tone]))}</span>`,
        x: o.sx,
        y: o.sy,
        r: 2,
        pri: 80 - i
      });
    });

    if (!chart) Links.B.forEach((q, i) => {
      if (!q.on || !q.x) return;
      const o = toScreen(q.mid, {});

      if (o.front) Labels.put('l' + i, 'lb-t', {
        html: `<b>${esc(pName(q.x.p))} → ${q.x.n === 'Lagna' ? esc(T(L3('birth lagna', 'जन्म लग्न', 'જન્મ લગ્ન'))) : esc(T(L3('birth', 'जन्म का', 'જન્મનો'))) + ' ' + esc(pName(q.x.n))}</b><small>${dm(q.x.d)} ${esc(T(L3('away', 'दूर', 'દૂર')))}</small>`,
        x: o.sx,
        y: o.sy,
        r: 3,
        pri: 28,
        op: S.sel || S.house || S.nak ? .6 : 1
      });
    });

    /* the ring's own marks */
    if (!chart) {
      const mk = (id, lon, html, cls) => {
        const l = lon * DEG, o = toScreen(LV.set(Math.cos(l) * RR, Nak.TOP + 3, -Math.sin(l) * RR), {});

        if (o.front) Labels.put(id, 'lb-g ' + cls, {
          html,
          x: o.sx,
          y: o.sy,
          r: 1,
          pri: 10,
          only: 8,
          op: S.sel || S.house || S.nak ? .6 : 1
        });
      };

      if (S.from === 'm')
        mk('g0', moonB().lon, `<b>${esc(T(MLG))}</b>`, 'au');
      else if (S.mode !== 'g')
        mk('g0', C.lagna.lon, `<b>${esc(T(L3('Birth lagna', 'जन्म लग्न', 'જન્મ લગ્ન')))}</b>`, 'au');

      if (S.mode !== 'n' && !S.fast) mk(
        'g1',
        S.asc,
        `<b>${esc(T(L3('Rising now', 'अभी उदय', 'હમણાં ઉદય')))}</b><small>${esc(sName(Math.floor(S.asc / 30) + 1))} ${Math.floor(S.asc % 30)}°</small>`,
        'cy'
      );

      if (g < .05 && S.kk < .05) {
        const o = toScreen(LV.set(0, 0, 0), {});

        if (o.front) {
          discs.push({ id: 'e', x: o.sx, y: o.sy, r: 9 * pxPer(o.z) });
          Labels.put('e', 'lb-g cy', {
            html: `<b>${esc(T(L3('Earth', 'पृथ्वी', 'પૃથ્વી')))}</b><small>${esc(T(placeNow().n))}: ${esc(T(L3('touch to land', 'छूकर उतरें', 'સ્પર્શીને ઊતરો')))}</small>`,
            x: o.sx,
            y: o.sy,
            r: 9 * pxPer(o.z),
            pri: 12,
            op: S.sel || S.house || S.nak ? .55 : 1
          });

          S.eS = { x: o.sx, y: o.sy, r: 9 * pxPer(o.z) };
        }
      }
    }

    if (g > .8) [
      [0, L3('North', 'उत्तर', 'ઉત્તર')],
      [90, L3('East', 'पूर्व', 'પૂર્વ')],
      [180, L3('South', 'दक्षिण', 'દક્ષિણ')],
      [270, L3('West', 'पश्चिम', 'પશ્ચિમ')]
    ].forEach(([a, n]) => {
      const r = a * DEG, o = toScreen(LV.set(Math.sin(r), -.045, -Math.cos(r)).applyMatrix4(MI).multiplyScalar(90), {});

      if (o.front) Labels.put('d' + a, 'lb-d', { html: `<b>${esc(T(n))}</b>`, x: o.sx, y: o.sy, pri: 16, only: 2 });
    });
  }

  done();
}

const RT = {};

const retroNow = p => {
  const h = Math.floor(S.t / 36e5);
  const q = RT[p] || (RT[p] = { h: null, v: false });

  if (q.h !== h) {
    q.h = h;
    q.v = S.mode === 'n' ? !!planet(C, p).retro : AST.speed(p, S.t) < 0;
  }

  return q.v;
};

/* ── the loop ── */
let last = 0, slow = 0, acc = [], calmTill = 0;

const cost = () => {
  const gl = G.r.getContext(), a = performance.now();
  render();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return performance.now() - a;
};

/* an even run matters more than sharpness: when more than one picture in eight comes late, twice in a row, and it is our own drawing that takes the time
   (not a screen of 30 turns, not another program), the picture gets one step softer */
function pace(now, raw) {
  if (!S.auto || raw > .3 || now < calmTill) return;
  acc.push(raw);

  if (acc.length < 80) return;
  const late = acc.filter(x => x > .021).length;
  acc = [];

  if (late <= 10 || !S.q) {
    slow = 0;
    return;
  }

  if (++slow < 2) return;
  slow = 0;
  cost();

  if (cost() > 13) {
    S.q--;
    glSize(G.w, G.h, S.q);
  }

  calmTill = now + (S.q ? 1000 : 1e9);
}

function render() {
  Post.render(scene, cam);
}

function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000;
  last = now;

  if (!S.ready || S.freeze) return;
  const dt = clamp(raw, .001, .05);
  UI.tick(now);
  update(dt);
  labelsNow(now);
  render();
  pace(now, raw);
}

const App = window.App = {
  get C() {
    return C;
  },

  get LAG() {
    return LAG;
  },

  PLACE,
  openChart,
  goTo,
  placeNow,
  S,
  cam,
  POS,
  SEAL,
  Eng,
  Belts,
  Wheel,
  Nak,
  Labels,
  Graha,
  aim,
  cams,
  nearA,
  nearP,
  goNear,
  Devata,
  Figures,
  update,
  labelsNow,
  render,
  think,
  travel,
  settle,
  frameOf,
  frameSel,
  pack,
  /* for the checks: run some seconds at once and draw one picture */
  run(sec, step = 1 / 30) {
    S.freeze = true;

    for (let t = 0; t < sec; t += step) update(step);
    const n = performance.now() + 1e6 + (App.n = (App.n || 0) + 1) * 1e4;
    UI.tick(n);
    labelsNow(n);
    labelsNow(n + 500);
    labelsNow(n + 900);
    Nak.rest();
    render();
    return Labels.boxes().length;
  }
};

function resize() {
  const w = Math.max(280, innerWidth), h = Math.max(260, innerHeight);
  glSize(w, h, S.q);
  UI.measure();
  Labels.remeasure();
}

addEventListener('resize', () => {
  if (!S.ready) return;

  /* while the page is being made there is nothing to measure yet; start() takes the size of that moment */clearTimeout(resize.t);
  resize.t = setTimeout(resize, 90);
  G.w = innerWidth;
  G.h = innerHeight;
});

/* a thing is prepared by the chip when it is drawn for the first time: so all of them are drawn once behind the opening sheet */
function drawAll() {
  const a = [];
  scene.traverse(o => {
    a.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
  });

  render();
  a.forEach(([o, v, f]) => {
    o.visible = v;
    o.frustumCulled = f;
  });
}

async function start() {
  const cv = document.getElementById('cv'),
        say = t => {
          const e = document.getElementById('load-t');

          if (e) e.textContent = t;
        },
        rest = breathe;

  const put = (i, t) => {
    const e = document.getElementById(i);

    if (e) e.textContent = t;
  };

  put('load-b', T(L3('The cosmos is being made…', 'ब्रह्माण्ड बन रहा है…', 'બ્રહ્માંડ બની રહ્યું છે…')));
  put('load-n', T(L3(
    'The first opening takes a few seconds; later it is quicker.',
    'पहली बार कुछ सेकंड लगते हैं, अगली बार जल्दी खुलेगा।',
    'પહેલી વાર થોડી સેકન્ડ લાગે છે, પછી જલદી ખૂલશે.'
  )));

  try {
    const a = performance.now();
    {
      const x = People.now();
      C = makeChart(x.t, x.at);
      C.id = x.id;
      C.x = x;
      PLACE.b = x.at;
      PLACE.w = People.place(x);
      LAG = C.lagna.sign;
      S.t = C.t;
    }

    glInit(cv);
    await Promise.all([EARTH_IMG.decode(), Art.decode()]);
    S.q = firstQ();
    await Art.load();
    say(T(L3('Stars', 'तारे', 'તારા')));
    await rest();
    scene.add(Sky.build());
    say(T(L3('Twelve signs', 'बारह राशियाँ', 'બાર રાશિ')));
    await rest();
    scene.add(Wheel.build(LAG), Figures.build(), Earth.build());
    say(T(L3('Nine grahas', 'नौ ग्रह', 'નવ ગ્રહ')));
    await rest();
    scene.add(Graha.build(), Devata.build(), Gems.build(), Belts.build(), Links.build(), Trails.build());
    await Promise.all([warm(QB.map(q => q[0]).concat(Post.mats())), G.r.compileAsync(scene, cam), G.r.compileAsync(Sky.soft, cam)]);
    await paint();
    UI.build();
    Nak.names();
    S.t = shownT();
    sky(0);
    S.ready = true;
    think(true);
    slots();
    resize();
    update(.001);
    drawAll();
    render();
    await settled();
    UI.start();
    update(.001);
    render();
    window.ready = performance.now() - a;
    document.getElementById('load').classList.add('gone');
    setTimeout(() => document.getElementById('load').remove(), 900);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
      Labels.remeasure();
      Nak.names();
      UI.measure();
    });

    if (!/[?&]still/.test(location.search)) requestAnimationFrame(t => {
      last = t;
      calmTill = t + 1500;
      loop(t);
    });
    else
      S.freeze = true;
  } catch (e) {
    console.error(e);
    UI.noGL(e);
  }
}

start();
