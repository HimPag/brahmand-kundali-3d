/* ═══════════════════════════════════════════════════════════════
   Names and numbers beside the bodies. Written as page text, so that
   they stay sharp; placed so that no text ever lies on another one:
   each label tries places around its body, then a shorter text, and leaves
   only when even two letters find no room.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Labels = (() => {
  const host = document.getElementById('lb'), I = new Map();
  let W = 1, H = 1, fresh = 0;

  /* places around the body, near ones first: [x side, y side, distance] */
  const NEAR = [[0, 1, 1], [0, -1, 1], [1, 0, 1], [-1, 0, 1], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]],
        FAR = [1.9, 2.9, 4.2].flatMap(d => [
          [0, 1, d],
          [0, -1, d],
          [1, .4, d],
          [-1, .4, d],
          [1, -.6, d],
          [-1, -.6, d],
          [.6, 1, d],
          [-.6, 1, d],
          [.6, -1, d],
          [-.6, -1, d]
        ]),
        ALL = NEAR.concat(FAR),
        LAST = ALL.concat([5.8, 7.6, 9.6].flatMap(d => [
          [1, .4, d],
          [-1, .4, d],
          [1, -.6, d],
          [-1, -.6, d],
          [.6, 1, d],
          [-.6, 1, d],
          [.6, -1, d],
          [-.6, -1, d],
          [0, 1, d],
          [0, -1, d]
        ]));

  function get(id, cls) {
    let q = I.get(id);

    if (q) return q;
    const el = document.createElement('div');
    el.className = 'lb ' + cls;
    const ln = document.createElement('i');
    ln.className = 'lb-ln';
    host.append(ln, el);
    q = {
      id,
      el,
      ln,
      cls,
      html: '',
      w: 0,
      h: 0,
      x: 0,
      y: 0,
      r: 0,
      pri: 0,
      want: false,
      c: -1,
      on: false,
      px: 0,
      py: 0,
      t: 0,
      fix: false
    };

    I.set(id, q);
    return q;
  }

  /* html may be a list, longest first: the longest text that finds a free place is shown, so nothing vanishes because it has much to say */
  function many(q, a) {
    const key = a.map(h => h.replace(/[\d०-९]/g, '0')).join('|');
    q.vs = a;

    if (q.vk !== key) {
      q.vk = key;
      q.vm = null;
      q.vi = Math.min(q.vi || 0, a.length - 1);
    }

    return a[Math.min(q.vi || 0, a.length - 1)];
  }

  const measure = q => {
    q.vm = q.vs.map(h => {
      q.el.innerHTML = h;
      return [q.el.offsetWidth, q.el.offsetHeight];
    });

    q.el.innerHTML = q.vs[q.vi];
    q.html = q.vs[q.vi];
  };

  /* short: the last resort, two letters, shown only where nothing longer finds a place.
       o: pts = own places to try [x, y, −1 above | 0 centre | 1 below]; html, x, y (screen), r (free radius), pri, fix (centre exactly here), cls (extra class), op (strength), keep (never leaves) */
  function put(id, cls, o) {
    const q = get(id, cls);
    q.sh = o.short ? 1 : 0;

    if (o.short || Array.isArray(o.html)) o = Object.assign({}, o, {
      html: many(q, [].concat(o.html, o.short || []))
    });
    else
      q.vs = null;

    if (q.html !== o.html) {
      q.html = o.html;
      q.el.innerHTML = o.html;
      q.key = o.key || o.html.replace(/[\d०-९]/g, '0');

      if (q.k0 !== q.key) {
        q.k0 = q.key;
        q.w = 0;
      }
    }

    const c = 'lb ' + cls + (o.cls ? ' ' + o.cls : '');

    if (q.cn !== c) {
      q.cn = c;
      q.el.className = c + (q.on ? ' on' : '');
      q.w = 0;
      q.vm = null;
    }

    q.x = o.x;
    q.y = o.y;
    q.r = o.r || 0;
    q.pri = o.pri || 0;
    q.fix = !!o.fix;
    q.keep = !!o.keep;
    q.op = o.op == null ? 1 : o.op;
    q.want = true;
    q.only = o.only;
    q.pts = o.pts;
    q.st = fresh;
    return q;
  }

  const hit = (a, b, m) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
  const box = (q, c) => {
    const g = 5;
    let dx, dy;

    if (q.pts) {
      dx = c[0] - q.x;
      dy = c[1] + c[2] * (q.h / 2 + 2) - q.y;
    } else if (q.fix) {
      dx = 0;
      dy = 0;
    } else {
      const s = c[2] === 1 ? 1 : 0, R = q.r + g;
      dx = c[0] * (s ? R + q.w / 2 : q.r + q.w * .35 + 22 * c[2]);
      dy = c[1] * (s ? R + q.h / 2 : q.r + q.h * .5 + 17 * c[2]);

      if (s && c[0] && c[1]) {
        dx = c[0] * (R * .72 + q.w / 2);
        dy = c[1] * (R * .72 + q.h / 2);
      }
    }

    return { x0: q.x + dx - q.w / 2, x1: q.x + dx + q.w / 2, y0: q.y + dy - q.h / 2, y1: q.y + dy + q.h / 2, dx, dy };
  };

  function solve(w, h, walls, discs, now) {
    W = w;
    H = h;
    const L = [];
    I.forEach(q => {
      if (q.st !== fresh) q.want = false;

      if (q.want) {
        if (q.vs) {
          if (!q.vm) measure(q);
          [q.w, q.h] = q.vm[q.vi];
        } else if (!q.w) {
          q.w = q.el.offsetWidth;
          q.h = q.el.offsetHeight;
        }

        L.push(q);
      }
    });

    /* a name with a fixed place keeps at least the room for its shortest form: no longer neighbour may stand there */
    const own = L.filter(q => q.fix && q.sh).map(q => {
      const [w, h] = q.vm[q.vs.length - 1];

      return { q, x0: q.x - w / 2, x1: q.x + w / 2, y0: q.y - h / 2, y1: q.y + h / 2 };
    });

    L.sort((a, b) => b.pri - a.pri || (a.id < b.id ? -1 : 1));
    const done = [];

    for (const q of L) {
      const lim = b => b.x0 >= 4 && b.x1 <= W - 4 && b.y0 >= 4 && b.y1 <= H - 4;
      let C = q.pts ? q.pts : q.fix ? [[0, 0, 1]] : q.only ? NEAR.slice(0, q.only) : ALL, best = -1, bb = null, bs = 1e9;
      const n0 = q.vs ? q.vs.length : 1, v0 = q.vi || 0, nl = n0 - q.sh;
      let last = false;
      const cost = (i, hard) => {
        const c = C[i], b = box(q, c);

        if (!lim(b) && (!q.fix || b.x0 < 1 || b.x1 > W - 1 || b.y0 < 1 || b.y1 > H - 1)) return null;

        /* one point: the width is known in whole points only */for (const o of walls) if (hit(b, o, 3)) return null;

        for (const o of done) if (hit(b, o, q.fix && o.f ? 1 : 4)) return null;

        if (q.fix && !last) for (const o of own) if (o.q !== q && hit(b, o, 1)) return null;
        let s = i * (q.pts ? 5 : 2) + (i === q.c ? -9 : 0);

        if (!q.fix) for (const o of own) if (hit(b, o, 4)) s += 60;

        for (const d of discs) {
          if (d.id === q.id) continue;
          const x = clamp(d.x, b.x0, b.x1) - d.x, y = clamp(d.y, b.y0, b.y1) - d.y, k = d.r * .9 - Math.hypot(x, y);

          if (k > 0) s += q.pts ? 22 + k * 2 : 14 + k * .8;
        }

        return { s, b };
      };

      const seek = () => {
        best = -1;
        bb = null;
        bs = 1e9;

        for (let i = 0; i < C.length; i++) {
          if (best > -1 && i * (q.pts ? 5 : 2) - 9 > bs) break;
          const r = cost(i);

          if (r && r.s < bs) {
            bs = r.s;
            best = i;
            bb = r.b;
          }
        }
      };

      const use = v => {
        if (v !== v0) {
          q.vi = v;
          q.html = q.vs[v];
          q.el.innerHTML = q.html;
        }
      };

      if (n0 < 2)
        seek();
      else {
        /* a longer text comes only when there is some room to spare: no flicker */
        for (let v = 0; v < nl; v++) {
          const [w, h] = q.vm[v], more = v < v0;
          q.w = w + (more ? 12 : 0);
          q.h = h + (more ? 7 : 0);
          seek();

          if (best < 0 || bs >= 13 && !q.fix && v < nl - 1) continue;

          if (more) {
            q.w = w;
            q.h = h;
            seek();
          }

          use(v);
          break;
        }

        if (best < 0 && q.sh) {
          [q.w, q.h] = q.vm[n0 - 1];
          last = true;
          seek();

          if (best < 0 && C === ALL) {
            C = LAST;
            seek();
          }

          if (best > -1) use(n0 - 1);
        }
      }

      if (best < 0) {
        q.want = false;
        continue;
      }

      q.b = bb;
      bb.f = q.fix;
      done.push(bb);

      if (q.c !== best) {
        if (q.on && q.c > -1 && !q.fix) {
          q.t = now + 110;
        }

        q.c = best;
        q.jump = true;
      }
    }

    I.forEach(q => {
      if (!q.want) {
        if (q.on) {
          q.on = false;
          q.el.classList.remove('on');
          q.ln.classList.remove('on');
        }

        if (q.st < fresh - 1200) {
          q.el.remove();
          q.ln.remove();
          I.delete(q.id);
        }

        return;
      }

      if (q.t && now < q.t) {
        if (q.on) {
          q.on = false;
          q.el.classList.remove('on');
          q.ln.classList.remove('on');
        }

        return;
      }

      q.t = 0;
      const x = Math.round(q.b.x0 * 2) / 2, y = Math.round(q.b.y0 * 2) / 2;
      q.el.style.transform = `translate3d(${x}px,${y}px,0)`;
      q.el.style.setProperty('--o', q.op);

      if (!q.on) {
        q.on = true;
        q.el.classList.add('on');
      }

      const far = !q.fix && !q.pts && q.c > 7;

      if (far) {
        const cx = clamp(q.x, q.b.x0 + 4, q.b.x1 - 4), cy = q.b.dy > 0 ? q.b.y0 : q.b.y1, ax = cx - q.x, ay = cy - q.y, l = Math.hypot(ax, ay) || 1, s = q.r;
        q.ln.style.transform = `translate3d(${q.x + ax / l * s}px,${q.y + ay / l * s}px,0) rotate(${Math.atan2(ay, ax)}rad) scaleX(${Math.max(0, l - s)})`;
      }

      q.ln.classList.toggle('on', far);
    });

    fresh++;
  }

  return {
    put,
    solve,
    I,
    remeasure() {
      I.forEach(q => {
        q.w = 0;
        q.vm = null;
      });
    },

    /* the name at a point of the picture, or the nearest one within m; a press goes through the names to the picture, so that one can also drag there */
    at(x, y, m) {
      let r = null, b = m + .01;
      I.forEach(q => {
        if (!q.on || !q.want || !q.b) return;
        const d = Math.hypot(Math.max(q.b.x0 - x, 0, x - q.b.x1), Math.max(q.b.y0 - y, 0, y - q.b.y1));

        if (d < b) {
          b = d;
          r = q.id;
        }
      });

      return r;
    },

    /* for the checks: every text that is on the page now, with its box */
    boxes() {
      const o = [];
      I.forEach(q => {
        if (q.on && q.want) o.push({ id: q.id,...q.b });
      });

      return o;
    }
  };
})();
