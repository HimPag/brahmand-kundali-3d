/* what every test in this folder needs: a headless Chromium with the page in it, and no internet.
   npm install playwright-core            (or: PLAYWRIGHT=/path/to/playwright-core)
   BROWSER=/path/to/chrome                when it is not found by itself */
const fs = require('fs'), path = require('path');

const load = () => {
  for (const n of [process.env.PLAYWRIGHT, 'playwright-core', 'playwright']) if (n) try {
    return require(n);
  } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
  }

  console.error('playwright-core is missing: npm install playwright-core, or set PLAYWRIGHT to its folder');
  process.exit(2);
};

const BROWSERS = [
  process.env.BROWSER,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];

const browser = () => {
  const exe = BROWSERS.find(x => x && fs.existsSync(x));

  /* the browser itself gets no internet either: Edge would fetch more than 100 MB at every start and leave it half finished in the temp folder */
  if (!exe) {
    console.error('no Chromium browser found: set BROWSER');
    process.exit(2);
  }

  return load().chromium.launch({
    executablePath: exe,
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND'].concat(process.platform === 'darwin' ? ['--use-angle=metal'] : [])
  });
};

/* the page to test: the first argument, or index.html beside this folder */
const PAGE = path.resolve(process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : path.join(__dirname, '..', 'index.html')), url = (q = '') => 'file://' + PAGE + (q ? '?' + q : '');

/* a new tab: o = {w,h,touch,dpr,lang,calm,store,net}; errors of the page are collected in p.errs */
async function tab(b, o = {}) {
  const c = await b.newContext({
          viewport: { width: o.w || 1280, height: o.h || 800 },
          deviceScaleFactor: o.dpr || 1,
          hasTouch: !!o.touch,
          isMobile: !!o.touch,
          reducedMotion: o.calm ? 'reduce' : 'no-preference',
          timezoneId: o.zone || undefined
        }),
        p = await c.newPage();

  p.errs = [];
  p.asked = [];
  p.on('pageerror', e => p.errs.push(e.message.slice(0, 300)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_FAILED|ERR_INTERNET/.test(m.text())) p.errs.push(m.text().slice(0, 300));
  });

  p.on('request', r => {
    if (/^http/.test(r.url())) p.asked.push(r.url());
  });

  if (!o.net) await p.route(/^https?:/, r => r.abort());
  const s = Object.assign(o.lang ? { lang: o.lang } : {}, o.store);

  if (Object.keys(s).length) await p.addInitScript(s => {
    for (const k in s) if (localStorage.getItem('bk3d.' + k) == null)
      localStorage.setItem('bk3d.' + k, JSON.stringify(s[k]));
  }, s);

  return p;
}

const ready = (p, q) => p.goto(url(q)).then(() => p.waitForFunction(() => window.ready, null, { timeout: 20000 }));

module.exports = {
  browser,
  tab,
  ready,
  url,
  PAGE,
  fail: e => {
    console.log('FAILED', e.message.slice(0, 600));
    process.exit(1);
  }
};
