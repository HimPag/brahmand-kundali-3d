/* ═══════════════════════════════════════════════════════════════
   Drishti: which graha looks at which house, how good that is (in %)
   and what it means. Rules and house results: drishti_data.js. The
   weights in DR_W are ours; no book gives a percentage, and the page
   says so.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
/* ── 1 · the reckoning ── */
const DR_W = {
  /* a birth chart: house result · nature · role for the lagna · dignity · sign looked at */
  natal: { G: 40, N: 20, F: 20, D: 10, H: 10 },
  /* a transit: place from the birth Moon · ashtakavarga points · house result · nature · role */
  tr: { C: 30, B: 20, G: 20, N: 15, F: 15 }
};

/* from BPHS 28.7–10: 60 45 30 15 8 4 0 */
const DR_DV = { exalted: 1, moolt: .71, own: .42, friend: .13, neutral: 0, enemy: -.5, debil: -1 };

const drNode = NODE;
const drRound = x => Math.sign(x) * Math.round(Math.abs(x) + 1e-9) || 0;
const drTone = v => v >= 15 ? 'ok' : v <= -15 ? 'risk' : 'warn';
const drPct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';

const DR_TW = {
  ok: L3('good', 'शुभ', 'શુભ'),
  warn: L3('mixed', 'मिश्र', 'મિશ્ર'),
  risk: L3('difficult', 'अशुभ', 'અશુભ')
};

const drOrd = n => lang === 'en' ? ord(n) : lang === 'gu' ? n + ({ 3: 'જી', 4: 'થી' }[n] || 'મી') : n + ({ 3: 'री', 4: 'थी' }[n] || 'वीं');

const drQ = (en, hi, gu) => lang === 'en' ? en : lang === 'gu' ? gu : hi, drL = o => T(o);
const drP = p => (lang === 'en' && (p === 'Sun' || p === 'Moon') ? 'the ' : '') + drL(PN[p]), drS = s => drL(SN[s]);
const drList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + drQ(' and ', ' और ', ' અને ') + a[a.length - 1];
const drLc = s => s.charAt(0).toLowerCase() + s.slice(1), drUp = s => s.charAt(0).toUpperCase() + s.slice(1);

/* "2nd house", "2रे भाव", "2જા ભાવ": the form that stands inside a sentence */
const drHo = n => lang === 'en' ? ord(n) + ' house' : (ORD[lang][1][n - 1] || n + ORD[lang][3]) + drQ('', ' भाव', ' ભાવ');

function drNature(p, pos, bright) {
  if (p === 'Jupiter' || p === 'Venus') return { v: 1, k: 'ben' };

  if (p === 'Moon') return bright ? { v: .5, k: 'moonB' } : { v: -.5, k: 'moonW' };

  if (p === 'Sun') return { v: -.5, k: 'sun' };

  if (p !== 'Mercury') return { v: -1, k: 'mal' };
  const me = pos.find(x => x.p === 'Mercury'),
        mates = pos.filter(x => x !== me && x.sign === me.sign).map(x => ({
          p: x.p,
          v: drNature(x.p, pos, bright).v
        }));

  const low = Math.min(0, ...mates.map(x => x.v));

  return low < 0 ? { v: low, k: 'meBad', w: mates.filter(x => x.v === low).map(x => x.p) } : { v: 1, k: mates.length ? 'meGood' : 'meAlone' };
}

/* role of the planet for the rising sign; the nodes give the results of the planets they sit with, else of their sign lord */
function drRole(c, p) {
  const L = c.lagna.sign, F = DR_F[L];

  if (!drNode(p)) return { v: F[p], k: LORD[L] === p ? 'lord' : DR_YK[L] === p ? 'yk' : '' };
  const x = planet(c, p), w = c.planets.filter(q => q.sign === x.sign && !drNode(q.p)).map(q => q.p);

  if (w.length) return { v: w.reduce((a, q) => a + F[q], 0) / w.length, k: 'with', w };

  return { v: F[LORD[x.sign]], k: 'sign', l: LORD[x.sign] };
}

