/* ═══════════════════════════════════════════════════════════════
   Drishti as a belt of light: it starts at the planet, widens, and
   lies over the whole house it looks at. The inside of the belt has
   the colour of its effect, the two edges the colour of the planet;
   the light inside runs from the planet to the house.
   Also: the paths of the planets with their backward loops.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Belts = (() => {
  const g = new THREE.Group(), B = [], NT = 80, NS = 14;

  function build() {
    for (let i = 0; i < 9; i++) {
      const p = [], ix = [];

      for (let t = 0; t <= NT; t++) for (let s = 0; s <= NS; s++) {
        p.push(t / NT, s / NS, 0);

        if (t < NT && s < NS) {
          const a = t * (NS + 1) + s;
          ix.push(a, a + 1, a + NS + 2, a, a + NS + 2, a + NS + 1);
        }
      }

      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      ge.setIndex(ix);
      const u = {
        A: { value: V3() },
        Cn: { value: V3() },
        E0: { value: V3() },
        E1: { value: V3() },
        Sd: { value: V3() },
        uR: { value: 4 },
        uG: { value: 0 },
        uC: { value: rgb('#fff') },
        uP: { value: rgb('#fff') },
        uA: { value: 0 },
        uSh: { value: i * .37 },
        uHot: { value: 0 },
        uCam: U.uCam
      };

      const m = new THREE.Mesh(ge, glowMat({
        side: THREE.DoubleSide,
        vertexShader: `uniform vec3 A,Cn,E0,E1,Sd,uCam;uniform float uR,uT,uSh;varying vec2 v;varying float vF;
        void main(){float t=position.x,s=position.y;v=vec2(t,s);float w=smoothstep(0.,1.,t);vec3 a=A+Sd*(s-.5)*2.*uR*.62,e=mix(E0,E1,s),c=Cn+mix(Sd*uR,(E1-E0)*.5,.55)*(s-.5)*1.25;
        vec3 p=mix(mix(a,c,t),mix(c,e,t),t);vec3 d=mix(c-a,e-c,t);vec3 sd=mix(Sd,normalize(E1-E0),w);vec3 n=normalize(cross(d,sd));float q=(s-.5)*2.;p+=n*(q*q-.4)*mix(uR*.25,4.5,w)*sin(t*3.14159);p+=n*sin(t*9.-uT*1.6+uSh*6.)*.55*sin(t*3.14159);
        vF=abs(dot(n,normalize(uCam-p)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: GN + `varying vec2 v;varying float vF;uniform float uG,uA,uSh,uHot;uniform vec3 uC,uP;void main(){float t=v.x,s=v.y,q=abs(s-.5)*2.;if(t>uG)discard;float head=exp(-(uG-t)*26.)*step(uG,.999);
          float L=t*3.2-uT*.42;float n=n4(vec3(L*.55,s*.55,uSh+uT*.02)).r,f=n4(vec3(L*1.35,s*2.4,uSh+.4)).g;float st=pow(smoothstep(.36,.95,n*.55+f*.55),1.6);
          float ch=fract(t*7.-uT*.55-q*.55);float chev=smoothstep(.0,.05,ch)*smoothstep(.34,.05,ch)*smoothstep(1.,.86,q);
          float ed=smoothstep(.87,.955,q)*smoothstep(1.,.985,q),soft=smoothstep(1.,.80,q);
          vec3 k=uC*(soft*(.075+st*.42+chev*.30)+head*1.6)+mix(uP,uC,.25)*ed*1.35+uC*exp(-pow(q*2.2,2.))*.05;
          float a=mix(.55,1.,smoothstep(0.,.16,t))*smoothstep(0.,.05,t);k*=a*uA*(1.+uHot*.55)*mix(1.35,.85,vF);gl_FragColor=vec4(k,uA*soft*.13*a);}`,

        uniforms: u
      }));

      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 4;
      g.add(m);
      B.push({ m, u, g: 0, a: 0, on: false, mid: V3() });
    }

    return g;
  }

  const a = V3(), b = V3(), c = V3(), d = V3(), e = V3();

  /* the widest line inside house h that lies square to the way the belt comes (from the direction w, in half degrees); counted from the middle of the house */
  const LN = {},
        CE = h => {
          const v = KB_POLY[h].split(' ').map(q => q.split(',').map(Number));
          return [(v.reduce((a, q) => a + q[0], 0) / v.length - 200) * SC, (200 - v.reduce((a, q) => a + q[1], 0) / v.length) * SC];
        };

  function across(h, w) {
    const key = h * 1000 + w;

    if (LN[key]) return LN[key];
    const [cx, cy] = CE(h), vx = Math.cos(w / 2 * DEG), vy = Math.sin(w / 2 * DEG), ux = -vy, uy = vx, dep = (x, y) => kbDepth(h, x / SC + 200, 200 - y / SC) * SC;
    let B = null;

    for (let j = -4; j <= 4; j++) {
      const ox = cx + vx * j * 3, oy = cy + vy * j * 3;

      if (dep(ox, oy) < 3) continue;
      let r = 0, l = 0;

      while (r < 62 && dep(ox + ux * (r + 1), oy + uy * (r + 1)) > 2.4)
        r++;

      while (l < 62 && dep(ox - ux * (l + 1), oy - uy * (l + 1)) > 2.4)
        l++;

      const w = Math.min(r + l, 56), s = w - Math.abs(j) * 1.6, m = (r - l) / 2;

      if (!B || s > B.s) B = { s, x: ox + ux * m, y: oy + uy * m, w: w / 2 };
    }

    return LN[key] = B ? [B.x - cx - ux * B.w, B.y - cy - uy * B.w, B.x - cx + ux * B.w, B.y - cy + uy * B.w] : [-ux * 12, -uy * 12, ux * 12, uy * 12];
  }

  /* from: planet position, r: its size, s: sign it looks at, view: 0 ring, 1 chart; sky: seen from inside */
  function put(i, from, r, s, o) {
    const q = B[i], u = q.u, p = Wheel.P[s], k = p.k;
    u.A.value.copy(from);
    u.uR.value = r * 1.05;
    Wheel.at(s, .04, .5, a, 0, k * 7.4 - (1 - k) * 4.4);
    Wheel.at(s, .96, .5, b, 0, k * 7.4 - (1 - k) * 4.4);

    if (k > .5) {
      const w = Math.round(AST.wrap(Math.atan2(from.y - p.cen[1], from.x - p.cen[0]) / DEG) * 2) % 720, A = across(p.a, w), B = p.mx ? across(p.b, w) : A, z = 7.6 + p.up * 5, l = i => p.cen[i & 1] + mix(A[i], B[i], p.mx);
      a.lerp(e.set(l(0), l(1), z), (k - .5) * 2);
      b.lerp(e.set(l(2), l(3), z), (k - .5) * 2);
    }

    u.E0.value.copy(a);
    u.E1.value.copy(b);
    c.copy(a).add(b).multiplyScalar(.5);

    /* the way there: above the middle in the ring, towards us in the chart, along the vault in the sky */
    const m = u.Cn.value.copy(from).add(c).multiplyScalar(.5), L = from.distanceTo(c);

    if (o.sky) {
      m.normalize().multiplyScalar(80);
      m.y += 26 + o.lane * 13;
    } else {
      const ring = e.set(0, 18 + L * .17 + o.lane * 9, 0);
      m.lerp(d.copy(m).add(ring), 1 - k);
      m.z += k * (16 + L * .30 + o.lane * 3);
    }

    /* the short side of the belt at the planet: across the way it goes, and wide open to the eye */
    d.copy(m).sub(from).normalize();
    e.copy(U.uCam.value).sub(from).normalize();
    u.Sd.value.crossVectors(d, e).normalize();

    if (u.Sd.value.dot(e.copy(b).sub(a)) < 0) u.Sd.value.negate();
    q.mid.copy(from).multiplyScalar(.16).addScaledVector(m, .48).addScaledVector(c, .36);
    u.uC.value.copy(o.tone);
    u.uP.value.copy(o.col);
    u.uHot.value = o.hot;
  }

  return {
    g,
    B,
    build,
    put,
    step(dt) {
      for (const q of B) {
        q.a = damp(q.a, q.on ? 1 : 0, q.on ? 7 : 9, dt);

        if (q.on)
          q.g = Math.min(1, q.g + dt / q.dur);
        else if (q.a < .01) {
          q.g = 0;
          q.a = 0;
        }

        q.u.uA.value = q.a;
        q.u.uG.value = q.g >= 1 ? 1.01 : easeOut(q.g);
        q.m.visible = q.a > .01;
      }
    }
  };
})();

