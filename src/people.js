/* ═══════════════════════════════════════════════════════════════
   Whose chart is open. Charts are kept in this browser only; nothing
   of them is sent anywhere. The first one is an example: a moment
   chosen by us, at Ujjain, not the birth of a person.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const People = (() => {
  const EX = { id: 'ex', ex: 1, d: [2007, 1, 1, 15, 0], t: Date.UTC(2007, 0, 1, 9, 30), at: Places.city('Ujjain') };

  /* the live sky of a chart is seen from its place of birth until another place is chosen for it (x.live); the birth chart never changes by that.
       the clock is that of today: one typed by hand for an old birth is left out */
  const home = x => {
          const p = Object.assign({}, x.at);

          if (p.off != null && p.z !== 'UTC') delete p.off;

          return p;
        },
        same = (a, b) => Places.far(a, b) < .02;

  const okay = x => !!x && typeof x.id === 'string' && isFinite(x.t) && x.t >= T_MIN && x.t <= T_MAX && Array.isArray(x.d) && x.d.length === 5 && x.d.every(isFinite) && Places.okay(x.at);
  let all = store.get('charts', []), cur = store.get('cur', 'ex'), guest = null;
  all = Array.isArray(all) ? all.filter(okay) : [];
  const keep = () => store.set('charts', all), find = id => guest && guest.id === id ? guest : all.find(x => x.id === id) || EX;

  return {
    EX,
    list: () => (guest ? [guest] : []).concat(all),
    now: () => find(cur),
    find,
    open(id) {
      cur = find(id).id;
      store.set('cur', guest && guest.id === cur ? 'ex' : cur);
      return find(cur);
    },

    /* a guest is not written down: he is gone when the page is closed */
    save(x, remember) {
      const i = all.findIndex(y => y.id === x.id), was = guest && guest.id === x.id ? guest : all[i];

      if (was && was.live && !x.live) x.live = was.live;

      if (remember) {
        if (guest && guest.id === x.id) guest = null;

        if (i < 0) all.unshift(x); else all[i] = x;
      } else {
        if (i > -1) all.splice(i, 1);
        guest = x;
      }

      keep();
      return x;
    },

    kept: x => all.includes(x),
    remove(id) {
      if (guest && guest.id === id) guest = null;
      all = all.filter(x => x.id !== id);
      keep();

      if (cur === id) {
        cur = 'ex';
        store.set('cur', cur);
      }
    },

    name: x => x.ex ? T(L3('Example', 'उदाहरण', 'ઉદાહરણ')) : x.name || T(L3('No name', 'बिना नाम', 'નામ વિના')),
    home,
    atHome: (x, p) => same(p, x.at),
    place(x) {
      const p = x.ex ? store.get('place', null) : x.live;
      return Places.okay(p) ? p : home(x);
    },

    setPlace(x, p) {
      if (x.ex)
        store.set('place', p);
      else {
        if (same(p, x.at)) delete x.live; else x.live = p;
        keep();
      }

      const r = this.recent().filter(q => Places.far(p, q) > .05);
      r.unshift(p);
      store.set('recent', r.slice(0, 6));
    },

    recent() {
      const r = store.get('recent', []);
      return Array.isArray(r) ? r.filter(Places.okay) : [];
    }
  };
})();
