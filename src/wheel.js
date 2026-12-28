/* ═══════════════════════════════════════════════════════════════
   Twelve living panels. Each is one sheet of glass with two shapes:
   a part of the zodiac ring around the Earth, or a house of the
   North-Indian chart. Its movement shows what the sign is made of
   (flames, layers of rock, streams of air, water: four pictures made
   with Higgsfield, set in motion here) and how it behaves (movable,
   fixed, dual); its colour shows who is there now. A gold frame with
   fine beads holds the glass. When another sign becomes the lagna, all
   twelve go on together, house by house, like a carousel.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
/* ring radius, half height (±8°), arc length, chart units → world */
const RR = 100, HH = 14, ARC = 30 * DEG * RR, SC = .42;

/* 0 fire 1 earth 2 air 3 water · 0 movable 1 fixed 2 dual */
const EL = s => (s - 1) % 4, MV = s => (s - 1) % 3;

const Wheel = (() => {
  const g = new THREE.Group(),
        P = [null],
        W = {
          K: { value: 1 },
          node: { value: 0 },
          cl: 0,
          sun: { value: V3() },
          sunK: { value: 1 },
          lit: { value: 1 },
          day: { value: 0 },
          win: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) },
          tr: { value: 0 }
        };

  let lag = 1, pos = 1, run = null, scale, gates = [];
  const PUT = `uniform float uK,uL0,uUp,uMx,uTr;uniform vec2 uCen;
    /* u: place on the ring part, cell: the same place in the house, d: how far behind; o: inwards from the edge (xy on the ring, zw in the house), h: above the glass */
    vec3 put(vec2 u,vec2 cell,float d,vec4 o,float h){float a=uL0+mix(.010,.990,u.x)*.5235988+o.x*.01,y=(u.y-.5)*28.+o.y;float R=100.+d*3.+uUp*3.+h;vec3 r=vec3(cos(a)*R,y,-sin(a)*R);
      vec3 c=vec3(uCen+(cell-uCen)*(.982-d*.03)*(1.-.14*uTr)+o.zw,-d*15.+uUp*5.+h);vec3 p=mix(r,c,uK);float b=sin(uK*3.14159265);p+=b*vec3(cos(a)*26.,14.+9.*sin(a*3.),-sin(a)*26.);return p;}`;

  /* where a graha stands behind the glass, the glass and its frame open: 0 in the opening, 1 outside */
  const opn = n => `uniform vec4 uW[${n}];float open(vec3 w){vec3 d=w-uCam;float l=length(d),k=1.;d/=l;for(int i=0;i<${n};i++){vec4 q=uW[i];if(q.w<.01)break;vec3 c=q.xyz-uCam;float t=dot(c,d);if(t>l)k*=smoothstep(.95,1.40,length(c-d*t)/q.w);}return k;}`, OPEN = opn(3);
  const V = PUT + `attribute vec3 aA,aB;attribute float aD;varying vec2 vU,vP;varying float vE,vD;varying vec3 vW,vN,vX;
    void main(){vU=uv;vD=aD;vec3 hs=mix(aA,aB,uMx);vec2 loc=hs.xy-uCen;vP=mix(vec2((uv.x-.5)*52.36,(uv.y-.5)*28.),loc,uK);
      float er=min(min(uv.x,1.-uv.x)*51.3,min(uv.y,1.-uv.y)*28.);vE=mix(er,hs.z,uK);vec3 p=put(uv,hs.xy,aD,vec4(0.),0.);
      float a=uL0+uv.x*.5235988;vN=normalize(mix(vec3(cos(a),0.,-sin(a)),vec3(0.,0.,1.),uK));vX=mix(vec3(-sin(a),0.,-cos(a)),vec3(1.,0.,0.),uK);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

  const F = GN + `varying vec2 vU,vP;varying float vE,vD;varying vec3 vW,vN,vX;uniform vec3 uCam,uTone,uTone2,uFc;uniform sampler2D tE,tH;uniform vec2 uCell;uniform float uEl,uMv,uAct,uMixed,uHot,uDim,uFl,uK,uL0,uNode,uSeed,uEl0,uClear,uDay,uSol;uniform vec4 uP[6],uFg;uniform vec3 uPc[6];` + OPEN + `
    /* the element: a still picture that is made to rise, rest, stream or ripple */
    float elem(vec2 p){float t=uT,s=uSeed*7.3;vec2 q=p;if(uMv<.5)q.x-=t*1.5;else if(uMv>1.5)q.x-=sin(t*.45)*6.;
      if(uEl<.5){float z=mix(.0215,.0118,uK);vec2 n=n4(vec3(q.x*.020,p.y*.018-t*.085,s)).rg-.5,m=n4(vec3(q.x*.047,p.y*.040-t*.17,s+.4)).rg-.5;vec2 u=vec2(q.x*z+s,p.y*z+.47)+vec2(n.x*.13+m.x*.055,n.y*.07);
        float a=fract(t*.13+s),b=fract(a+.5);return (texture2D(tE,u-vec2(0.,a*.34-.17)).r*(1.-abs(1.-2.*a))+texture2D(tE,vec2(u.x+.37,u.y)-vec2(0.,b*.34-.17)).r*(1.-abs(1.-2.*b)))*1.25;}
      if(uEl<1.5){float r=texture2D(tE,q*mix(.0190,.0128,uK)+vec2(s,s*.7)).r,l=n4(vec3(p*.0105,s+t*.030)).r;return r*.72+smoothstep(.40,.90,r)*(.25+2.1*smoothstep(.50,.78,l));}
      if(uEl<2.5){float n=n4(vec3(q.x*.010,p.y*.014,s+t*.020)).r-.5;float a=texture2D(tE,vec2(q.x*.0108-t*.024+s,p.y*mix(.021,.0142,uK)+n*.10+s*.3)).r,b=texture2D(tE,vec2(q.x*.0170-t*.043,p.y*.0205-n*.13+.4)).r;return max(a,b*.78)*1.15;}
      vec2 w=(n4(vec3(q*.012,t*.022+s)).rg-.5)*.13;float a=texture2D(tE,q*mix(.0190,.0138,uK)+vec2(t*.009,t*.012)+w+s).r,b=texture2D(tE,q.yx*mix(.0230,.0168,uK)-vec2(t*.011,-t*.008)-w).r;return min(a,b)*2.3+a*.16+b*.06;}
    void main(){vec3 N=normalize(vN),V=normalize(uCam-vW),X=normalize(vX);float nv=dot(N,V),fr=pow(1.-abs(nv),3.);
      vec2 par=-vec2(dot(V,X),V.y)/max(abs(nv),.35);                                     /* glass has depth: a second picture lies behind the first */
      float e=sat(elem(vP)),e2=texture2D(tE,(vP*.74+par*8.)*vec2(.0125,.0110)+vec2(uSeed*3.1+.2,.5),2.6).r;
      float mx=.5;if(uMixed>.01)mx=smoothstep(.40,.60,fb(vec3(vP*.012,uT*.02+uSeed)));vec3 tone=mix(uTone,mix(uTone,uTone2,mx),uMixed);
      vec3 base=vec3(.15,.27,.58),col=mix(base,tone,uAct);
      float ve=max(vE,0.),rim=exp(-ve*.30),ln=smoothstep(.62,.10,abs(ve-1.75)),core=mix(1.,.74,smoothstep(2.,15.,ve));
      vec3 o=col*(e*mix(.40,.60,uAct)*uEl0+e2*.16+.020)*core+mix(col,vec3(1.,.95,.85),.30)*pow(e,3.)*mix(.32,.62,uAct)*core;
      /* the shadow of the sculpture on the glass, and of every ball in front of it */
      if(uFg.w>.003){vec2 q=(vP-uFg.xy)/uFg.z,k=q-vec2(.085,-.11);float sh=smoothstep(.05,.30,textureLod(tH,(uCell+clamp(k,-.98,.98)*.5+.5)/vec2(4.,3.),3.6).r)*step(max(abs(k.x),abs(k.y)),.98);o*=1.-.78*sh*uFg.w;o+=uFc*exp(-dot(q,q)*2.1)*.035*uFg.w;}
      vec3 li=vec3(0.);for(int i=0;i<6;i++){vec4 p=uP[i];if(p.z<.001)break;vec2 q=vP-p.xy;float r=length(q)/p.w;if(uK>.01){float w=length(q-vec2(.22,-.30)*p.w*uK)/p.w;o*=1.-.62*uK*min(p.z*1.4,1.)*exp(-w*w*1.05);}
        li+=uPc[i]*p.z*(exp(-r*r*1.4)*mix(.40,.20,uK)*(.6+.9*e)+uK*.16*exp(-r*r*.22)*(.35+e)+.34*(1.-uK)*smoothstep(.10,0.,abs(r-1.04-.03*sin(uT*1.7+float(i)))));}
      o+=mix(vec3(.30,.44,.82)*.55,tone*1.05,uAct)*(rim*.26+ln*(.16+.5*uHot));o+=col*uHot*(.05+e*.35);o+=vec3(.20,.32,.62)*fr*.34;
      o+=li;
      float ringy=1.-uK;if(ringy>.01){float y=(vU.y-.5)*28.,w=fwidth(y),a=uL0+vU.x*.5235988;o+=vec3(1.,.72,.26)*.75*ringy*(1.-smoothstep(.5,1.6,abs(y)/w));
        float my=9.004*sin(a-uNode);o+=vec3(.74,.84,1.)*.75*ringy*(1.-smoothstep(.5,1.7,abs(y-my)/w))*step(.45,fract(vU.x*40.));}
      float wv=length(vP)/30.;o+=mix(tone,vec3(1.),.25)*uFl*(exp(-pow((wv-(1.-uFl)*1.5)*4.,2.))*1.5+.25);
      o+=col*uDay*(.10+.16*uAct)*(.65+.7*e);o*=uDim;float al=(mix(.46,.86,uK)+.12*fr)*mix(1.,mix(.55,1.32,uDay),uClear)*mix(mix(.55,1.,uDim),1.,uK);al=mix(al,.95,uSol*(1.-uK));if(uW[0].w>.01){float wi=open(vW);o*=mix(.03,1.,wi);al*=mix(.03,1.,wi);o+=mix(tone,vec3(1.),.35)*wi*(1.-wi)*.34;}gl_FragColor=vec4(o,al);}`;

  const FR = GN + `varying vec2 vU,vP;varying float vE,vD;varying vec3 vW,vN;uniform vec3 uTone,uCam;uniform float uAct,uHot,uDim,uClear;` + OPEN + `void main(){vec3 c=mix(vec3(.20,.32,.68),uTone,uAct);float k=pow(clamp(1.-vD,0.,1.),1.7);if(uW[0].w>.01)k*=open(vW);gl_FragColor=vec4(c*(k*.95+.05)*(.75+uHot*.8)*uDim*mix(1.,.6,uClear),.30*k);}`;

  /* the frame: a gold rod with beads, mitred at the corners */
  const VG = PUT + `uniform float uRad;attribute vec4 aRg,aA,aB;attribute vec3 aCA,aCB;attribute float aSr,aTh;varying vec3 vW,vN,vT;varying float vS,vI;
    void main(){float r=uRad*mix(.78,1.,uK),c=cos(aTh),s=sin(aTh);vec3 hs=mix(aCA,aCB,uMx);vec4 hn=mix(aA,aB,uMx);vec3 p=put(uv,hs.xy,0.,vec4(aRg.xy,hn.xy)*(r-r*c),r*1.15*s+uK*.35);float a=uL0+uv.x*.5235988;vec3 rx=vec3(-sin(a),0.,-cos(a)),n=normalize(mix(vec3(cos(a),0.,-sin(a)),vec3(0.,0.,1.),uK)),ax=normalize(mix(rx,vec3(1.,0.,0.),uK)),ay=vec3(0.,1.,0.);
      vec2 i=normalize(mix(aRg.zw,hn.zw,uK)+1e-5);vec3 I=ax*i.x+ay*i.y;vN=normalize(-I*c+n*s);vT=normalize(cross(I,n));vS=mix(aSr,hs.z,uK);vI=.5-.5*c;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

  const FG = GN + ENV + `varying vec3 vW,vN,vT;varying float vS,vI;uniform vec3 uCam,uTone,uSun;uniform float uAct,uHot,uDim,uClear,uSunK,uLit,uFa;` + OPEN + `
    void main(){float wi=1.;if(uW[0].w>.01){wi=open(vW);if(wi<.3)discard;wi=smoothstep(.3,.95,wi);}float w=fwidth(vS),k=smoothstep(.55,.22,w/1.3),ph=vS*4.8332;vec3 V=normalize(uCam-vW),N=normalize(normalize(vN)+normalize(vT)*cos(ph)*.62*k);float gap=mix(1.,.55+.45*smoothstep(-.9,.1,sin(ph)),k);
      vec3 R=mat3(viewMatrix)*reflect(-V,N),Nc=mat3(viewMatrix)*N,gold=vec3(1.,.60,.20);float d=max(dot(Nc,vec3(-.49,.62,.61)),0.);
      vec3 rf=env(R,.28);rf=mix(rf,vec3(dot(rf,vec3(.4,.5,.1))),.55);vec3 o=gold*(.12+.46*d+rf*.95)*gap+vec3(1.,.86,.60)*pow(max(rf.r-.9,0.),2.)*.35;vec3 L=uSun-vW;float l=length(L);o+=gold*vec3(1.5,1.05,.62)*max(dot(N,L/l),0.)*uSunK*1.1/(1.+l*l/1500.);
      o+=mix(vec3(.10,.16,.38),uTone*.75,uAct)*vI*vI*(.30+.9*uHot);o*=mix(.30,1.,uDim)*uLit*(1.+.6*uHot);gl_FragColor=vec4(o,1.)*uFa*wi;}`;

  /* the four corners of a house, as the ring part's corners (lower left, lower right, upper right, upper left) */
  function corners(h) {
    const v = KB_POLY[h].split(' ').map(q => {
      const a = q.split(',').map(Number);
      return [(a[0] - 200) * SC, (200 - a[1]) * SC];
    });

    if (v.length === 4) {
      const s = f => v.reduce((a, b) => f(b) < f(a) ? b : a);
      return [s(a => a[0]), s(a => a[1]), s(a => -a[0]), s(a => -a[1])];
    }

    let b = [0, 1], m = 0;
    [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => {
      const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1]);

      if (d > m) {
        m = d;
        b = [i, j];
      }
    });

    const A = v[b[0]], B = v[b[1]], C = v[3 - b[0] - b[1]], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], q = [A, M, B, C];
    const ar = q.reduce((a, p, i) => {
      const n = q[(i + 1) % 4];
      return a + p[0] * n[1] - n[0] * p[1];
    }, 0);

    return ar > 0 ? q : [A, C, B, M];
  }

  const bil = (c, u, v) => [0, 1].map(i => mix(mix(c[0][i], c[1][i], u), mix(c[3][i], c[2][i], u), v));

  /* the rod around a house: four sides, each with its own bent end */
  const RSIDE = [[0, 1], [-1, 0], [0, -1], [1, 0]], RC = [[0, 0], [1, 0], [1, 1], [0, 1]];

  function frame(c) {
    /* c = nothing: the rod on the ring; c = the corners of a house: what this house adds to it */
    const NA_ = 10,
          uv = [],
          rg = [],
          sr = [],
          th = [],
          ix = [],
          hn = [],
          hc = [],
          n = c && c.map((p, i) => {
            const q = c[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
            return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l, l];
          });

    const mit = (a, b) => {
      const k = 1 + a[0] * b[0] + a[1] * b[1];
      return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
    };

    let o = 0;

    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, N = i % 2 ? 14 : 26, A = RC[i], B = RC[j], L = i % 2 ? 28 : 51.3, r0 = mit(RSIDE[(i + 3) % 4], RSIDE[i]), r1 = mit(RSIDE[i], RSIDE[j]), m0 = n && mit(n[(i + 3) % 4], n[i]), m1 = n && mit(n[i], n[j]);

      for (let k = 0; k <= N; k++) {
        const t = k / N;

        for (let a = 0; a <= NA_; a++) {
          if (c) {
            hn.push(...(k === 0 ? m0 : k === N ? m1 : n[i].slice(0, 2)), n[i][0], n[i][1]);
            hc.push(mix(c[i][0], c[j][0], t), mix(c[i][1], c[j][1], t), t * n[i][2]);
            continue;
          }

          uv.push(mix(A[0], B[0], t), mix(A[1], B[1], t));
          rg.push(...(k === 0 ? r0 : k === N ? r1 : RSIDE[i]), ...RSIDE[i]);
          sr.push(t * L);
          th.push(a / NA_ * TAU);

          if (k < N && a < NA_) {
            const q = o + k * (NA_ + 1) + a, w = q + NA_ + 1;
            ix.push(q, w, w + 1, q, w + 1, q + 1);
          }
        }
      }

      o += (N + 1) * (NA_ + 1);
    }

    const F3 = (v, d) => new THREE.Float32BufferAttribute(v, d);

    return c ? { n: F3(hn, 4), c: F3(hc, 3) } : { uv: F3(uv, 2), aRg: F3(rg, 4), aSr: F3(sr, 1), aTh: F3(th, 1), ix };
  }

  /* the twelve houses: corners, middle, and what the points of a panel need to know */
  const HS = [null];

  function houses(sheet, rim) {
    /* on the way from one house to the next each corner goes to that corner which lies in the same direction, or the panel would fold up on the way */
    const mid = c => [0, 1].map(i => c.reduce((a, q) => a + q[i], 0) / 4),
          turned = (a, b) => {
            const m = mid(a), n = mid(b);
            let best = null;

            for (let k = 0; k < 4; k++) {
              const q = b.map((_, i) => b[(i + k) % 4]), d = a.reduce((s, p, i) => s + (p[0] - m[0] - q[i][0] + n[0]) ** 2 + (p[1] - m[1] - q[i][1] + n[1]) ** 2, 0);

              if (!best || d < best.d) best = { d, q };
            }

            return best.q;
          };

    for (let h = 1; h <= 12; h++) {
      const c = corners(h),
            e = turned(corners((h + 10) % 12 + 1), c),
            v = KB_POLY[h].split(' ').map(q => {
              const a = q.split(',').map(Number);
              return [(a[0] - 200) * SC, (200 - a[1]) * SC];
            }),
            cen = [0, 1].map(i => v.reduce((a, q) => a + q[i], 0) / v.length);

      const pts = (c, uv) => {
        const n = uv.length / 2, o = new Float32Array(n * 3);

        for (let i = 0; i < n; i++) {
          const q = bil(c, uv[i * 2], uv[i * 2 + 1]);
          o[i * 3] = q[0];
          o[i * 3 + 1] = q[1];
          o[i * 3 + 2] = Math.max(0, kbDepth(h, q[0] / SC + 200, 200 - q[1] / SC) * SC);
        }

        return new THREE.BufferAttribute(o, 3);
      };

      HS[h] = { c, cen, m: pts(c, sheet), r: pts(c, rim), f: frame(c) };
      HS[h].from = { c: e, cen, m: pts(e, sheet), r: pts(e, rim), f: frame(e) };
    }
  }

  function build(lagSign) {
    lag = pos = lagSign;
    const NX = 30, NY = 16;
    const uv = [], ix = [], d0 = [];

    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      uv.push(i / NX, j / NY);
      d0.push(0);

      if (i < NX && j < NY) {
        const a = j * (NX + 1) + i;
        ix.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1);
      }
    }

    const ru = [], ri = [], rd = [], edge = [];

    for (let i = 0; i < NX; i++) edge.push([i / NX, 0]);

    for (let j = 0; j < NY; j++) edge.push([1, j / NY]);

    for (let i = NX; i > 0; i--) edge.push([i / NX, 1]);

    for (let j = NY; j > 0; j--) edge.push([0, j / NY]);
    edge.forEach((q, i) => {
      ru.push(q[0], q[1], q[0], q[1]);
      rd.push(0, 1);
      const a = i * 2, b = (i + 1) % edge.length * 2;
      ri.push(a, b, b + 1, a, b + 1, a + 1);
    });

    houses(uv, ru);
    const rod = frame(),
          F2 = (v, d) => new THREE.Float32BufferAttribute(v, d),
          base = (u, x, d) => ({
            position: new THREE.BufferAttribute(new Float32Array(u.length / 2 * 3), 3),
            uv: F2(u, 2),
            aD: F2(d, 1),
            x
          }),
          G0 = base(uv, ix, d0),
          G1 = base(ru, ri, rd),
          G2 = {
            position: new THREE.BufferAttribute(new Float32Array(rod.uv.count * 3), 3),
            uv: rod.uv,
            aRg: rod.aRg,
            aSr: rod.aSr,
            aTh: rod.aTh,
            x: rod.ix
          };

    const geo = o => {
      const g = new THREE.BufferGeometry();

      for (const k in o) if (k === 'x') g.setIndex(o.x); else g.setAttribute(k, o[k]);

      return g;
    };

    for (let s = 1; s <= 12; s++) {
      const u = {
        uK: { value: 1 },
        uL0: { value: (s - 1) * 30 * DEG },
        uUp: { value: 0 },
        uMx: { value: 0 },
        uTr: W.tr,
        uCen: { value: new THREE.Vector2() },
        uTone: { value: rgb('#4f79c9') },
        uTone2: { value: rgb('#4f79c9') },
        uEl: { value: EL(s) },
        uMv: { value: MV(s) },
        uAct: { value: 0 },
        uMixed: { value: 0 },
        uHot: { value: 0 },
        uDim: { value: 1 },
        uFl: { value: 0 },
        uNode: W.node,
        uSeed: { value: s * .137 },
        uEl0: { value: 1 },
        uClear: { value: 0 },
        uP: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 1)) },
        uPc: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) },
        uPw: { value: Array.from({ length: 6 }, () => V3()) },
        uFg: { value: new THREE.Vector4(0, 0, 12, 0) },
        uFc: { value: rgb(Figures.COL[s]) },
        uCell: { value: new THREE.Vector2((s - 1) % 4, 2 - Math.floor((s - 1) / 4)) },
        tE: { value: Art.T.el[EL(s)] },
        tH: { value: Art.T.high },
        uRad: { value: .92 },
        uFa: { value: 1 },
        uSol: { value: 0 },
        uW: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
        uSun: W.sun,
        uSunK: W.sunK,
        uLit: W.lit,
        uDay: W.day,
        uCam: U.uCam
      };

      const gm = geo(G0),
            gr = geo(G1),
            gf = geo(G2),
            m = new THREE.Mesh(gm, glowMat({
              side: THREE.DoubleSide,
              vertexShader: V,
              fragmentShader: F,
              uniforms: u
            })),
            r = new THREE.Mesh(gr, glowMat({
              side: THREE.DoubleSide,
              vertexShader: V,
              fragmentShader: FR,
              uniforms: u
            }));

      const f = new THREE.Mesh(gf, shader({
        transparent: true,
        depthWrite: true,
        side: THREE.FrontSide,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: VG,
        fragmentShader: FG
      }));

      f.renderOrder = .5;
      m.frustumCulled = r.frustumCulled = f.frustumCulled = false;
      g.add(r, m, f);
      P[s] = {
        s,
        h: hFrom(lag, s),
        o: hFrom(lag, s),
        c: [[0, 0], [0, 0], [0, 0], [0, 0]],
        cen: [0, 0],
        a: 0,
        b: 0,
        mx: 0,
        dx: 0,
        dy: 0,
        gm,
        gr,
        gf,
        u,
        m,
        r,
        f,
        k: 1,
        up: 0,
        u0: 0,
        hot: 0,
        act: 0,
        dim: 1,
        tone: rgb('#4f79c9')
      };

      /* everything animated keeps its own copy; three clones nothing here */
      m.material.uniforms = r.material.uniforms = f.material.uniforms = {...U,...u };
    }

    stand();
    strips();
    g.add(Nak.build());
    return g;
  }

  /* pos is the sign that stands in the first house; while the wheel turns it lies between two signs, and every panel between two houses (a and b) */
  function stand() {
    for (let s = 1; s <= 12; s++) {
      const p = P[s], x = ((s - pos) % 12 + 12) % 12;
      let i = Math.floor(x + 1e-6), m = Math.max(0, x - i);

      if (m < 1e-6) m = 0;
      const a = i % 12 + 1, b = a % 12 + 1, A = HS[a];

      if (p.a !== a) p.to = p.k > .999 ? HS[b].from : HS[b];
      const B = p.to;

      if (p.a !== a) {
        p.a = a;
        p.b = b;
        p.gm.setAttribute('aA', A.m);
        p.gm.setAttribute('aB', B.m);
        p.gr.setAttribute('aA', A.r);
        p.gr.setAttribute('aB', B.r);
        p.gf.setAttribute('aA', A.f.n);
        p.gf.setAttribute('aB', B.f.n);
        p.gf.setAttribute('aCA', A.f.c);
        p.gf.setAttribute('aCB', B.f.c);
      }

      p.mx = p.u.uMx.value = m;

      for (let j = 0; j < 4; j++) {
        p.c[j][0] = mix(A.c[j][0], B.c[j][0], m);
        p.c[j][1] = mix(A.c[j][1], B.c[j][1], m);
      }

      const cx = mix(A.cen[0], B.cen[0], m), cy = mix(A.cen[1], B.cen[1], m);
      p.dx += cx - p.cen[0];
      p.dy += cy - p.cen[1];
      p.cen[0] = cx;
      p.cen[1] = cy;
      p.u.uCen.value.set(cx, cy);
    }
  }

  /* ── the degrees, a thin band below (the 27 nakshatras above are in nak.js) ── */
  function strips() {
    const v = 'varying float vL;varying vec2 vU;varying vec3 vN,vW;void main(){vU=uv;vL=uv.x*360.;float a=uv.x*6.2831853,R=length(position.xz);vec3 p=vec3(cos(a)*R,position.y,-sin(a)*R);vN=vec3(cos(a),0.,-sin(a));vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
    const cyl = (r, y0, y1) => {
      const N = 360, ge = new THREE.BufferGeometry(), p = [], u = [], ix = [];

      for (let i = 0; i <= N; i++) {
        const a = i / N * TAU;
        p.push(Math.cos(a) * r, y0, -Math.sin(a) * r, Math.cos(a) * r, y1, -Math.sin(a) * r);
        u.push(i / N, 0, i / N, 1);

        if (i < N) {
          const q = i * 2;
          ix.push(q, q + 2, q + 3, q, q + 3, q + 1);
        }
      }

      ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      ge.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      ge.setIndex(ix);
      return ge;
    };

    scale = new THREE.Mesh(cyl(RR, -HH - 4.4, -HH - 1), glowMat({
      side: THREE.DoubleSide,
      vertexShader: v,
      fragmentShader: `varying float vL;varying vec2 vU;uniform float uK;void main(){float w=fwidth(vL),y=1.-vU.y,o=0.;
      #define TK(st,len,br) {float d=abs(fract(vL/st+.5)-.5)*st;o=max(o,(1.-smoothstep(w*.6,w*1.6,d))*step(y,len)*br);}
      TK(1.,.34,.45*smoothstep(.5,.12,w));TK(5.,.56,.75);TK(10.,.78,1.);TK(30.,1.,1.6);o+=.5*(1.-smoothstep(0.,.05,y));gl_FragColor=vec4(vec3(.95,.74,.38)*o*.62*uK,.10*uK);}`,
      uniforms: { uK: { value: 1 } }
    }));

    scale.frustumCulled = false;
    g.add(scale);

    /* two upright lights on the ring: the birth lagna, and the point rising now */
    const gm = c => glowMat({
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float uK,uT;void main(){float x=abs(u.x-.5)*2.;float a=exp(-x*x*90.)*1.5+exp(-x*x*7.)*.22*(1.-u.y*.5);a*=smoothstep(0.,.06,u.y)*smoothstep(1.,.7,u.y);a*=.8+.2*sin(u.y*20.-uT*2.5);gl_FragColor=vec4(c*a*uK,0.);}',
      uniforms: { c: { value: rgb(c) }, uK: { value: 0 } }
    });

    gates = ['#ffc65c', '#7fe3ff'].map(c => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 46), gm(c));
      m.frustumCulled = false;
      g.add(m);
      return m;
    });
  }

  /* the same placing as in the shader, for labels, belts and planets */
  const tmp = V3();

  function at(s, u, v, o, d = 0, lift = 0) {
    const p = P[s], k = p.k, a = (s - 1) * 30 * DEG + mix(.01, .99, u) * 30 * DEG, R = RR + d * 3 + p.up * 3 + lift, q = bil(p.c, u, v);
    o = o || V3();
    o.set(Math.cos(a) * R, (v - .5) * 2 * HH, -Math.sin(a) * R);
    const n = .982 * (1 - .14 * W.tr.value);
    tmp.set(p.cen[0] + (q[0] - p.cen[0]) * n, p.cen[1] + (q[1] - p.cen[1]) * n, -d * 15 + p.up * 5 + lift);
    o.lerp(tmp, k);
    const b = Math.sin(k * Math.PI);
    o.x += b * Math.cos(a) * 26;
    o.y += b * (14 + 9 * Math.sin(a * 3));
    o.z -= b * Math.sin(a) * 26;
    return o;
  }

  return {
    g,
    P,
    W,
    opn,
    build,
    at,
    corners,
    gates: () => gates,
    get lag() {
      return lag;
    },

    house: h => P[(lag + h - 2) % 12 + 1],
    get turning() {
      return !!run;
    },

    /* another sign becomes the lagna; the wheel goes the short way round, and at once where nobody sees it */
    lagna(s, quick) {
      if (s === lag) return;
      lag = s;

      for (let i = 1; i <= 12; i++) P[i].h = hFrom(s, i);
      let d = ((s - pos) % 12 + 12) % 12;

      if (d > 6) d -= 12;

      if (quick || Math.abs(d) < 1e-6) {
        pos = s;
        run = null;
        W.tr.value = 0;
        stand();
      } else run = { a: 0, from: pos, by: d, t: .75 + .16 * Math.abs(d) };
    },

    /* how far a panel has gone (dx, dy) is what the grahas standing on it go with it: see slots() in main.js */
    step(dt) {
      if (!run) return;
      run.a = Math.min(1, run.a + dt / run.t);
      pos = run.from + run.by * ease(run.a);
      W.tr.value = Math.sin(Math.PI * run.a);

      if (run.a >= 1) {
        pos = lag;
        run = null;
        W.tr.value = 0;
      }

      stand();
    },

    set(K, ring, clear) {
      /* K: 0 ring … 1 chart; panels leave one after another, the first house first */
      for (let s = 1; s <= 12; s++) {
        const p = P[s];

        if (K <= 0 || K >= 1) p.o = p.h;
        const q = (p.o - 1) / 11 * .42;
        p.k = ease(clamp((K - q * (1)) / (1 - .42)));

        if (K >= 1) p.k = 1;

        if (K <= 0) p.k = 0;
        const u = p.u;
        u.uK.value = p.k;
        u.uUp.value = p.up;
        u.uHot.value = p.hot;
        u.uAct.value = p.act;
        u.uDim.value = p.dim;
        u.uTone.value.copy(p.tone);
        u.uClear.value = clear;
      }

      const r = (1 - smooth(0, .35, K)) * ring;
      scale.material.uniforms.uK.value = r;
      Nak.set(r * (1 - .9 * W.cl));
      scale.visible = r > .003;
    },

    gate(i, lon, k) {
      const m = gates[i], a = lon * DEG;
      m.position.set(Math.cos(a) * (RR + .6), 4, -Math.sin(a) * (RR + .6));
      m.rotation.y = a + Math.PI / 2;
      m.material.uniforms.uK.value = k;
      m.visible = k > .003;
    }
  };
})();

const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