/* ── paths: where each planet was and will be, seen from the Earth; the loops are its vakri movement ── */
const Trails = (() => {
  const g = new THREE.Group(),
        T = {},
        N = 220,
        D = { Moon: 13, Mercury: 190, Venus: 260, Sun: 182, Mars: 380, Jupiter: 400, Saturn: 400 };

  function build() {
    Object.keys(D).forEach(p => {
      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      const q = new Float32Array(N);

      for (let i = 0; i < N; i++) q[i] = i / (N - 1) * 2 - 1;
      ge.setAttribute('q', new THREE.BufferAttribute(q, 1));
      const m = new THREE.Line(ge, glowMat({
        vertexShader: 'attribute float q;varying float v;void main(){v=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying float v;uniform vec3 c;uniform float uK,uNow;void main(){float x=v-uNow,a=x<0.?mix(.95,.10,min(-x,1.)):step(.5,fract(v*60.))*mix(.75,.04,min(x,1.));gl_FragColor=vec4(c*a*uK,0.);}',
        uniforms: { c: { value: rgb(GC[p]) }, uK: { value: .3 }, uNow: { value: 0 } }
      }));

      m.frustumCulled = false;
      g.add(m);
      T[p] = { m, t0: null, todo: N };
    });

    return g;
  }

  const d = V3();

  return {
    g,
    T,
    build,
    /* a few points per picture, so that nothing stutters */
    set(ms, vis, sel) {
      let left = 44;
      g.visible = vis > .01;

      if (!g.visible) return;

      for (const p in T) {
        const q = T[p], w = D[p] * DAY;

        if (q.t0 == null || Math.abs(ms - q.t0) > w * .25) {
          if (q.t0 == null || q.todo >= N) {
            q.t0 = ms;
            q.todo = 0;
          }
        }

        const a = q.m.geometry.attributes.position;

        while (q.todo < N && left > 0) {
          const i = q.todo++, z = AST.pos(p, q.t0 + (i / (N - 1) * 2 - 1) * w);
          dirOf(z.lon, z.lat, d).multiplyScalar(shellR(p, z.dist));
          a.setXYZ(i, d.x, d.y, d.z);
          left--;

          if (q.todo === N) a.needsUpdate = true;
        }

        q.m.material.uniforms.uNow.value = (ms - q.t0) / w;
        const on = sel ? p === sel : true;
        q.k = mix(q.k || 0, on ? (sel ? 1.1 : .22) : .05, .08);
        q.m.material.uniforms.uK.value = q.k * vis;
        q.m.visible = q.ready = q.todo >= N || q.ready;
      }
    }
  };
})();

