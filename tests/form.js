/* node form.js [page.html] make|place|live|keep : a chart is made the way a person makes it, with mouse and keyboard.
   make  : many births; the moment in UTC and the lagna are compared with values worked out here, by other formulas
   place : names, links and numbers in the field for a place; what leaves the page is looked at (the answers of the internet are played by this test)
   live  : from where the live sky of a chart is seen: from its place of birth, until another place is chosen for it
   keep  : change, delete, not remembering, opening the page again, damaged or forbidden storage */
const { browser, tab, ready, fail } = require('./kit');

const part = process.argv[3] || 'make', bad = [];
let n = 0;

const is = (what, got, want) => {
  n++;
  const a = JSON.stringify(got), b = JSON.stringify(want);

  if (a !== b) bad.push(`${what}: got ${a}, wanted ${b}`);
};

const near = (what, got, want, tol) => {
  n++;
  const d = Math.abs(((got - want + 540) % 360) - 180);

  if (!(d <= tol)) bad.push(`${what}: got ${got.toFixed(3)}, wanted ${want.toFixed(3)}`);
};

/* the rising degree by the plain textbook formula, and the Sun by the short one of the Astronomical Almanac (0.01°) */
const R = Math.PI / 180, norm = x => ((x % 360) + 360) % 360, sidereal = (lon, T) => norm(lon - (23.85306 + 1.39721 * T + .00031 * T * T));

function lagna(t, lat, lon) {
  const jd = t / 864e5 + 2440587.5, T = (jd - 2451545) / 36525, th = (280.46061837 + 360.98564736629 * (jd - 2451545) + .000387933 * T * T + lon) * R, e = (23.4392911 - .0130042 * T) * R;
  return sidereal(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(lat * R) * Math.sin(e))) / R, T);
}

function sun(t) {
  const d = t / 864e5 + 2440587.5 - 2451545, g = (357.529 + .98560028 * d) * R, L = 280.459 + .98564736 * d + 1.915 * Math.sin(g) + .020 * Math.sin(2 * g);
  return sidereal(L - .0057, d / 36525);
}

/* fills the form with real keys; o: name d m y h mi ap place offset */
async function fill(p, o) {
  const put = async (id, v) => {
    await p.click('#' + id);
    await p.keyboard.press('ControlOrMeta+A');
    await p.keyboard.press('Backspace');

    if (v !== '') await p.keyboard.type(String(v));
  };

  if (o.name != null) await put('bf-name', o.name);

  if (o.d != null) await put('bf-d', o.d);

  if (o.m != null) await p.selectOption('#bf-m', String(o.m));

  if (o.y != null) await put('bf-y', o.y);

  if (o.h != null) await put('bf-h', o.h);

  if (o.mi != null) await put('bf-mi', o.mi);

  if (o.ap) await p.click(`#bf-ap [data-v=${o.ap}]`);

  if (o.nt) await p.click('#bf-nt');

  if (o.place != null) {
    await put('bf-p-i', o.place);
    await p.waitForSelector('#bf-p-l li');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#bf-p-m:not([hidden])');
  }

  if (o.offset) {
    await p.click('#bf-zb');
    await put('bf-o', o.offset);
  }
}

const open = async p => {
  await p.evaluate(() => {
    UI.left(null);
    UI.left('me');
  });

  if (!(await p.$('#bf-name:visible'))) await p.click('#p-left [data-new]');
};

const send = async p => {
  await p.click('.bf .now.go');
};

const state = p => p.evaluate(() => ({
  t: C.t,
  at: { lat: C.x.at.lat, lon: C.x.at.lon },
  lag: C.lagna.lon,
  name: People.name(C.x),
  mode: S.mode,
  sun: C.planets[0].lon,
  panel: !document.getElementById('p-left').hidden,
  ex: !!C.x.ex,
  n: People.list().length
}));