const drSignRel = (p, s) => drNode(p) ? 0 : OWN[p].indexOf(s) > -1 ? 1 : ({
  friend: .5,
  neutral: 0,
  enemy: -.5
})[NATREL[p].f.indexOf(LORD[s]) > -1 ? 'friend' : NATREL[p].e.indexOf(LORD[s]) > -1 ? 'enemy' : 'neutral'];

/* Shukla 6 to Krishna 9 */
const drBright = (moon, sun) => {
  const e = ((moon - sun) % 360 + 360) % 360;
  return e >= 60 && e <= 288;
};

/* o: {c: chart, lag: sign in the first house, items: grahas of the chart, tr: grahas of the passing sky or []} → {natal:{graha:[…]}, tr:{graha:[…]}} */
function drBuild(o) {
  const c = o.c, out = {}, moon = planet(c, 'Moon'), sun = planet(c, 'Sun');
  const make = (layer, pos, bright) => {
    const res = {}, tr = layer === 'tr', W = DR_W[layer];
    pos.forEach(x => {
      const p = x.p, N = drNature(p, pos, bright), F = drRole(c, p), f0 = { N: N.v, F: F.v }, e = { N, F };

      if (tr) {
        const m = hFrom(moon.sign, x.sign), good = gocharGood(p, m);
        f0.C = good ? 1 : p === 'Saturn' && [12, 1, 2, 4, 8].includes(m) ? -1 : -.5;
        e.m = m;
        e.good = good;

        if (!drNode(p)) {
          e.b = c.bav[p][x.sign - 1];
          f0.B = (e.b - 4) / 4;
        }
      } else {
        const nb = x.dig === 'debil' && c.bhanga.includes(p), dv = nb ? 0 : DR_DV[x.dig];
        f0.D = x.combust ? Math.min(dv, -.5) : dv;
        e.dig = x.dig;
        e.nb = nb;
        e.comb = !!x.combust;
      }

      const keys = Object.keys(W).filter(k => k !== 'B' || f0.B != null), scale = 100 / keys.reduce((a, k) => a + W[k], 0);
      res[p] = DR_ASP[p].map(n => {
        const s = (x.sign + n - 2) % 12 + 1,
              h = hFrom(o.lag, s),
              g = DR_G[p][h - 1],
              f = {...f0, G: (g[0] - g[1]) / (g[0] + g[1]), H: drSignRel(p, s) };

        const parts = keys.map(k => [k, drRound(W[k] * scale * f[k]), Math.round(W[k] * scale)]), v = parts.reduce((a, q) => a + q[1], 0);

        return {
          p,
          n,
          layer,
          from: hFrom(o.lag, x.sign),
          fs: x.sign,
          h,
          s,
          v,
          tone: drTone(v),
          parts,
          f,
          e,
          g,
          at: o.items.filter(q => q.sign === s).map(q => q.p)
        };
      });
    });

    return res;
  };

  out.natal = make('natal', o.items, drBright(moon.lon, sun.lon));

  if (o.tr.length) out.tr = make('tr', o.tr, drBright(o.tr[1].lon, o.tr[0].lon));

  return out;
}

/* ── 2 · words ── */
/* a main reason behind a value, in one direction (+1 / −1), as a clause without a full stop.
   turn: the rows of one planet name its main reasons one after another instead of repeating the first */
function drReason(o, d, dir, turn) {
  const w = {};
  d.parts.forEach(q => {
    if (q[0] !== 'G') w[q[0]] = q[1] * dir;
  });

  /* equal weight: say the one that is most particular to this chart */
  const order = ['F', 'D', 'C', 'B', 'H', 'N'].filter(k => w[k] > 0).sort((a, b) => w[b] - w[a]), main = order.filter(k => w[k] >= w[order[0]] * .5);

  return main.length ? drClause(o, d, main[(turn || 0) % main.length]) : null;
}

