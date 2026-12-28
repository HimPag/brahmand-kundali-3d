/* ═══════════════════════════════════════════════════════════════
   The 27 nakshatras above the ring: a round seal with the symbol,
   the name, and in small letters the deity (nature). The dots on the
   rim are the stars of the nakshatra. Far away the small letters
   rest; the nearer one comes, the more is written. The symbol moves
   as its nature says: fixed, walking, flaring, two-coloured, quick,
   breathing, sparkling.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Nak = (() => {
  /* a nakshatra in degrees; foot of the band and its height; middle and radius of a seal */
  const g = new THREE.Group(), NQ = 40 / 3, Y0 = HH + 1, BH = 8.8, SY = Y0 + 13.3, SR = 3.9;

  /* the sheet with the writing: cells across, down; size of a cell; the units of height it holds */
  const NX = 5, NY = 6, CW = 819, CU = 8.2, CH = Math.round(CW / (NQ * DEG * RR) * CU);

  /* the sheet with the symbols: cells across, their size, reach of the distance */
  const SX = 6, SZ = 160, SP = 12;

  /* four numbers each: name, small letters, seal, light (−1 rests … 1 shines) */
  const now = new Float32Array(108), goal = new Float32Array(108).fill(0);

  /* seen from high above the names grow flat: the seals shrink with them, else they would lie on the names */
  const FL = '1.16';

  /* near: could be seen now, so names look for a place beside it */
  const WD = [new Float32Array(27), new Float32Array(27)],
        SEALS = Array.from({ length: 27 }, (_, i) => ({ id: 'q' + i, x: 0, y: 0, r: 0, z: 0, on: false, near: false }));

  let band, seals, tx, cv, first = true;
  const hiU = {
    uHi: { value: [0, 1, 2].map(() => new THREE.Vector4(-1, 0, 0, 0)) },
    uHc: { value: [0, 1, 2].map(() => new THREE.Color(0, 0, 0)) }
  };

  /* ── the symbols as distances to their lines: sharp at any size ── */
  function symbols() {
    const S = SZ, rows = Math.ceil(27 / SX), out = new Uint8Array(SX * S * rows * S * 2), c = document.createElement('canvas');
    c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true }),
          INF = 1e9,
          f = new Float64Array(S),
          d = new Float64Array(S),
          v = new Int16Array(S),
          z = new Float64Array(S + 1);

    const pass = (A, o, st) => {
      for (let i = 0; i < S; i++) f[i] = A[o + i * st];
      let k = 0;
      v[0] = 0;
      z[0] = -INF;
      z[1] = INF;

      for (let q = 1; q < S; q++) {
        let s;
        do {
          const r = v[k];
          s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
        } while (s <= z[k] && --k > -1);

        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = INF;
      }

      k = 0;

      for (let q = 0; q < S; q++) {
        while (z[k + 1] < q)
          k++;

        const r = v[k];
        A[o + q * st] = f[r] + (q - r) * (q - r);
      }
    };

    const dist = A => {
      for (let i = 0; i < S; i++) pass(A, i, S);

      for (let i = 0; i < S; i++) pass(A, i * S, 1);
    };

    const done = {};

    for (let n = 1; n <= 27; n++) {
      const id = NKD[n].i, I = NKI[id];
      let q = done[id];

      if (!q) {
        q = done[id] = new Uint8Array(S * S * 2);
        const grab = () => x.getImageData(0, 0, S, S).data,
              fresh = () => {
                x.setTransform(1, 0, 0, 1, 0, 0);
                x.fillStyle = '#000';
                x.fillRect(0, 0, S, S);
                x.setTransform(S / 64, 0, 0, S / 64, 0, 0);
                x.fillStyle = x.strokeStyle = '#fff';
                x.lineWidth = 1.75;
                x.lineCap = x.lineJoin = 'round';
              };

        fresh();

        if (I.s) x.stroke(new Path2D(I.s));

        if (I.d.length) x.fill(new Path2D(I.d.map(dotP).join('')));
        const a = grab(), A = new Float64Array(S * S), B = new Float64Array(S * S);

        for (let i = 0; i < S * S; i++) {
          const m = a[i * 4] / 255;
          A[i] = m >= 1 ? 0 : m <= 0 ? INF : Math.max(0, .5 - m) ** 2;
          B[i] = m <= 0 ? 0 : m >= 1 ? INF : Math.max(0, m - .5) ** 2;
        }

        dist(A);
        dist(B);
        fresh();

        if (I.f) x.fill(new Path2D(I.f));
        const b = grab();

        for (let i = 0; i < S * S; i++) {
          q[i * 2] = clamp(.5 + (Math.sqrt(B[i]) - Math.sqrt(A[i])) / (2 * SP)) * 255;
          q[i * 2 + 1] = b[i * 4];
        }
      }

      const cx = (n - 1) % SX * S, cy = Math.floor((n - 1) / SX) * S;

      for (let y = 0; y < S; y++) out.set(q.subarray(y * S * 2, (y + 1) * S * 2), ((cy + y) * SX * S + cx) * 2);
    }

    const t = new THREE.DataTexture(out, SX * S, rows * S, THREE.RGFormat, THREE.UnsignedByteType);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.colorSpace = THREE.NoColorSpace;
    t.unpackAlignment = 2;
    t.needsUpdate = true;
    return t;
  }

  /* ── names and small letters ── */
  function names() {
    const c = cv.getContext('2d'), u = CH / CU, ff = getComputedStyle(document.body).fontFamily, W = NQ * DEG * RR;
    c.fillStyle = '#000';
    c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';

    for (let i = 0; i < 27; i++) {
      const X = (i % NX + .5) * CW, Y = Math.floor(i / NX) * CH;
      [[nkName(i + 1), 3.5, 600, 4.4], [`${T(NKD[i + 1].d)} (${T(NKV[NKD[i + 1].v].n)})`, 2.0, 500, 1.4]].forEach(([t, s, b, y], k) => {
        let z = s * u;
        do {
          c.font = `${b} ${z}px ${ff}`;
          z *= .97;
        } while (c.measureText(t).width > (W - 1.3) * u && z > 8);

        WD[k][i] = c.measureText(t).width / CW;
        c.fillText(t, X, Y + CH - y * u);
      });
    }

    tx.needsUpdate = true;
  }

  function build() {
    cv = document.createElement('canvas');
    cv.width = CW * NX;
    cv.height = CH * NY;
    tx = new THREE.CanvasTexture(cv);
    tx.format = THREE.RedFormat;
    tx.anisotropy = 8;
    tx.colorSpace = THREE.NoColorSpace;
    const N = 324, p = [], u = [], ix = [];

    for (let i = 0; i <= N; i++) {
      const a = i / N * TAU;
      p.push(Math.cos(a) * RR, Y0, -Math.sin(a) * RR, Math.cos(a) * RR, Y0 + BH, -Math.sin(a) * RR);
      u.push(i / N, 0, i / N, 1);

      if (i < N) {
        const q = i * 2;
        ix.push(q, q + 2, q + 3, q, q + 3, q + 1);
      }
    }

    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    ge.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    ge.setIndex(ix);
    band = new THREE.Mesh(ge, glowMat({
      side: THREE.DoubleSide,
      uniforms: { uK: { value: 1 }, uN: { value: now }, uW: Wheel.W.win, t: { value: tx },...hiU },
      vertexShader: 'varying float vL;varying vec2 vU;varying vec3 vN,vW;void main(){vU=uv;vL=uv.x*27.;vN=vec3(position.x,0.,position.z)*.01;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float vL;varying vec2 vU;varying vec3 vN,vW;uniform float uK;uniform vec3 uCam;uniform sampler2D t;uniform vec4 uHi[3],uN[27];uniform vec3 uHc[3];` + Wheel.opn(5) + `
      void main(){float i=min(floor(vL),26.),f=vL-i;if(dot(vN,uCam-vW)<0.)f=1.-f;vec4 s=uN[int(i)];float y=vU.y*${BH.toFixed(1)},cy=(y-.45)/${CU.toFixed(2)};
        vec2 G=vec2(${NX}.,${NY}.),uv=vec2(mod(i,G.x)+f,G.y-floor(i/G.x)-1.+cy)/G,dx=vec2(dFdx(vL),dFdx(vU.y)*${(BH / CU).toFixed(4)})/G,dy=vec2(dFdy(vL),dFdy(vU.y)*${(BH / CU).toFixed(4)})/G;
        float in_=step(0.,cy)*step(cy,1.),row=step(3.72,y),a=textureGrad(t,uv,dx,dy).r*in_,sh=textureGrad(t,uv,dx+vec2(.006,0.),dy+vec2(0.,.012)).r*in_,on=mix(s.y,s.x,row),rest=1.-.72*max(-s.w,0.),up=max(s.w,0.);
        a*=on;sh*=on;float w=fwidth(vL),b=(1.-smoothstep(w*.5,w*1.8,min(f,1.-f)))*smoothstep(8.8,1.,y),pa=fract(vL*4.),pd=(1.-smoothstep(w*2.,w*6.,min(pa,1.-pa)))*step(y,.55);
        vec3 c=mix(vec3(1.,.80,.46),vec3(.74,.85,1.),row),o=c*a*mix(.98,1.05,row)*(1.+.45*up)+vec3(.62,.76,1.)*(b*.55+pd*.35+.42*(1.-smoothstep(0.,.35,y)));
        for(int k=0;k<3;k++)if(abs(uHi[k].x-i)<.5&&uHi[k].y>0.)o=o*1.2+uHc[k]*uHi[k].y*(.16*smoothstep(8.8,2.,y)+a*1.3);
        gl_FragColor=vec4(o*.66,min(.20*smoothstep(8.8,5.5,y)+sh*1.5,.72))*uK*rest;if(uW[0].w>.01)gl_FragColor*=mix(.10,1.,open(vW));}`
    }));

    const sp = [], sm = [], si = [];

    for (let i = 0; i < 27; i++) {
      const q = NKD[i + 1];

      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        sp.push(x, y, 0);
        sm.push(i, q.v, q.c);
      }

      si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }

    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    sg.setAttribute('aM', new THREE.Float32BufferAttribute(sm, 3));
    sg.setIndex(si);
    seals = new THREE.Mesh(sg, glowMat({
      side: THREE.DoubleSide,
      uniforms: { uK: { value: 1 }, uN: { value: now }, tS: { value: symbols() },...hiU },
      vertexShader: `attribute vec3 aM;uniform vec4 uN[27];uniform float uK;uniform vec3 uCam;varying vec2 vQ;varying vec4 vS;varying vec3 vM;void main(){float a=(aM.x+.5)*${(NQ * DEG).toFixed(7)};vS=uN[int(aM.x+.5)];vM=aM;vQ=position.xy*1.45;float on=clamp(vS.z,0.,1.);
        vec3 w=vec3(cos(a)*100.,${SY.toFixed(2)},-sin(a)*100.),d=uCam-w;float sc=min(1.,length(d.xz)/length(d)*${FL});vec4 v=viewMatrix*vec4(w,1.);v.xy+=vQ*sc*${SR.toFixed(2)}*(.55+.45*on)*(1.+.10*max(vS.w,0.));gl_Position=on*uK<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,

      fragmentShader: GN + `varying vec2 vQ;varying vec4 vS;varying vec3 vM;uniform float uK;uniform sampler2D tS;uniform vec4 uHi[3];uniform vec3 uHc[3];
      float dist(vec2 p){vec2 u=vec2(p.x,-p.y)/1.50+.5;if(u.x<.004||u.y<.004||u.x>.996||u.y>.996)return -12.;return (texture2D(tS,(vec2(mod(vM.x,6.),floor(vM.x/6.+.01))+u)/vec2(6.,5.)).r-.5)*24.;}
      void main(){vec2 q=vQ;float r=length(q),px=fwidth(vQ.x),on=clamp(vS.z,0.,1.),up=max(vS.w,0.),k=.28+.72*up,v=vM.y,i=vM.x,t=uT,z=1.,gain=1.;vec2 p=q;vec3 L=vec3(1.,.83,.52),F=vec3(1.,.72,.34);
        /* the seven ways to move */
        if(v<.5)gain=1.06;
        else if(v<1.5)p.x-=sin(t*1.25+i)*.13*k;
        else if(v<2.5){vec2 n=n4(vec3(q.x*.55,q.y*.45-t*.55,i*.37)).rg-.5;p+=vec2(n.x*.16,n.y*.10)*k*smoothstep(-.8,.8,q.y);gain=1.+(n4(vec3(t*.42,i*.71,.3)).r-.5)*2.2*k;L=mix(L,vec3(1.,.50,.22),.30+.45*k);F=vec3(1.,.34,.12);}
        else if(v<3.5){float m=.5+.5*sin(atan(q.y,q.x)+t*.9+i);L=mix(L,vec3(.50,.86,1.),m*(.35+.5*k));F=mix(F,vec3(.3,.6,1.),m);}
        else if(v<4.5){float s=fract(t*.38+i*.21)*4.4-2.2;gain=1.+exp(-pow((dot(q,vec2(.8,.6))-s)*3.2,2.))*(1.2+1.6*k);}
        else if(v<5.5){z=1.+.055*sin(t*1.35+i)*k;gain=1.+.28*sin(t*1.35+i)*k;L=mix(L,vec3(1.,.80,.74),.4);}
        else L=mix(L,vec3(.90,.93,1.),.35);
        p/=z;float e=px/1.50*160.,d=dist(p),a=clamp(d/e+.5+clamp((e-1.6)*.22,0.,.55),0.,1.),gl=exp(min(d,0.)*.30);
        vec2 fu=vec2(p.x,-p.y)/1.50+.5;float fl=max(abs(p.x),abs(p.y))<.74?texture2D(tS,(vec2(mod(i,6.),floor(i/6.+.01))+fu)/vec2(6.,5.)).g:0.;
        float in_=1.-smoothstep(1.-px,1.+px,r),rim=1.-smoothstep(.022,.022+px*1.3,abs(r-.985));
        /* one dot for each star */
        float n=vM.z,ro=v>.5&&v<1.5?t*.16*k:0.,an=atan(q.x,q.y)-ro,st=6.2831853/n,ai=floor(an/st+.5)*st+ro,rd=n>40.?.026:n>12.?.045:.078,dd=length(q-vec2(sin(ai),cos(ai))*.985),dot_=1.-smoothstep(rd-px*.5,rd+px*.9,dd);
        vec3 o=vec3(.030,.042,.105)*in_*(1.2-r*.5);o+=F*fl*in_*.17*gain;o+=L*(a*1.18+gl*.20)*in_*gain;o+=vec3(1.,.70,.32)*rim*(.42+.7*up);o+=vec3(1.,.93,.78)*(dot_*1.35+exp(-dd*dd/(rd*rd*5.))*.22);
        if(v>5.5){float an2=atan(q.y,q.x)*2.5464791,c=floor(an2),h=fract(sin(c*91.7+floor(t*1.6+i)*7.3+i)*4375.5),s=abs(fract(an2)-.5);float ra=smoothstep(.10,.0,s)*step(.62,h)*smoothstep(1.02,1.06,r)*smoothstep(1.42,1.10,r)*(1.-fract(t*1.6+i));o+=vec3(.92,.95,1.)*ra*(.7+1.4*k);}
        float halo=exp(-max(r-1.,0.)*7.)*(1.-in_)*smoothstep(1.44,1.12,r);o+=vec3(1.,.66,.28)*halo*.55*up;
        for(int j=0;j<3;j++)if(abs(uHi[j].x-i)<.5&&uHi[j].y>0.)o+=uHc[j]*uHi[j].y*(rim*1.0+halo*.8+in_*.10);
        float m=on*uK*(1.-.74*max(-vS.w,0.));gl_FragColor=vec4(o*.72,in_*.74+halo*.12)*m;}`
    }));

    seals.renderOrder = 2;
    band.frustumCulled = seals.frustumCulled = false;
    g.add(band, seals);
    return g;
  }

  /* ── which of them may be seen now: no text on text, no seal under a name or a graha ── */
  const Q = [V3(), V3(), V3(), V3()], cC = V3(), A1 = V3();
  const quad = (i, project, k) => {
    const c = (i + .5) * NQ, h = WD[k][i] * NQ / 2, y0 = k ? Y0 + 1.15 : Y0 + 3.95, y1 = k ? Y0 + 3.6 : Y0 + 8.5, z = [];
    z.d = 0;

    for (const [j, x, y] of [[0, -h, y0], [1, h, y0], [2, h, y1], [3, -h, y1]]) {
      const a = (c + x) * DEG, o = project(Q[j].set(Math.cos(a) * RR, y, -Math.sin(a) * RR), {});

      if (!o.front) return null;
      z.push([o.sx, o.sy]);
      z.d += o.z / 4;
    }

    z.b = {
      x0: Math.min(z[0][0], z[1][0], z[2][0], z[3][0]),
      x1: Math.max(z[0][0], z[1][0], z[2][0], z[3][0]),
      y0: Math.min(z[0][1], z[1][1], z[2][1], z[3][1]),
      y1: Math.max(z[0][1], z[1][1], z[2][1], z[3][1])
    };

    return z;
  };

  const touch = (a, b) => a.x1 > b.x0 && a.x0 < b.x1 && a.y1 > b.y0 && a.y0 < b.y1;
  const cross = (z, b) => {
    if (!touch(z.b, b)) return false;

    /* a four-cornered name and an upright box: do they touch? */
    if (z.length !== 4) return true;
    const c = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];

    for (let i = 0; i < 4; i++) {
      const p = z[i], q = z[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], f = a => a[0] * nx + a[1] * ny, A = z.map(f), B = c.map(f);

      if (Math.max(...A) < Math.min(...B) || Math.min(...A) > Math.max(...B)) return false;
    }

    return true;
  };

  const PARTS = [];

  /* does the slanting name come under its own seal? */
  const under1 = (z, s) => {
    const r = s.r * 1.02;

    for (let i = 0; i < 4; i++) {
      const p = z[i], q = z[(i + 1) % 4], dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((s.x - p[0]) * dx + (s.y - p[1]) * dy) / (dx * dx + dy * dy || 1));

      if (Math.hypot(p[0] + dx * t - s.x, p[1] + dy * t - s.y) < r) return true;
    }

    return false;
  };

  const disc = (s, b, k) => Math.hypot(clamp(s.x, b.x0, b.x1) - s.x, clamp(s.y, b.y0, b.y1) - s.y) < s.r * k;

  function under(texts, walls, project, pxPer) {
    /* texts: names beside the bodies; walls: buttons, panels, bodies */
    if (!g.visible) return;
    const wide = b => ({ x0: b.x0 - 4, x1: b.x1 + 4, y0: b.y0 - 3, y1: b.y1 + 3 });
    texts = texts.map(wide);
    walls = walls.map(wide);
    const boxes = texts.concat(walls);
    PARTS.length = 0;

    for (let i = 0; i < 27; i++) {
      const a = (i + .5) * NQ * DEG, s = SEALS[i];
      A1.set(Math.cos(a), 0, -Math.sin(a));
      const o = project(cC.copy(A1).multiplyScalar(RR).setY(SY), {}), u = pxPer(o.z), v = v2.copy(cam.position).sub(cC), fl = Math.hypot(v.x, v.z), face = Math.abs(v.dot(A1)) / Math.max(fl, 1);
      s.x = o.sx;
      s.y = o.sy;
      s.r = SR * u * Math.min(1, fl / Math.max(v.length(), 1) * FL);
      s.z = o.z;
      s.on = false;
      const k = o.front ? smooth(.16, .34, face) : 0;
      s.near = k > .3 && g.visible;

      /* seen edge-on it folds up; the small letters come when they can be read */
      const fine = smooth(3.7, 5.0, u * Math.min(1, face * 1.15));
      const T = [quad(i, project, 0), quad(i, project, 1), o.front ? Object.assign([], {
        b: { x0: s.x - s.r * 1.08, x1: s.x + s.r * 1.08, y0: s.y - s.r * 1.08, y1: s.y + s.r * 1.08 },
        d: o.z
      }) : null];

      [k, k * fine, k].forEach((w, j) => {
        const z = T[j];
        goal[i * 4 + j] = z && w > .02 && !(j < 2 ? boxes.some(b => cross(z, b)) : texts.some(b => disc(s, b, 1.05)) || walls.some(b => disc(s, b, .74))) ? w : 0;
      });

      for (let j = 0; j < 3; j++) if (j < 2 && goal[i * 4 + j] && goal[i * 4 + 2] && under1(T[j], s))
        goal[i * 4 + j] = 0;
      else if (goal[i * 4 + j] > .02) PARTS.push({ i, j, z: T[j], d: T[j].d });
    }

    PARTS.sort((a, b) => a.d - b.d);
    const kept = [];

    /* what is farther away gives way */
    for (const q of PARTS) {
      if (kept.some(w => w.i !== q.i && w.d < q.d - (q.j === 2 && w.j === 2 ? 0 : 12) && cross(q.z, w.z.b)))
        goal[q.i * 4 + q.j] = 0;
      else
        kept.push(q);
    }

    for (let i = 0; i < 27; i++) SEALS[i].on = goal[i * 4 + 2] > .3;
  }

  /* light: a nature chosen in the panel, a chosen nakshatra, the one under the hand */
  function rest(dt) {
    for (let i = 0; i < 27; i++) {
      const n = i + 1, w = S.nf ? (S.nf.has(n) ? 1 : -1) : S.nak ? (S.nak === n ? 1 : -.8) : 0;
      goal[i * 4 + 3] = S.hov && S.hov.k === 'q' && S.hov.n === n ? Math.max(w, .6) : w;
    }

    for (let j = 0; j < 108; j++)
      now[j] = dt == null || first ? goal[j] : damp(now[j], goal[j], j % 4 === 3 ? 6 : 10, dt);

    first = false;
  }

  return {
    g,
    build,
    names,
    under,
    rest,
    quad,
    cross,
    now,
    goal,
    SEALS,
    WD,
    SY,
    SR,
    NQ,
    TOP: SY + SR,
    set(k) {
      band.material.uniforms.uK.value = seals.material.uniforms.uK.value = k;
      g.visible = k > .003;
    },

    hi(i, n, c, k) {
      hiU.uHi.value[i].set(n - 1, k, 0, 0);
      hiU.uHc.value[i].copy(c);
    },

    /* the nakshatra at a point of the picture */
    at(x, y) {
      if (!g.visible) return 0;
      let b = 0, z = 1e9;

      for (let i = 0; i < 27; i++) {
        const s = SEALS[i];

        if (s.on && s.z < z && Math.hypot(s.x - x, s.y - y) < Math.max(s.r, 11) + 3) {
          b = i + 1;
          z = s.z;
        }
      }

      if (b) return b;
      const pt = { x0: x - 3, x1: x + 3, y0: y - 3, y1: y + 3 };

      for (const q of PARTS) if (q.j < 2 && goal[q.i * 4 + q.j] > .3 && q.d < z && cross(q.z, pt)) {
        b = q.i + 1;
        z = q.d;
      }

      return b;
    }
  };
})();

/* first and last degree, its signs, the lord of its dasha */
const nakFrom = n => (n - 1) * 40 / 3, nakSigns = n => [...new Set([0, 1, 2, 3].map(k => Math.floor((nakFrom(n) + k * 10 / 3 + .01) / 30) + 1))], nakLord = n => VIM_ORDER[(n - 1) % 9];

/* the navamsha sign of quarter k */
const padaSign = (n, k) => ((n - 1) * 4 + k - 1) % 12 + 1;