(async () => {
  const b = await browser();

  if (part === 'make') {
    const p = await tab(b, { w: 1280, h: 800, lang: 'en' });
    await ready(p, 'still&nointro');
    const B = [/* what is typed, and the moment it must be */
    [{ name: 'Asha', d: 14, m: 8, y: 1990, h: 6, mi: 30, ap: 'AM', place: 'Jaisalmer' }, '1990-08-14T01:00:00Z'], [{
      name: '',
      d: 3,
      m: 11,
      y: 1948,
      h: 9,
      mi: 5,
      ap: 'PM',
      place: 'Varanasi'
    }, '1948-11-03T15:35:00Z'], [{
      name: 'Midnight',
      d: 15,
      m: 8,
      y: 1947,
      h: 12,
      mi: 0,
      ap: 'AM',
      place: 'New Delhi'
    }, '1947-08-14T18:30:00Z'], [{
      name: 'War time in India, one hour ahead',
      d: 1,
      m: 1,
      y: 1944,
      h: 10,
      mi: 0,
      ap: 'AM',
      place: 'Mumbai'
    }, '1944-01-01T03:30:00Z'], [{
      name: 'Summer time',
      d: 4,
      m: 7,
      y: 1985,
      h: 11,
      mi: 59,
      ap: 'PM',
      place: 'New York'
    }, '1985-07-05T03:59:00Z'], [{
      name: '24 hour clock',
      d: 29,
      m: 2,
      y: 2000,
      h: 0,
      mi: 5,
      place: 'Kathmandu'
    }, '2000-02-28T18:20:00Z'], [{
      name: 'South',
      d: 10,
      m: 12,
      y: 1975,
      h: 13,
      mi: 45,
      place: 'Sydney'
    }, '1975-12-10T02:45:00Z'], [{
      name: 'Own clock',
      d: 1,
      m: 6,
      y: 1905,
      h: 8,
      mi: 0,
      ap: 'AM',
      place: 'Kolkata',
      offset: '+5:53:20'
    }, '1905-06-01T02:06:40Z'], [{
      name: 'आशा',
      d: '१५',
      m: 8,
      y: '२००१',
      h: '४',
      mi: '०५',
      ap: 'PM',
      place: 'जयपुर'
    }, '2001-08-15T10:35:00Z'], [{
      name: 'No time',
      d: 20,
      m: 3,
      y: 1960,
      nt: 1,
      place: 'Chennai'
    }, '1960-03-20T06:30:00Z'], [{
      name: '<img src=x onerror="HACK=1"><b>b</b>',
      d: 1,
      m: 1,
      y: 1801,
      h: 1,
      mi: 1,
      ap: 'AM',
      place: 'London'
    }, null]];

    for (const [o, want] of B) {
      await open(p);
      await fill(p, o);
      await send(p);
      await p.waitForTimeout(150);
      await p.evaluate(() => App.run(6, 1 / 20));
      const r = await state(p), w = o.name || '(no name)';

      if (want) is(w + ' moment', new Date(r.t).toISOString().replace('.000', ''), want); else n++;
      near(w + ' lagna', r.lag, lagna(r.t, r.at.lat, r.at.lon), .03);
      near(w + ' Sun', r.sun, sun(r.t), .02);
      is(w + ' chart shown', [r.mode, r.ex, r.panel], ['n', false, false]);

      if (o.name) is('name', r.name, o.name);
    }

    is('charts kept', (await state(p)).n, B.length);
    is(
      'a name is never read as HTML',
      await p.evaluate(() => [window.HACK || 0, document.querySelectorAll('#ui img[src=x],#ui b b').length]),
      [0, 0]
    );

    await p.evaluate(() => UI.left('me'));
    is('nor in the list', await p.evaluate(() => [
      window.HACK || 0,
      document.querySelectorAll('#ui img').length,
      document.getElementById('p-left').innerText.includes('<img src=x')
    ]), [0, 0, true]);

    /* what is missing or wrong is said, and the cursor stands there */
    const E = [[{ d: '', m: 1, y: 1990, h: 5, mi: 0 }, 'bf-d'], [{ d: 31, m: 2, y: 1990, h: 5, mi: 0 }, 'bf-d'], [{ d: 3, m: 2, y: 1790, h: 5, mi: 0 }, 'bf-y'], [{ d: 3, m: 2, y: 1990, h: 25, mi: 0 }, 'bf-h'], [{ d: 3, m: 2, y: 1990, h: 5, mi: 75 }, 'bf-mi'], [{ d: 3, m: 2, y: 1990, h: 5, mi: 7 }, 'bf-p-i']];
    await open(p);
    const m0 = (await state(p)).t;

    for (const [o, f] of E) {
      await fill(p, o);
      await send(p);
      is('mistake in ' + f, await p.evaluate(() => [
        document.activeElement.id,
        document.getElementById('bf-e').hidden,
        document.getElementById('bf-e').textContent.length > 8
      ]), [f, false, true]);
    }

    is('nothing was made of it', (await state(p)).t, m0);
    is('errors', p.errs, []);
    is(
      'nothing asked for but places',
      p.asked.filter(u => !u.startsWith('https://geocoding-api.open-meteo.com/v1/search?name=')),
      []
    );
  }

  if (part === 'place') {
    const p = await tab(b, { w: 1280, h: 800, lang: 'en', zone: 'Asia/Kolkata' }), cx = p.context(), asked = [];
    let on = true;
    const place = (name, lat, lon, tz, admin1, cc, pop, fc) => ({
      name,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      admin1,
      country_code: cc,
      population: pop,
      feature_code: fc || 'PPL'
    });

    await p.unroute(/^https?:/);
    await p.route(/^https?:/, r => {
      const u = new URL(r.request().url());
      asked.push(u.href);

      if (!on) return r.abort();
      const json = o => r.fulfill({
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify(o)
      });

      if (u.hostname === 'geocoding-api.open-meteo.com') {
        const q = u.searchParams.get('name').toLowerCase();

        return json({
          results: q.startsWith('khaj') ? [place('Khajuraho', 24.8518, 79.9222, 'Asia/Kolkata', 'Madhya Pradesh', 'IN', 19282)] : q.startsWith('spring') ? [
            place('Springfield', 39.80172, -89.64371, 'America/Chicago', 'Illinois', 'US', 116250),
            place('Springfield', 37.21533, -93.29824, 'America/Chicago', 'Missouri', 'US', 166810),
            place('Spring Lake', 1, 1, 'UTC', 'x', 'US', 0, 'LK')
          ] : q.startsWith('evil') ? [place('<img src=x onerror="window.HACK=1">', 10, 10, 'Etc/GMT', '<b>x</b>', 'IN', 5)] : []
        });
      }

      if (u.hostname === 'api.open-meteo.com') return json({
        timezone: +u.searchParams.get('longitude') > 60 ? 'Asia/Kolkata' : 'America/Los_Angeles',
        utc_offset_seconds: 0
      });

      return r.abort();
    });

    await ready(p, 'still&nointro');
    const field = '#lp-i',
          now = () => p.evaluate(() => ({
            n: T(PLACE.w.n),
            lat: PLACE.w.lat,
            lon: PLACE.w.lon,
            z: PLACE.w.z,
            mode: S.mode,
            live: S.live
          }));

    const show = async () => {
      if (!(await p.$(field + ':visible'))) await p.evaluate(() => {
        UI.left(null);
        UI.left('place');
      });

      await p.click(field);
    };

    const type = async s => {
            await show();
            await p.keyboard.press('ControlOrMeta+A');
            await p.keyboard.type(s);
          },
          paste = async s => {
            await show();
            await p.keyboard.press('ControlOrMeta+A');
            await p.evaluate(s => document.execCommand('insertText', false, s), s);
            await p.keyboard.press('Enter');
          };

    const settle = async () => {
      await p.waitForTimeout(250);
      await p.evaluate(() => App.run(6, 1 / 20));
      await p.waitForTimeout(80);
    };

    await type('Khajuraho');
    await p.waitForSelector('#lp-l li');
    await p.waitForTimeout(500);
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter');
    await settle();
    is('a village from the internet', await now(), {
      n: 'Khajuraho',
      lat: 24.8518,
      lon: 79.9222,
      z: 'Asia/Kolkata',
      mode: 'g',
      live: true
    });

    await type('Springfield');
    await p.waitForFunction(() => document.querySelectorAll('#lp-l li').length === 2);
    is(
      'two of one name, told apart, no lake',
      await p.$$eval('#lp-l li', l => l.map(x => x.innerText.replace(/\s*\n\s*/g, ' | '))),
      ['Springfield | Missouri, United States', 'Springfield | Illinois, United States']
    );

    await p.click('#lp-l li:nth-child(2)');
    await settle();
    is('the second one', (({ lat, z }) => [lat, z])(await now()), [39.8017, 'America/Chicago']);
    await paste(
      'https://www.google.com/maps/place/Konark+Sun+Temple/@19.8875,86.0919,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d19.8875952!4d86.0945407!16zL20v'
    );

    await settle();
    is('a Google Maps link', await now(), {
      n: 'Konark Sun Temple',
      lat: 19.8876,
      lon: 86.0945,
      z: 'Asia/Kolkata',
      mode: 'g',
      live: true
    });

    await paste('37.7749, -122.4194');
    await settle();
    is('two numbers', (({ lat, lon, z }) => [lat, lon, z])(await now()), [37.7749, -122.4194, 'America/Los_Angeles']);
    await paste('https://maps.app.goo.gl/AbCdEf123');
    await p.waitForTimeout(150);
    is('a short link is explained', await p.$eval('#lp-s', e => /short link/i.test(e.innerText)), true);
    await type('evil');
    await p.waitForSelector('#lp-l li');
    await p.click('#lp-l li');
    await settle();
    is(
      'a name from the internet is never read as HTML',
      await p.evaluate(() => [window.HACK || 0, document.querySelectorAll('#ui img').length]),
      [0, 0]
    );

    await type('Zzzzqq');
    await p.waitForFunction(() => /Nothing found/.test(document.getElementById('lp-s').innerText));
    n++;
    on = false;
    await type('Ujjain');
    await p.waitForSelector('#lp-l li');
    is('without internet the list of the page is there', await p.$eval('#lp-l li b', e => e.innerText), 'Ujjain');
    await p.keyboard.press('Enter');
    await settle();
    is('and the place is taken', (await now()).n, 'Ujjain');
    await type('Nowherepur');
    await p.waitForFunction(() => /No internet/.test(document.getElementById('lp-s').innerText));
    n++;
    await cx.grantPermissions(['geolocation']);
    await cx.setGeolocation({ latitude: 12.9716, longitude: 77.5946 });
    await show();
    await p.click('#p-left [data-gps]');
    await p.waitForFunction(() => Math.abs(PLACE.w.lat - 12.9716) < .01, null, { timeout: 12000 });
    await settle();
    is('the place of the browser, clock from the nearest city', (await now()).z, 'Asia/Kolkata');
    const hosts = [...new Set(asked.map(u => new URL(u).hostname))].sort(), keys = [...new Set(asked.flatMap(u => [...new URL(u).searchParams.keys()]))].sort();
    is('only these are asked', hosts, ['api.open-meteo.com', 'geocoding-api.open-meteo.com']);
    is('and only this is told', keys, ['count', 'format', 'language', 'latitude', 'longitude', 'name', 'timezone']);
    is(
      'a spot is told to a kilometre at most',
      asked.filter(u => /latitude=/.test(u) && !/latitude=-?\d+\.\d\d&longitude=-?\d+\.\d\d&/.test(u)),
      []
    );

    is('errors', p.errs, []);
  }

  if (part === 'live') {
    const size = (process.argv[4] || '1280x800').split('x').map(Number), touch = size[0] < 760;
    let p = await tab(b, { w: size[0], h: size[1], lang: 'en', touch, zone: 'Europe/Berlin' });
    await ready(p, 'still&nointro');
    const press = async s => touch ? p.tap(s) : p.click(s), run = (n = 6) => p.evaluate(n => App.run(n, 1 / 20), n), low = await p.evaluate(() => innerHeight <= 520 && innerWidth > innerHeight);
    const see = () => p.evaluate(() => {
      const c = document.querySelector('.ck-p');

      return {
        mode: S.mode,
        live: S.live,
        sky: T(PLACE.w.n),
        z: PLACE.w.z,
        off: PLACE.w.off,
        birth: T(PLACE.b.n),
        lat: PLACE.w.lat,
        lon: PLACE.w.lon,
        chip: document.querySelector('#b-place span').textContent.trim(),
        line: c ? [...c.querySelectorAll('span,em')].map(e => e.textContent).join(', ') : '',
        tag: document.getElementById('b-place').title,
        lag: C.lagna.lon,
        made: C.t,
        at: T(C.x.at.n)
      };
    });

    const mode = async m => {
            await press(`#u-mode [data-v=${m}]`);
            await run();
          },
          note = () => p.evaluate(() => {
            const t = document.querySelector('.toast');
            return t.classList.contains('on') ? t.innerText.replace(/\s+/g, ' ').trim() : '';
          });

    /* the way to the search is the one a person takes: the name of the place in the line of the clock; in a low window the pin above */
    const search = async () => {
            const s = low ? '#b-place' : '.ck-p';
            await press(s);
            await p.waitForSelector('#lp-i:visible');
          },
          choose = async n => {
            await search();
            is('the field for a new place is empty', await p.inputValue('#lp-i'), '');
            await press('#lp-i');
            await p.keyboard.type(n);
            is('only the new name stands in it', await p.inputValue('#lp-i'), n);
            await p.waitForSelector('#lp-l li');
            await p.keyboard.press('Enter');
            await p.waitForTimeout(150);
            await run();
          };

    /* what rises there now, by the formula of this test: the house numbers of the live sky must follow it */
    const rises = async w => {
      const r = await p.evaluate(() => {
              const t = S.t;

              return { t, lat: PLACE.w.lat, lon: PLACE.w.lon, one: Wheel.house(1).s, mode: S.mode };
            }),
            l = lagna(r.t, r.lat, r.lon),
            d = Math.min(l % 30, 30 - l % 30);

      n++;

      if (r.mode === 'g' && d > .05 && r.one !== Math.floor(l / 30) + 1)
        bad.push(`${w}: first house ${r.one}, wanted ${Math.floor(l / 30) + 1}`);
    };

    /* a chart, then the live sky: it is seen from the place of birth, and that is said */
    await open(p);
    await fill(p, { name: 'Asha', d: 14, m: 8, y: 1990, h: 6, mi: 30, ap: 'AM', place: 'Puri' });

    /* a press into a filled field takes the whole name: the next letters replace it */
    await press('#bf-p-i');
    await p.keyboard.type('Jaisalmer');
    is('a new name replaces the old one', await p.inputValue('#bf-p-i'), 'Jaisalmer');
    await p.waitForSelector('#bf-p-l li');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#bf-p-m:not([hidden])');
    await send(p);
    await p.waitForTimeout(150);
    await run();
    let r = await see();
    const made = r.made, lag = r.lag;
    is(
      'the birth chart says its place',
      [r.mode, r.chip, r.line],
      ['n', 'Birth Jaisalmer', low ? 'Jaisalmer, place of birth' : 'Jaisalmer, place of birth']
    );

    await mode('g');
    r = await see();
    is(
      'the live sky begins at the place of birth',
      [r.mode, r.live, r.sky, r.z, r.chip, r.line],
      ['g', true, 'Jaisalmer', 'Asia/Kolkata', 'Transit Jaisalmer', 'Jaisalmer, place of birth']
    );

    const t = await note();
    is(
      'and that is said, with the way to another place',
      [/Live transit from Jaisalmer \(place of birth\)/.test(t), /Another place\?/.test(t)],
      [true, true]
    );

    await rises('Jaisalmer');

    /* another place, by the search */
    await choose('Dwarka');
    r = await see();
    is('another place', [r.mode, r.live, r.sky, r.chip, r.line], ['g', true, 'Dwarka', 'Transit Dwarka', 'Dwarka']);
    is('the birth chart did not move', [r.made, r.lag, r.birth, r.at], [made, lag, 'Jaisalmer', 'Jaisalmer']);
    await rises('Dwarka');
    await mode('n');
    r = await see();
    is('birth again', [r.chip, r.line, r.lag], ['Birth Jaisalmer', 'Jaisalmer, place of birth', lag]);
    await mode('b');
    r = await see();
    is('both: the chosen place', [r.sky, r.chip, r.line], ['Dwarka', 'Transit Dwarka', 'Dwarka']);
    is('both: houses from the birth', await p.evaluate(() => LAG === C.lagna.sign), true);

    /* every chart has its own */
    await open(p);
    await fill(p, { name: 'Ben', d: 4, m: 7, y: 1985, h: 11, mi: 59, ap: 'PM', place: 'New York' });
    await send(p);
    await p.waitForTimeout(150);
    await run();
    await mode('g');
    r = await see();
    is(
      'the next chart begins at its own place of birth',
      [r.sky, r.z, r.line],
      ['New York', 'America/New_York', 'New York, place of birth']
    );

    await rises('New York');
    await p.evaluate(() => UI.openOne(People.list().find(x => x.name === 'Asha').id));
    await run();
    await mode('g');
    r = await see();
    is('the first one still has the chosen place', r.sky, 'Dwarka');
    await p.reload();
    await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
    r = await p.evaluate(() => [People.name(C.x), T(PLACE.w.n), T(PLACE.b.n)]);
    is('also after opening the page again', r, ['Asha', 'Dwarka', 'Jaisalmer']);

    /* a change of the name keeps it; one press leads back */
    await p.evaluate(() => {
      UI.mode('g');
      App.run(4, 1 / 20);
      UI.left('me');
    });

    await press(`#p-left [data-edit="${await p.evaluate(() => C.x.id)}"]`);
    await fill(p, { name: 'Asha D' });
    await send(p);
    await p.waitForTimeout(150);
    await run();
    is(
      'a changed name keeps the chosen place',
      await p.evaluate(() => [People.name(C.x), T(PLACE.w.n)]),
      ['Asha D', 'Dwarka']
    );

    await mode('g');
    await search();
    is('the panel shows both places', await p.evaluate(
      () => [...document.querySelectorAll('#p-left .wh2 button')].map(e => e.innerText.replace(/\s+/g, ' ').trim() + (e.getAttribute('aria-pressed') === 'true' ? ' *' : ''))
    ), ['Jaisalmer place of birth', 'Where I am ask the browser']);

    await press('#p-left [data-home]');
    await p.waitForTimeout(150);
    await run();
    r = await see();
    is('one press: back to the place of birth', [r.sky, r.line, r.mode], ['Jaisalmer', 'Jaisalmer, place of birth', 'g']);
    is(
      'nothing of it stays in the storage',
      await p.evaluate(() => JSON.parse(localStorage.getItem('bk3d.charts')).filter(x => x.live).length),
      0
    );

    /* from the birth chart the search leads to the live sky */
    await mode('n');
    await choose('Puri');
    r = await see();
    is(
      'chosen while the birth chart was open',
      [r.mode, r.live, r.sky, r.line, r.birth],
      ['g', true, 'Puri', 'Puri', 'Jaisalmer']
    );

    /* the clock of an old birth is not the clock of today */
    await open(p);
    await fill(p, { name: 'Old', d: 1, m: 6, y: 1905, h: 8, mi: 0, ap: 'AM', place: 'Kolkata', offset: '+5:53:20' });
    await send(p);
    await p.waitForTimeout(150);
    await run();
    const old = await p.evaluate(() => [C.x.at.off, new Date(C.t).toISOString()]);
    await mode('g');
    r = await see();
    is(
      'today is told by the clock of today',
      [old[1], Math.round(old[0] * 60), r.sky, r.off, r.line],
      ['1905-06-01T02:06:40.000Z', 21200, 'Kolkata', undefined, 'Kolkata, place of birth']
    );

    /* a guest leaves nothing behind; the example has its own place */
    await open(p);
    await fill(p, { name: 'Guest', d: 9, m: 9, y: 1999, h: 9, mi: 9, ap: 'AM', place: 'Tokyo' });
    await press('#bf-k');
    await send(p);
    await p.waitForTimeout(150);
    await run();
    await mode('g');
    await choose('Mathura');
    is('a guest looks from elsewhere', [(await see()).sky, await p.evaluate(() => /Guest|Tokyo/.test(JSON.stringify({
      ...localStorage
    })))], ['Mathura', false]);

    await p.evaluate(() => UI.openOne('ex'));
    await run();
    await mode('g');
    is('the example keeps to its own place', (await see()).sky, 'Ujjain');
    is('the notice comes twice at most', await p.evaluate(() => {
      const o = [];
      UI.openOne(People.list().find(x => x.name === 'Asha D').id);

      for (let i = 0; i < 4; i++) {
        UI.mode('n');
        App.run(.2, .05);
        document.querySelector('.toast').classList.remove('on');
        UI.mode('g');
        o.push(document.querySelector('.toast').classList.contains('on'));
      }

      return o.filter(Boolean).length <= 2 && !o[3];
    }), true);

    is('errors', p.errs, []);
    is('only the search asks the internet', p.asked.filter(
      u => !/^https:\/\/geocoding-api\.open-meteo\.com\/v1\/search\?name=(Jaisalmer|Dwarka|New\+?%?2?0?York|Puri|Kolkata|Tokyo|Mathura)&count=20&language=en&format=json$/.test(u)
    ), []);
  }

  if (part === 'keep') {
    let p = await tab(b, { w: 1280, h: 800, lang: 'en' });
    await ready(p, 'still&nointro');
    const run = () => p.evaluate(() => App.run(5, 1 / 20)), names = () => p.evaluate(() => People.list().map(x => x.name));
    await open(p);
    await fill(p, { name: 'One', d: 1, m: 2, y: 1980, h: 3, mi: 4, ap: 'PM', place: 'Puri' });
    await send(p);
    await run();
    await open(p);
    await fill(p, { name: 'Two', d: 5, m: 6, y: 1970, h: 7, mi: 8, ap: 'AM', place: 'Paris' });
    await send(p);
    await run();
    is('two charts', await names(), ['Two', 'One']);
    await p.evaluate(() => UI.left('me'));
    await p.click('#p-left [data-edit]');
    is(
      'the old values stand in the form',
      await p.evaluate(() => ['name', 'd', 'm', 'y', 'h', 'mi', 'p-i'].map(k => document.getElementById('bf-' + k).value)),
      ['Two', '5', '6', '1970', '7', '08', 'Paris']
    );

    await fill(p, { name: 'Two b', mi: 30 });
    await send(p);
    await run();
    is(
      'changed, not doubled',
      [await names(), new Date((await state(p)).t).toISOString()],
      [['Two b', 'One'], '1970-06-05T06:30:00.000Z']
    );

    await open(p);
    await fill(p, { name: 'Guest', d: 9, m: 9, y: 1999, h: 9, mi: 9, ap: 'AM', place: 'Tokyo' });
    await p.click('#bf-k');
    await send(p);
    await run();
    is('a guest is shown', (await state(p)).name, 'Guest');
    is('but not written down', await p.evaluate(() => /Guest/.test(JSON.stringify({...localStorage }))), false);
    await p.reload();
    await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
    is('after opening again', await names(), ['Two b', 'One']);
    await p.evaluate(() => UI.left('me'));
    const del = '#p-left [data-del]';
    await p.click(del);
    is('one press does not delete', (await names()).length, 2);
    await p.click(del);
    await run();
    is('two presses do', (await names()).length, 1);
    is('gone from the storage too', await p.evaluate(() => JSON.parse(localStorage.getItem('bk3d.charts')).length), 1);
    is('errors', p.errs, []);
    await p.context().close();

    /* the page open in two tabs: neither loses what the other one has kept */
    p = await tab(b, { w: 1000, h: 700, lang: 'en' });
    await ready(p, 'still&nointro');
    const p2 = await p.context().newPage();
    p2.on('pageerror', e => p.errs.push(e.message));
    await p2.route(/^https?:/, r => r.abort());
    await p2.goto(p.url());
    await p2.waitForFunction(() => window.ready, null, { timeout: 20000 });
    const put = (w, id, y) => w.evaluate(([id, y]) => {
            People.save({
              id,
              name: id,
              d: [y, 2, 3, 4, 5],
              t: Date.UTC(y, 1, 3, 4, 5),
              at: Places.city('Puri')
            }, true);

            UI.openOne(id);
          }, [id, y]),
          all = w => w.evaluate(() => [People.list(), JSON.parse(localStorage.getItem('bk3d.charts'))].map(L => L.map(x => x.name).sort().join(' ')));

    await put(p, 'A', 1980);
    await put(p2, 'B', 1990);
    is('two tabs: both charts are kept', [await all(p), await all(p2)], [['A B', 'A B'], ['A B', 'A B']]);
    await p.evaluate(() => People.setPlace(C.x, Places.city('Dwarka')));
    await put(p2, 'C', 1970);
    is('two tabs: the place chosen in the other one stays', [
      await p2.evaluate(() => T(People.place(People.find('A')).n)),
      await p.evaluate(() => [People.list().includes(C.x), T(People.place(C.x).n)])
    ], ['Dwarka', [true, 'Dwarka']]);

    await p2.evaluate(() => People.save(Object.assign({}, People.find('A'), {
      name: 'A2',
      t: Date.UTC(1981, 1, 3, 4, 5),
      d: [1981, 2, 3, 4, 5]
    }), true));

    await p.evaluate(() => People.setPlace(C.x, Places.city('Mathura')));
    is('two tabs: a change made there is not undone here', [await all(p), await p2.evaluate(() => {
      People.list();
      const x = People.find('A');
      return [x.name, x.d[0], T(People.place(x).n)];
    })], [['A2 B C', 'A2 B C'], ['A2', 1981, 'Mathura']]);

    await p2.evaluate(() => People.remove('A'));
    await put(p, 'D', 1960);
    is(
      'two tabs: what was deleted does not come back',
      [await all(p), await all(p2)],
      [['B C D', 'B C D'], ['B C D', 'B C D']]
    );

    is('two tabs: errors', p.errs, []);
    await p.context().close();

    /* a full storage: what cannot be written stays at least until the page is closed */
    p = await tab(b, { lang: 'en' });
    await ready(p, 'still&nointro');
    await put(p, 'Written', 1980);
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });

    await put(p, 'E', 1981);
    await put(p, 'F', 1982);
    is('a full storage', [await all(p), p.errs], [['E F Written', 'Written'], []]);
    await p.context().close();

    /* damaged storage: the page opens with the example */
    for (const [w, s] of [['broken JSON', { charts: '[{"id":' }], ['a word', { charts: '"hello"', place: '"x"', recent: '7', cur: '{}' }], ['old or strange charts', {
      charts: JSON.stringify([null, {}, { id: 'a', t: 'x' }, { id: 'b', t: 1e15, d: [1, 1, 1, 1, 1], at: { lat: 1, lon: 1, n: 'x', z: 'Asia/Kolkata' } }, { id: 'c', t: 0, d: [1970, 1, 1, 0, 0], at: { lat: 999, lon: 0, n: 'x', z: 'UTC' } }, { id: 'd', t: 0, d: [1970, 1, 1, 0, 0], at: { lat: 9, lon: 0, n: 'x', z: 'No/Where' } }]),
      cur: '"zz"',
      place: '{"lat":null}'
    }]]) {
      p = await tab(b, {});
      await p.addInitScript(s => {
        for (const k in s)
          localStorage.setItem('bk3d.' + k, s[k]);
      }, s);

      await ready(p, 'still&nointro');
      await p.evaluate(() => {
        UI.mode('g');
        App.run(3, .05);
        UI.left('me');
      });

      is(
        'storage with ' + w,
        [(await state(p)).ex, await names(), await p.evaluate(() => PLACE.w.lat), p.errs],
        [true, [], 23.1824, []]
      );

      await p.context().close();
    }

    /* a browser that forbids storage */
    p = await tab(b, { lang: null });
    await p.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('forbidden');
      }
    }));

    await ready(p, 'still&nointro');
    await open(p);
    await fill(p, { name: 'Here only', d: 1, m: 2, y: 1980, h: 3, mi: 4, ap: 'PM', place: 'Puri' });
    await send(p);
    await p.evaluate(() => App.run(5, 1 / 20));
    is(
      'without storage a chart is still made, and stands in the list',
      [(await state(p)).name, await names(), p.errs],
      ['Here only', ['Here only'], []]
    );
  }

  await b.close();
  console.log(`form ${part}: ${n} things looked at, wrong ${bad.length}`);
  bad.forEach(x => console.log('   ' + x));
  process.exitCode = bad.length ? 1 : 0;
})().catch(fail);