function drClause(o, d, k, long) {
  const P = drP(d.p), L = drS(o.c.lagna.sign), e = d.e, q = drQ, good = d.f[k] > 0, gw = q(good ? 'good' : 'difficult', good ? 'शुभ' : 'अशुभ', good ? 'શુભ' : 'અશુભ');

  if (k === 'F') {
    const F = e.F;

    if (F.k === 'with') return F.w.length > 1 ? q(
      `${P} sits with ${drList(F.w.map(drP))}, whose combined role is ${gw} for ${L} rising`,
      `${P} ${drList(F.w.map(drP))} के साथ है, जिनका मिला असर ${L} लग्न के लिए ${gw} है`,
      `${P} ${drList(F.w.map(drP))} સાથે છે, જેમની ભેગી અસર ${L} લગ્ન માટે ${gw} છે`
    ) : q(
      `${P} sits with ${drP(F.w[0])}, which is ${gw} for ${L} rising`,
      `${P} ${drP(F.w[0])} के साथ है, जो ${L} लग्न के लिए ${gw} है`,
      `${P} ${drP(F.w[0])} સાથે છે, જે ${L} લગ્ન માટે ${gw} છે`
    );

    if (F.k === 'sign') return long ? q(
      `${P} acts like its sign lord ${drP(F.l)}, which is ${gw} for ${L} rising`,
      `${P} अपनी राशि के स्वामी ${drP(F.l)} जैसा फल देता है, जो ${L} लग्न के लिए ${gw} है`,
      `${P} પોતાની રાશિના સ્વામી ${drP(F.l)} જેવું ફળ આપે છે, જે ${L} લગ્ન માટે ${gw} છે`
    ) : q(
      `the sign lord of ${P}, ${drP(F.l)}, is ${gw} for ${L} rising`,
      `${P} का राशि-स्वामी ${drP(F.l)} ${L} लग्न के लिए ${gw} है`,
      `${P}નો રાશિસ્વામી ${drP(F.l)} ${L} લગ્ન માટે ${gw} છે`
    );

    if (F.k === 'lord') return good ? q(`${P} rules the ${L} ascendant`, `${P} ${L} लग्न का स्वामी है`, `${P} ${L} લગ્નનો સ્વામી છે`) : q(
      `${P}, though the ascendant's lord, is counted difficult for ${L} rising`,
      `${P} लग्नेश होकर भी ${L} लग्न के लिए अशुभ गिना गया है`,
      `${P} લગ્નેશ હોવા છતાં ${L} લગ્ન માટે અશુભ ગણાયો છે`
    );

    if (F.k === 'yk')
      return q(`${P} is the yogakaraka for ${L} rising`, `${P} ${L} लग्न का योगकारक है`, `${P} ${L} લગ્નનો યોગકારક છે`);

    const half = Math.abs(F.v) < 1;

    return q(
      `${P} is ${half ? 'partly ' : ''}${gw} for ${L} rising`,
      `${P} ${L} लग्न के लिए ${half ? (good ? 'कुछ ' : 'हल्का ') : ''}${gw} है`,
      `${P} ${L} લગ્ન માટે ${half ? (good ? 'થોડો ' : 'હળવો ') : ''}${gw} છે`
    );
  }

  if (k === 'N') return {
    ben: q(`${P} is a benefic by nature`, `${P} स्वभाव से शुभ ग्रह है`, `${P} સ્વભાવે શુભ ગ્રહ છે`),
    moonB: q('the Moon is bright', 'चन्द्र उजला है', 'ચંદ્ર ઉજળો છે'),
    moonW: q('the Moon is dim', 'चन्द्र क्षीण है', 'ચંદ્ર ક્ષીણ છે'),
    sun: q('the Sun is a little harsh by nature', 'सूर्य का स्वभाव थोड़ा कठोर है', 'સૂર્યનો સ્વભાવ થોડો કઠોર છે'),
    mal: q(`${P} is a malefic by nature`, `${P} स्वभाव से पाप ग्रह है`, `${P} સ્વભાવે પાપ ગ્રહ છે`),
    meAlone: q('Mercury stands alone and so is a benefic', 'बुध अकेला है, इसलिए शुभ है', 'બુધ એકલો છે, તેથી શુભ છે'),
    meGood: q('Mercury keeps good company', 'बुध शुभ ग्रह के साथ है', 'બુધ શુભ ગ્રહ સાથે છે'),
    meBad: q(
      `Mercury sits with ${drList((e.N.w || []).map(drP))}`,
      `बुध ${drList((e.N.w || []).map(drP))} के साथ है`,
      `બુધ ${drList((e.N.w || []).map(drP))} સાથે છે`
    )
  }[e.N.k];

  if (k === 'D') return e.comb && !good ? q(`${P} is combust`, `${P} अस्त है`, `${P} અસ્ત છે`) : {
    exalted: q(`${P} is exalted`, `${P} उच्च का है`, `${P} ઉચ્ચનો છે`),
    moolt: q(
      `${P} is strong in its moolatrikona`,
      `${P} अपनी मूलत्रिकोण राशि में बली है`,
      `${P} પોતાની મૂળત્રિકોણ રાશિમાં બળવાન છે`
    ),

    own: q(`${P} is strong in its own sign`, `${P} अपनी राशि में बली है`, `${P} પોતાની રાશિમાં બળવાન છે`),
    friend: q(`${P} is in a friend's sign`, `${P} मित्र की राशि में है`, `${P} મિત્રની રાશિમાં છે`),
    neutral: '',
    enemy: q(`${P} is in an enemy's sign`, `${P} शत्रु की राशि में है`, `${P} શત્રુની રાશિમાં છે`),
    debil: q(`${P} is debilitated`, `${P} नीच का है`, `${P} નીચનો છે`)
  }[e.dig];

  if (k === 'H') {
    const S = drS(d.s), l = drP(LORD[d.s]);
    return d.f.H === 1 ? q(`${P} looks at its own sign ${S}`, `${P} अपनी ही राशि ${S} को देखता है`, `${P} પોતાની જ રાશિ ${S}ને જુએ છે`) : good ? q(`${S} belongs to its friend ${l}`, `${S} इसके मित्र ${l} की राशि है`, `${S} તેના મિત્ર ${l}ની રાશિ છે`) : q(`${S} belongs to its enemy ${l}`, `${S} इसके शत्रु ${l} की राशि है`, `${S} તેના શત્રુ ${l}ની રાશિ છે`);
  }

  if (k === 'C') return good ? q(
    `${P} is ${ord(e.m)} from the Moon, a favourable transit`,
    `${P} चन्द्र से ${drHo(e.m)} में है, जो अनुकूल गोचर है`,
    `${P} ચંદ્રથી ${drHo(e.m)}માં છે, જે અનુકૂળ ગોચર છે`
  ) : q(
    `${P} is ${ord(e.m)} from the Moon, not a favourable transit`,
    `${P} चन्द्र से ${drHo(e.m)} में है, जो अनुकूल गोचर नहीं है`,
    `${P} ચંદ્રથી ${drHo(e.m)}માં છે, જે અનુકૂળ ગોચર નથી`
  );

  if (k === 'B') return q(
    `it has ${e.b} of 8 ashtakavarga bindus here`,
    `अष्टकवर्ग में यहाँ 8 में से ${e.b} बिंदु हैं`,
    `અષ્ટકવર્ગમાં અહીં 8 માંથી ${e.b} બિંદુ છે`
  );

  return '';
}