/* ── touch: a planet of now stands on a birth degree (within 3°20′, a quarter of a nakshatra) ── */
const Links = (() => {
  const g = new THREE.Group(), B = [], N = 30;

  function build() {
    for (let i = 0; i < 8; i++) {
      const p = [], ix = [];

      for (let t = 0; t <= N; t++) {
        p.push(t / N, -1, 0, t / N, 1, 0);

        if (t < N) {
          const a = t * 2;
          ix.push(a, a + 2, a + 3, a, a + 3, a + 1);
        }
      }

      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      ge.setIndex(ix);
      const u = {
              A: { value: V3() },
              Z: { value: V3() },
              Up: { value: V3() },
              uW: { value: 1.5 },
              uA: { value: 0 },
              uC: { value: rgb('#fff') },
              uP: { value: rgb('#fff') }
            },
            m = new THREE.Mesh(ge, glowMat({
              side: THREE.DoubleSide,
              vertexShader: `uniform vec3 A,Z,Up,uCam;uniform float uW;varying vec2 v;vec3 at(float t){return mix(A,Z,t)+Up*sin(t*3.14159);}
        void main(){v=position.xy;vec3 p=at(v.x),d=at(v.x+.02)-at(v.x-.02);p+=normalize(cross(d,uCam-p))*v.y*uW;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,

              fragmentShader: 'varying vec2 v;uniform float uT,uA;uniform vec3 uC,uP;void main(){float y=v.y*v.y,p=fract(v.x*1.5-uT*.55);float k=exp(-y*34.)*1.1+exp(-y*5.)*.20;k*=.45+1.3*exp(-pow((p-.5)*5.,2.));k*=smoothstep(0.,.06,v.x)*smoothstep(1.,.94,v.x);gl_FragColor=vec4(mix(uC,uP,v.x)*k*uA,0.);}',
              uniforms: {...u, uCam: U.uCam }
            }));

      m.frustumCulled = false;
      m.visible = false;
      g.add(m);
      B.push({ m, u, a: 0, on: false, mid: V3() });
    }

    return g;
  }

  return {
    g,
    B,
    build,
    put(i, a, z, up, ca, cz, w) {
      const q = B[i], u = q.u;
      u.A.value.copy(a);
      u.Z.value.copy(z);
      u.Up.value.copy(up);
      u.uC.value.copy(ca);
      u.uP.value.copy(cz);
      u.uW.value = w;
      q.mid.copy(a).add(z).multiplyScalar(.5).add(up);
      q.on = true;
    },

    step(dt) {
      for (const q of B) {
        q.a = damp(q.a, q.on ? 1 : 0, 5, dt);
        q.u.uA.value = q.a;
        q.m.visible = q.a > .01;
      }
    }
  };
})();
