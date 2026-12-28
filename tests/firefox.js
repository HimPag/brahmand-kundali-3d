/* node firefox.js [page.html] [folder for pictures] : the page in Firefox, without a window, with an empty profile of its own (your own profile is never opened).
   It talks to Firefox over WebDriver BiDi, so nothing has to be installed. FIREFOX=/path/to/firefox when it is not found by itself. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');

const page = path.resolve(process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : path.join(__dirname, '..', 'index.html')), out = process.argv[3];

const exe = [
  process.env.FIREFOX,
  '/Applications/Firefox.app/Contents/MacOS/firefox',
  '/usr/bin/firefox',
  '/snap/bin/firefox',
  'C:\\Program Files\\Mozilla Firefox\\firefox.exe'
].find(x => x && fs.existsSync(x));

if (!exe) {
  console.error('no Firefox found: set FIREFOX');
  process.exit(2);
}

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-ff-')),
      port = 9300 + process.pid % 500,
      ff = spawn(exe, ['--headless', '--no-remote', '--profile', prof, '--remote-debugging-port=' + port, 'about:blank'], {
        stdio: 'ignore'
      });

const wait = ms => new Promise(r => setTimeout(r, ms)), wt = new Map(), errs = [], bad = [];
let ws, id = 0, ok = 0;

const is = (good, what) => {
  if (good) ok++; else bad.push(what);
};

const call = (method, params = {}) => new Promise((yes, no) => {
  const i = ++id;
  wt.set(i, [yes, no]);
  ws.send(JSON.stringify({ id: i, method, params }));
  setTimeout(() => {
    if (wt.delete(i)) no(new Error('no answer to ' + method));
  }, 25000);
});

const end = c => {
  try {
    ff.kill();
  } catch (e) {}

  setTimeout(() => {
    fs.rmSync(prof, { recursive: true, force: true });
    process.exit(c);
  }, 700);
};

(async () => {
  for (let i = 0; ; i++) {
    try {
      ws = new WebSocket(`ws://127.0.0.1:${port}/session`);
      await new Promise((yes, no) => {
        ws.onopen = yes;
        ws.onerror = () => no(new Error('closed'));
      });

      break;
    } catch (e) {
      if (i > 60) throw new Error('Firefox did not open its port');
      await wait(250);
    }
  }

  ws.onmessage = e => {
    const m = JSON.parse(e.data);

    if (m.id && wt.has(m.id)) {
      const [yes, no] = wt.get(m.id);
      wt.delete(m.id);
      m.type === 'error' ? no(new Error(m.error + ': ' + m.message)) : yes(m.result);
    } else if (m.method === 'log.entryAdded' && m.params.level === 'error')
      errs.push(String(m.params.text).slice(0, 200));
  };

  const s = await call('session.new', { capabilities: {} });
  await call('session.subscribe', { events: ['log.entryAdded'] });
  const cx = (await call('browsingContext.getTree')).contexts[0].context;
  await call('browsingContext.setViewport', {
    context: cx,
    viewport: { width: 1280, height: 800 },
    devicePixelRatio: 2
  });

  const js = async x => {
    const r = await call('script.evaluate', {
      expression: `(async()=>{${x}})().then(v=>JSON.stringify(v===undefined?null:v))`,
      target: { context: cx },
      awaitPromise: true
    });

    if (r.type !== 'success') throw new Error((r.exceptionDetails || {}).text || 'script failed');

    return JSON.parse(r.result.value);
  };

  const shot = async n => {
    if (out) {
      const r = await call('browsingContext.captureScreenshot', { context: cx });
      fs.writeFileSync(path.join(out, 'ff_' + n + '.png'), Buffer.from(r.data, 'base64'));
    }
  };

  const press = (x, y) => call('input.performActions', {
    context: cx,
    actions: [{
      type: 'pointer',
      id: 'm',
      parameters: { pointerType: 'mouse' },
      actions: [{ type: 'pointerMove', x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 90 }, { type: 'pointerUp', button: 0 }]
    }]
  });

  const keys = a => call('input.performActions', {
    context: cx,
    actions: [{
      type: 'key',
      id: 'k',
      actions: a.flatMap(k => [{ type: 'keyDown', value: k }, { type: 'keyUp', value: k }])
    }]
  });

  const on = async sel => {
    const q = await js(
      `const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'nearest'});await new Promise(r=>setTimeout(r,60));const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]`
    );

    if (!q) throw new Error('not there: ' + sel);
    await press(q[0], q[1]);
  };

  await call('browsingContext.navigate', {
    context: cx,
    url: 'file://' + encodeURI(page) + '?nointro',
    wait: 'complete'
  });

  const ms = await js(`for(let i=0;i<800&&!window.ready;i++)await new Promise(r=>setTimeout(r,25));return Math.round(window.ready||0)`);
  is(ms > 0, 'not ready');
  console.log('Firefox', s.capabilities.browserVersion, '| ready after', ms, 'ms |', await js(
    `const g=G.r.getContext(),d=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER)+', '+G.r.domElement.width+'x'+G.r.domElement.height`
  ));

  const even = () => js(
    `return await new Promise(done=>{const f=[];let l=0,t0=0;const g=t=>{if(l)f.push(t-l);else t0=t;l=t;if(t-t0<2500)requestAnimationFrame(g);else done((1000*f.length/f.reduce((a,b)=>a+b,0)).toFixed(1)+' pictures a second, sharpness '+S.q);};requestAnimationFrame(g);})`
  );

  /* a birth typed into the form with the mouse and the keyboard */
  await js(`UI.setLang('en');UI.cta(false)`);
  await on('#b-me');
  await wait(300);
  const type = async (sel, t) => {
    await on(sel);
    await js(`document.activeElement.select()`);
    await keys([...t]);
  };

  await type('#bf-name', 'Asha');
  await type('#bf-d', '14');
  await js(`const e=document.getElementById('bf-m');e.value='8';e.dispatchEvent(new Event('change',{bubbles:true}))`);
  await type('#bf-y', '1990');
  await type('#bf-h', '6');
  await type('#bf-mi', '30');
  await on('#bf-ap [data-v=AM]');
  await type('#bf-p-i', 'Jaisalmer');
  await wait(500);
  await keys(['']);
  await wait(300);
  await on('.bf .now.go');
  await wait(900);
  const c = await js(`return [new Date(C.t).toISOString(),People.name(C.x),C.x.at.lat,S.mode,People.list().length]`);
  is(
    c[0] === '1990-08-14T01:00:00.000Z' && c[1] === 'Asha' && Math.abs(c[2] - 26.9) < .1 && c[4] === 1,
    'the typed birth became ' + JSON.stringify(c)
  );

  await wait(2500);
  await shot('chart');
  await on('#u-mode [data-v=g]');
  await on('#u-view [data-v=c]');
  await wait(4500);
  console.log('ring:', await even());
  await shot('ring');

  /* names pressed with the mouse; first let the camera come to rest */
  for (const p of ['Sun', 'Saturn', 'Jupiter', 'Mars', 'Moon']) {
    const q = await js(
      `UI.clear();await new Promise(r=>setTimeout(r,900));const at=()=>{const b=Labels.boxes().find(x=>x.id==='t${p}');return b?[(b.x0+b.x1)/2,(b.y0+b.y1)/2]:null;};let a=at(),n=0;for(let i=0;i<40&&n<4;i++){await new Promise(r=>setTimeout(r,160));const b=at();n=a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<.6?n+1:0;a=b;}return a`
    );

    if (!q) continue;
    await press(q[0], q[1]);
    const g = await js(
      `for(let i=0;i<40&&!S.sel;i++)await new Promise(r=>setTimeout(r,50));return [S.sel&&S.sel.p,document.getElementById('p-info').hidden,document.querySelectorAll('#p-info .dr').length]`
    );

    is(g[0] === p && !g[1] && g[2] > 0, 'pressed ' + p + ', got ' + g);
  }

  await wait(1200);
  await shot('belts');
  await on('#p-info [data-a=near]');
  await wait(2600);
  is(await js(`return !!S.close`), 'the close look did not open');
  await shot('near');
  await js(`UI.clear()`);
  await on('#u-view [data-v=s]');
  await wait(4200);
  console.log('sky: ', await even());
  await shot('sky');
  const d = await js(`return ['Sun','Moon','Saturn'].map(p=>Math.abs(AST.w180(AST.lon(p,S.t)-AST.lon(p,Date.now())))*3600)`);
  is(d.every(x => x < 3), 'the live sky is not at this moment: ' + d);
  console.log('right', ok, 'wrong', bad.length, bad, '| errors', errs.slice(0, 4));
  end(bad.length || errs.length ? 1 : 0);
})().catch(e => {
  console.log('FAILED', e.message.slice(0, 300), errs.slice(0, 3));
  end(1);
});