/* one or two sentences: what this drishti means */
function drText(o, d, turn) {
  const q = drQ, P = drP(d.p), lines = [];
  const own = d.f.H === 1 && d.parts.some(x => x[0] === 'H') ? q(
    `${drUp(P)} looks at its own sign, so this house also gains strength.`,
    `${P} अपनी ही राशि को देखता है, इसलिए इस भाव को बल भी मिलता है।`,
    `${P} પોતાની જ રાશિને જુએ છે, તેથી આ ભાવને બળ પણ મળે છે.`
  ) : '';

  if (d.layer === 'natal') {
    lines.push(drL(DR_TXT[d.p][d.h - 1]));

    /* the book line can hold both good and difficult results: say which way it goes in this chart, and why */
    const [good, bad] = d.g, mixed = good > 0 && bad > 0;

    if (d.tone === 'risk' && good > 0) {
      const r = drReason(o, d, -1, turn);

      if (r) lines.push(q(
        `But ${r}, so the good part is weak here.`,
        `पर ${r}, इसलिए यहाँ अच्छा फल कम मिलता है।`,
        `પણ ${r}, તેથી અહીં સારું ફળ ઓછું મળે છે.`
      ));
    } else if (d.tone === 'ok' && bad > 0) {
      if (own)
        lines.push(own);
      else {
        const r = drReason(o, d, 1, turn);

        if (r) lines.push(mixed ? q(
          `${drUp(r)}, so the good part is stronger here.`,
          `${r}, इसलिए यहाँ अच्छा फल भारी रहता है।`,
          `${r}, તેથી અહીં સારું ફળ વધારે રહે છે.`
        ) : q(
          `But ${r}, so the difficulty stays light.`,
          `पर ${r}, इसलिए कठिनाई हल्की रहती है।`,
          `પણ ${r}, તેથી મુશ્કેલી હળવી રહે છે.`
        ));
      }
    } else if (d.tone === 'warn') {
      const r = drReason(o, d, d.f.G > 0 ? -1 : 1, turn);

      if (r) lines.push(
        d.f.G > 0 ? q(`But ${r}, so the result stays mixed.`, `पर ${r}, इसलिए फल मिला-जुला रहता है।`, `પણ ${r}, તેથી ફળ મિશ્ર રહે છે.`) : q(
          `But ${r}, so the difficulty is lighter.`,
          `पर ${r}, इसलिए कठिनाई कुछ हल्की पड़ती है।`,
          `પણ ${r}, તેથી મુશ્કેલી થોડી હળવી પડે છે.`
        )
      );
    } else if (own) lines.push(own);

    return lines.join(' ');
  }

  const ph = drL(DR_PH[d.p][d.tone]);
  lines.push(q(
    `In matters of ${DR_H[d.h].en} it ${drLc(ph)}`,
    `${DR_H[d.h].hi} के मामलों में ${ph}`,
    `${DR_H[d.h].gu}ની બાબતોમાં ${ph}`
  ), drL(DR_DO[d.h][d.tone === 'ok' ? 0 : 1]));

  return lines.join(' ');
}

/* why this planet's drishti is good or not — one or two sentences for the top of the panel */
function drHead(o, p, layer, d) {
  const q = drQ, P = drP(p), L = drS(o.c.lagna.sign), e = d.e, F = e.F.v, N = e.N.v;

  if (layer === 'tr') {
    const lagH = hFrom(o.c.lagna.sign, d.fs);
    const mo = q('the birth Moon', 'जन्म के चन्द्र', 'જન્મના ચંદ્ર');
    let s = q(
      `Today ${P} is in ${drS(d.fs)}: ${drHo(lagH)} from the ascendant, ${ord(e.m)} from ${mo}. From that Moon this transit is ${e.good ? 'favourable' : 'not favourable'}`,
      `आज ${P} ${drS(d.fs)} राशि में है: लग्न से ${drHo(lagH)} में, ${mo} से ${drHo(e.m)} में। चन्द्र से यह गोचर ${e.good ? 'अनुकूल है' : 'अनुकूल नहीं है'}`,
      `આજે ${P} ${drS(d.fs)} રાશિમાં છે: લગ્નથી ${drHo(lagH)}માં, ${mo}થી ${drHo(e.m)}માં. ચંદ્રથી આ ગોચર ${e.good ? 'અનુકૂળ છે' : 'અનુકૂળ નથી'}`
    );

    if (e.b != null) s += e.b ? q(
      `, with ${e.b} of 8 ashtakavarga bindu${e.b > 1 ? 's' : ''}`,
      `, और अष्टकवर्ग में 8 में से ${e.b} बिंदु ${e.b > 1 ? 'हैं' : 'है'}`,
      `, અને અષ્ટકવર્ગમાં 8 માંથી ${e.b} બિંદુ છે`
    ) : q(', with no ashtakavarga bindu', ', और अष्टकवर्ग में एक भी बिंदु नहीं है', ', અને અષ્ટકવર્ગમાં એક પણ બિંદુ નથી');

    return s + q('.', '।', '.');
  }

  let s;
  const nat = q(N > 0 ? 'a benefic' : 'a malefic', N > 0 ? 'शुभ ग्रह' : 'पाप ग्रह', N > 0 ? 'શુભ ગ્રહ' : 'પાપ ગ્રહ'), k = e.N.k;

  if (drNode(p)) {
    s = drClause(o, {...d, f: {...d.f, F: F || 1 } }, 'F', true);

    if (F === 0) s = e.F.k === 'with' ? q(
      `${P} sits with ${drList(e.F.w.map(drP))}, whose combined role for ${L} rising is neutral`,
      `${P} ${drList(e.F.w.map(drP))} के साथ है, जिनका मिला असर ${L} लग्न के लिए सम है`,
      `${P} ${drList(e.F.w.map(drP))} સાથે છે, જેમની ભેગી અસર ${L} લગ્ન માટે સમ છે`
    ) : q(
      `${P} acts like its sign lord ${drP(e.F.l)}, which is neutral for ${L} rising`,
      `${P} अपनी राशि के स्वामी ${drP(e.F.l)} जैसा फल देता है, जो ${L} लग्न के लिए सम है`,
      `${P} પોતાની રાશિના સ્વામી ${drP(e.F.l)} જેવું ફળ આપે છે, જે ${L} લગ્ન માટે સમ છે`
    );

    s += q(
      F > 0 ? '; but by nature it is a malefic' : F < 0 ? '; by nature too it is a malefic' : '; by nature it is a malefic',
      F > 0 ? '; पर स्वभाव से यह पाप ग्रह है' : F < 0 ? '; स्वभाव से भी यह पाप ग्रह है' : '; स्वभाव से यह पाप ग्रह है',
      F > 0 ? '; પણ સ્વભાવે આ પાપ ગ્રહ છે' : F < 0 ? '; સ્વભાવે પણ આ પાપ ગ્રહ છે' : '; સ્વભાવે આ પાપ ગ્રહ છે'
    );
  } else {
    const role = e.F.k === 'lord' ? (F > 0 ? q('is the ascendant’s lord', 'लग्नेश है', 'લગ્નેશ છે') : F < 0 ? q('is the ascendant’s lord, yet counted difficult', 'लग्नेश होकर भी अशुभ गिना गया है', 'લગ્નેશ હોવા છતાં અશુભ ગણાયો છે') : q('is the ascendant’s lord and neutral', 'लग्नेश है और सम है', 'લગ્નેશ છે અને સમ છે')) : e.F.k === 'yk' ? q('is the yogakaraka, the best planet', 'योगकारक है, यानी सबसे शुभ', 'યોગકારક છે, એટલે કે સૌથી શુભ') : F === 1 ? q('is a good planet', 'शुभ है', 'શુભ છે') : F > 0 ? q('is partly good', 'कुछ शुभ है', 'થોડો શુભ છે') : F === 0 ? q('is neutral', 'सम है', 'સમ છે') : F > -1 ? q('is slightly difficult', 'हल्का अशुभ है', 'હળવો અશુભ છે') : q('is a difficult planet', 'अशुभ है', 'અશુભ છે');
    const nature = k === 'moonB' ? q('it is bright, which helps', 'उजला होने से बल मिलता है', 'ઉજળો હોવાથી બળ મળે છે') : k === 'moonW' ? q('it is dim, which weakens it', 'क्षीण होने से बल घटता है', 'ક્ષીણ હોવાથી બળ ઘટે છે') : k === 'sun' ? q('by nature it is a little harsh', 'स्वभाव से यह थोड़ा कठोर है', 'સ્વભાવે આ થોડો કઠોર છે') : k === 'meBad' ? q(
      `sitting with ${drList(e.N.w.map(drP))} it behaves like a malefic`,
      `${drList(e.N.w.map(drP))} के साथ होने से इसका स्वभाव पाप ग्रह जैसा है`,
      `${drList(e.N.w.map(drP))} સાથે હોવાથી તેનો સ્વભાવ પાપ ગ્રહ જેવો છે`
    ) : k === 'meAlone' ? q('standing alone it is a benefic by nature', 'अकेला होने से इसका स्वभाव शुभ है', 'એકલો હોવાથી તેનો સ્વભાવ શુભ છે') : k === 'meGood' ? q(
      'in good company it is a benefic by nature',
      'शुभ ग्रह के साथ होने से इसका स्वभाव शुभ है',
      'શુભ ગ્રહ સાથે હોવાથી તેનો સ્વભાવ શુભ છે'
    ) : q(
      `by nature it is ${F * N > 0 ? 'also ' : ''}${nat}`,
      `स्वभाव से ${F * N > 0 ? 'भी ' : ''}यह ${nat} है`,
      `સ્વભાવે ${F * N > 0 ? 'પણ ' : ''}આ ${nat} છે`
    );

    s = q(
      `For ${L} rising, ${P} ${role}; ${F * N < 0 ? 'but ' : ''}${nature}`,
      `${L} लग्न के लिए ${P} ${role}; ${F * N < 0 ? 'पर ' : ''}${nature}`,
      `${L} લગ્ન માટે ${P} ${role}; ${F * N < 0 ? 'પણ ' : ''}${nature}`
    );
  }

  s += q('.', '।', '.');
  const add = (en, hi, gu) => {
    s += ' ' + q(en, hi, gu);
  };

  if (e.comb) add(
    'It is combust, so its drishti loses strength.',
    'यह अस्त है, इसलिए दृष्टि का बल घटता है।',
    'આ અસ્ત છે, તેથી દૃષ્ટિનું બળ ઘટે છે.'
  );
  else if (e.nb) add(
    'It is debilitated, but neecha-bhanga cancels that weakness.',
    'यह नीच का है, पर नीच-भंग होने से वह कमज़ोरी कट जाती है।',
    'આ નીચનો છે, પણ નીચભંગ થવાથી એ નબળાઈ કપાઈ જાય છે.'
  );
  else if (e.dig === 'debil') add(
    'It is debilitated, so its good results weaken.',
    'यह नीच का है, इसलिए शुभ फल घटता है।',
    'આ નીચનો છે, તેથી શુભ ફળ ઘટે છે.'
  );
  else if (e.dig === 'exalted') add(
    'It is exalted, so its drishti is strong.',
    'यह उच्च का है, इसलिए दृष्टि बलवान है।',
    'આ ઉચ્ચનો છે, તેથી દૃષ્ટિ બળવાન છે.'
  );
  else if (e.dig === 'own' || e.dig === 'moolt') add(
    'It is in its own sign, so its drishti is strong.',
    'यह अपनी राशि में है, इसलिए दृष्टि बलवान है।',
    'આ પોતાની રાશિમાં છે, તેથી દૃષ્ટિ બળવાન છે.'
  );

  return s;
}

/* how the percentage adds up */
function drParts(o, d) {
  const q = drQ, e = d.e, F = e.F.v, L = drS(o.c.lagna.sign);
  const fw = F >= 1 ? q('good', 'शुभ', 'શુભ') : F > 0 ? q('partly good', 'कुछ शुभ', 'થોડો શુભ') : F === 0 ? q('neutral', 'सम', 'સમ') : F > -1 ? q('partly difficult', 'कुछ अशुभ', 'થોડો અશુભ') : q('difficult', 'अशुभ', 'અશુભ');
  const nw = {
    ben: q('benefic', 'शुभ ग्रह', 'શુભ ગ્રહ'),
    moonB: q('bright Moon', 'उजला चन्द्र', 'ઉજળો ચંદ્ર'),
    moonW: q('dim Moon', 'क्षीण चन्द्र', 'ક્ષીણ ચંદ્ર'),
    sun: q('a little harsh', 'थोड़ा कठोर', 'થોડો કઠોર'),
    mal: q('malefic', 'पाप ग्रह', 'પાપ ગ્રહ'),
    meAlone: q('benefic (alone)', 'शुभ (अकेला)', 'શુભ (એકલો)'),
    meGood: q('benefic (good company)', 'शुभ (शुभ संगति)', 'શુભ (સારી સંગત)'),
    meBad: q(
      'with ' + drList((e.N.w || []).map(drP)),
      drList((e.N.w || []).map(drP)) + ' के साथ',
      drList((e.N.w || []).map(drP)) + ' સાથે'
    )
  }[e.N.k];

  const rel = d.f.H === 1 ? q('its own sign', 'अपनी राशि', 'પોતાની રાશિ') : d.f.H > 0 ? q('a friend\'s sign', 'मित्र की राशि', 'મિત્રની રાશિ') : d.f.H < 0 ? q('an enemy\'s sign', 'शत्रु की राशि', 'શત્રુની રાશિ') : drNode(d.p) ? q('not counted for the nodes', 'राहु-केतु में नहीं गिना', 'રાહુ-કેતુમાં ગણાયું નથી') : q('a neutral sign', 'सम राशि', 'સમ રાશિ');
  const lab = {
    G: [
      q('Book result', 'किताब का फल', 'પુસ્તકનું ફળ'),
      q(`${d.g[0]} good, ${d.g[1]} difficult`, `${d.g[0]} अच्छे, ${d.g[1]} कठिन`, `${d.g[0]} સારાં, ${d.g[1]} કઠિન`)
    ],

    N: [q('Nature', 'स्वभाव', 'સ્વભાવ'), nw],
    F: [q(`For ${L} rising`, `${L} लग्न के लिए`, `${L} લગ્ન માટે`), fw],
    D: [
      q('Its own state', 'ग्रह की स्थिति', 'ગ્રહની સ્થિતિ'),
      e.comb ? q('combust', 'अस्त', 'અસ્ત') : e.nb ? q('debilitated, cancelled', 'नीच, पर नीच-भंग', 'નીચ, પણ નીચભંગ') : e.dig ? drL(DIGN[e.dig]) : ''
    ],

    H: [q(`Sign seen: ${drS(d.s)}`, `सामने की राशि: ${drS(d.s)}`, `સામેની રાશિ: ${drS(d.s)}`), rel],
    C: [q('From the Moon', 'चन्द्र से', 'ચંદ્રથી'), q(
      `${ord(e.m || 1)}, ${e.good ? 'favourable' : 'not favourable'}`,
      `${(ORD.hi[0][(e.m || 1) - 1] || e.m + 'वाँ')}, ${e.good ? 'अनुकूल' : 'अनुकूल नहीं'}`,
      `${(ORD.gu[0][(e.m || 1) - 1] || e.m + 'મો')}, ${e.good ? 'અનુકૂળ' : 'અનુકૂળ નથી'}`
    )],

    B: [q('Ashtakavarga', 'अष्टकवर्ग', 'અષ્ટકવર્ગ'), q(`${e.b} of 8 bindus`, `8 में से ${e.b} बिंदु`, `8 માંથી ${e.b} બિંદુ`)]
  };

  return d.parts.map(([k, v, w]) => ({ k, v, w, a: lab[k][0], b: lab[k][1] }));
}

function drSource(layer) {
  const q = drQ;
  const rule = q(
    'Drishti rules: Brihat Parashara Hora Shastra, ch. 26 and 34.',
    'दृष्टि के नियम: बृहत् पाराशर होरा शास्त्र, अ. 26 और 34।',
    'દૃષ્ટિના નિયમ: બૃહત્ પારાશર હોરાશાસ્ત્ર, અ. 26 અને 34.'
  );

  const from = layer === 'tr' ? q(
    'Good places from the Moon: Phaladeepika, ch. 26. The sentences are our own reading.',
    'चन्द्र से अनुकूल स्थान: फलदीपिका, अ. 26। वाक्य हमारी अपनी समझ हैं।',
    'ચંદ્રથી અનુકૂળ સ્થાન: ફલદીપિકા, અ. 26. વાક્યો અમારી પોતાની સમજ છે.'
  ) : q(
    'House results: gist of Bharatiya Jyotish by Nemichandra Shastri, pp. 246–250.',
    'भाव-फल: नेमिचन्द्र शास्त्री की भारतीय ज्योतिष, पृ. 246–250 का सार।',
    'ભાવફળ: નેમિચન્દ્ર શાસ્ત્રીની ભારતીય જ્યોતિષ, પૃ. 246–250 નો સાર.'
  );

  const pct = q(
    'The % of a drishti is our own calculation; we found none in any book.',
    'दृष्टि का % हमारी गणना है; ऐसा % हमें किसी किताब में नहीं मिला।',
    'દૃષ્ટિનો % અમારી ગણતરી છે; આવો % અમને કોઈ પુસ્તકમાં મળ્યો નથી.'
  );

  const nodes = q(
    'Teachers differ on the 5th and 9th drishti of Rahu and Ketu; it is shown here.',
    'राहु-केतु की 5वीं और 9वीं दृष्टि पर आचार्यों में मतभेद है; यहाँ उसे दिखाया है।',
    'રાહુ-કેતુની 5મી અને 9મી દૃષ્ટિ વિશે આચાર્યોમાં મતભેદ છે; અહીં તે બતાવી છે.'
  );

  return `${rule} ${from} ${pct} ${nodes}`;
}
