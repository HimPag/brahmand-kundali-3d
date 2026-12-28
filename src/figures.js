/* ═══════════════════════════════════════════════════════════════
   The twelve signs as sculptures, formed as Brihat Jataka 1.5
   describes them: two fishes with heads in opposite directions, a
   man with a pot, a couple with mace and lute, an archer whose hind
   part is a horse, a makara with a deer's face, a man with scales,
   a maiden in a boat with grain and fire; the others look like their
   names. Colours: Brihat Jataka 1.20. The pictures were made with
   Higgsfield after these words; here each becomes a body with real
   thickness on both sides, with limbs that move and light that falls
   on it from the Sun and the grahas near by.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
/* outlines of the twelve, from tools/pack_rashi.py */
const RASHI_HULL = /*HULL*/null;

const Figures = (() => {
  const g = new THREE.Group(), A = [null], DEEP = .36;

  /* limbs that move: [pivot x y, middle of the limb x y, its reach x y, angle, speed, beginning]; units: the sculpture's half size */
  const JT = [null, /* मेष */ [
    [.20, .10, .36, .52, .62, .56, .050, 1.2, 0],
    [-.52, -.12, -.60, -.62, .17, .52, .085, 2.0, 0],
    [-.36, -.18, -.28, -.62, .17, .48, -.085, 2.0, 0],
    [.12, -.22, .16, -.66, .13, .50, -.085, 2.0, 0],
    [.32, -.22, .36, -.66, .11, .48, .085, 2.0, 0],
    [-.62, .06, -.70, -.05, .11, .22, .20, 3.1, 1]
  ], /* वृषभ */ [
    [.38, .12, .56, .42, .50, .56, .038, .8, 0],
    [-.70, .22, -.80, -.20, .14, .52, .085, 1.3, 2],
    [.52, -.06, .52, -.19, .10, .13, .24, 2.1, 1],
    [.70, .36, .80, .34, .15, .13, .20, 1.7, .5],
    [.30, .30, .32, .32, .13, .11, -.16, 1.7, .5]
  ], /* मिथुन */ [
    [-.18, .40, -.18, .64, .24, .30, .050, .9, 0],
    [.20, .34, .20, .56, .20, .27, -.062, 1.1, 1],
    [-.52, .10, -.58, .36, .18, .50, .045, .9, 2],
    [-.42, -.05, -.50, -.36, .16, .26, .10, 1.2, 0],
    [.44, -.05, .52, -.36, .14, .26, -.10, 1.2, 1.4],
    [.34, .02, .54, .28, .28, .34, .030, 1.6, 0]
  ], /* कर्क */ [
    [-.52, .12, -.38, .50, .42, .42, .105, 1.3, 0],
    [.52, .12, .38, .50, .42, .42, -.105, 1.3, .6],
    [-.45, .0, -.72, .06, .26, .32, .11, 2.6, 0],
    [.45, .0, .72, .06, .26, .32, -.11, 2.6, 1.6],
    [-.36, -.22, -.72, -.42, .26, .36, -.10, 2.6, 0],
    [.36, -.22, .72, -.42, .26, .36, .10, 2.6, 1.6]
  ], /* सिंह */ [
    [.28, .04, .58, .36, .46, .52, .036, .8, 0],
    [-.60, .02, -.78, -.26, .26, .36, .12, 1.2, 1],
    [-.74, -.30, -.84, -.26, .14, .16, .24, 1.2, .2]
  ], /* कन्या */ [
    [-.10, .32, -.12, .54, .28, .30, .050, 1.0, 0],
    [-.26, -.02, -.46, .12, .32, .26, .070, 1.5, 1],
    [.12, -.02, .38, .16, .24, .24, .040, .9, 2]
  ], /* तुला */ [
    [-.52, .24, -.52, -.18, .31, .54, .105, 1.5, 0],
    [.52, .24, .52, -.18, .31, .54, .105, 1.5, 1.2],
    [0, .42, 0, .64, .22, .32, .040, .8, 0],
    [-.12, -.48, -.14, -.80, .15, .26, .11, 2.0, 0],
    [.12, -.48, .14, -.80, .15, .26, -.11, 2.0, 0]
  ], /* वृश्चिक */ [
    [.42, .26, .28, .62, .44, .44, .085, .9, 0],
    [.16, .76, .05, .58, .18, .26, .20, 1.4, .6],
    [-.36, -.10, -.68, -.32, .30, .36, .12, 1.1, 1],
    [.22, -.42, -.02, -.66, .42, .26, -.10, 1.1, 2],
    [.36, -.10, .62, -.22, .26, .40, .075, 2.3, 0],
    [-.10, .08, -.20, .18, .26, .22, .09, 2.5, 1]
  ], /* धनु */ [
    [-.54, -.04, -.68, -.30, .18, .36, .13, 1.5, 0],
    [.26, -.26, .44, -.42, .22, .26, .15, 1.6, 1],
    [.10, .22, .56, .40, .52, .58, .028, .8, 0],
    [.10, .42, .10, .62, .22, .28, .050, .9, 2],
    [-.50, -.24, -.60, -.62, .16, .44, .055, 1.6, 0]
  ], /* मकर */ [
    [-.62, -.05, -.55, .24, .42, .44, .085, 1.2, 0],
    [-.30, .32, -.36, .42, .19, .18, .17, 1.7, 1],
    [.42, .02, .45, .46, .52, .54, .040, 1.1, 0],
    [.12, -.56, .42, -.78, .26, .22, .12, 2.0, 0],
    [.46, -.48, .72, -.64, .24, .22, -.12, 2.0, .8]
  ], /* कुम्भ */ [
    [-.30, .10, -.36, -.16, .18, .38, .090, 1.3, 0],
    [.32, .10, .41, -.22, .18, .36, -.090, 1.1, 1],
    [.12, .44, .14, .64, .20, .28, -.045, .8, 0],
    [-.10, .28, -.24, .62, .32, .32, .022, .7, 2]
  ], /* मीन */ [
    [.24, .32, .58, .26, .34, .40, .21, 2.2, 0],
    [-.24, -.34, -.60, -.28, .34, .40, .21, 2.2, 1.5],
    [.0, .30, .0, .30, 1.3, .62, .045, .8, 0],
    [.0, -.34, .0, -.34, 1.3, .62, -.045, .8, .7],
    [-.10, .05, -.12, .0, .16, .12, .18, 2.9, 0],
    [.18, -.55, .24, -.66, .20, .16, .18, 2.9, 1]
  ]];

  const COL = [
    null,
    '#ff5a48',
    '#f4f6ff',
    '#62e36c',
    '#ff9fb4',
    '#e2d6c4',
    '#ffb9d8',
    '#8f96cc',
    '#ffc94d',
    '#f0a358',
    '#7fd8c9',
    '#e0a070',
    '#bfeaff'
  ];

  const CELL = `uniform sampler2D tH;uniform vec2 uCell,uGr;uniform vec4 J[6];uniform vec3 Jb[6];uniform float uT,uMv,uEl,uSd,uDeep;
    float hgt(float g){return clamp((g*255.-64.)/191.,0.,1.);}
    /* where a point of the sculpture is now; an = by how much its limb is turned */
    vec2 live(vec2 p,out float an){vec2 q=p;float t=uT;an=0.;for(int i=0;i<6;i++){vec4 a=J[i];vec3 b=Jb[i];if(b.x<.001)continue;float w=smoothstep(1.,.28,length((p-a.zw)*b.xy)),f=b.z*w,c=1.-f*f*.5,s=f;vec2 d=q-a.xy;q=a.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y);an+=f;}
      if(uMv<.5){q.x+=.030*sin(t*1.0+uSd);q.y+=abs(sin(t*2.0))*.012;}else if(uMv>1.5){float w=sin(t*.9+uSd);q.x+=w*.040*(p.y+1.);q.y+=.010*sin(t*1.8+p.x*2.);}else q*=1.+.012*sin(t*1.1+uSd);
      if(uEl>2.5&&uEl<3.5){q.x+=.010*sin(p.y*7.+t*1.6);q.y+=.010*sin(p.x*6.+t*1.3);}return q;}`;

  const VS = CELL + `varying vec2 vU,vQ;varying vec3 vW,vX,vY,vZ;
    void main(){vec2 p=position.xy;vQ=p;vU=(uCell+p*.5+.5)/uGr;float an,h=hgt(textureLod(tH,vU,1.).r);vec2 q=live(p,an);vec4 w=modelMatrix*vec4(q,position.z*h*uDeep,1.);
      float c=cos(an),s=sin(an);mat3 m=mat3(modelMatrix);vX=m*vec3(c,s,0.);vY=m*vec3(-s,c,0.);vZ=m*vec3(0.,0.,position.z);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

  const FS = GN + ENV + `varying vec2 vU,vQ;varying vec3 vW,vX,vY,vZ;uniform sampler2D tC,tL,tH;uniform vec3 uCam,uSun,uCol,uTone;uniform vec4 uP[6],uFire;uniform vec3 uPc[6],uPw[6];uniform float uB,uVis,uDis,uDim,uHot,uAct,uSd,uLit,uSunK;
    void main(){float g=texture2D(tH,vU,uB).r*255.,al=smoothstep(8.,56.,g);if(al<.02)discard;float ed=0.;
      if(uDis>.001){float n=n4(vec3(vQ*.42,uSd)).r*.70+n4(vec3(vQ*1.6,uSd+.3)).g*.30,q=uDis*1.1;if(n<q-.02)discard;ed=smoothstep(q+.09,q,n);}
      vec3 c=texture2D(tC,vU,uB).rgb;vec2 nn=vec2(texture2D(tL,vec2(vU.x,.5+vU.y*.5),uB).r,texture2D(tL,vec2(vU.x,vU.y*.5),uB).r)*2.-1.;
      vec3 N=normalize(normalize(vX)*nn.x+normalize(vY)*nn.y+normalize(vZ)*sqrt(max(1.-dot(nn,nn),.05))),V=normalize(uCam-vW),Nc=mat3(viewMatrix)*N;
      float key=max(dot(Nc,vec3(-.49,.62,.61)),0.),rim=max(dot(Nc,vec3(.80,.10,.59)),0.),met=sat((c.r-c.b)*2.4),nv=max(dot(N,V),0.),fz=pow(1.-nv,4.);vec3 e=env(mat3(viewMatrix)*reflect(-V,N),.40);
      vec3 o=c*(.30+1.02*key+vec3(.10,.17,.36)*rim)+e*mix(vec3(.05)+fz*.45,c*1.25+fz*.35,met)*.80;
      /* the Sun, and the grahas that stand near */
      vec3 L=uSun-vW;float d=length(L);o+=c*vec3(1.5,1.05,.62)*max(dot(N,L/d),0.)*uSunK/(1.+d*d/1500.);
      for(int i=0;i<6;i++){float k=uP[i].z;if(k<.001)continue;L=uPw[i]-vW;d=length(L);float a=k/(1.+d*d/110.);o+=uPc[i]*a*(c*2.1*max(dot(N,L/d),0.)+.35*pow(max(dot(N,normalize(L/d+V)),0.),24.));}
      /* now and then a gleam runs over the metal */
      float sw=exp(-pow((vQ.x*.8+vQ.y*.5-(fract(uT*.055+uSd*.37)*8.-4.))*3.4,2.));o+=(c*1.3+.10)*sw*(.18+.55*met);
      if(uFire.z>0.){float q=length((vQ-uFire.xy)/uFire.zw),f=smoothstep(1.,.35,q)*smoothstep(.25,.75,c.r);o+=vec3(1.,.55,.16)*c*f*(7.+4.*(n4(vec3(vQ*2.,uT*.9)).r-.5));}
      o+=mix(uCol,uTone,uAct)*fz*(.35+.9*uHot);o*=uDim*uLit;o+=uCol*ed*2.4;al*=uVis;gl_FragColor=vec4(o*al,al);}`;

  /* small lights that leave the surface: embers rise, dust falls, air carries them off, bubbles go up; when the body forms or goes, all of it is such lights */
  const PS = CELL + `uniform float uPx,uVis,uBur,uB;attribute vec4 z;varying vec4 vC;uniform vec3 uCol;
    void main(){vec2 u=z.xy,p=u*2.-1.;float g=textureLod(tH,(uCell+u)/uGr,2.).r,on=step(.30,g),sp=fract(z.z*17.),al=step(sp,.20);float an;vec2 l=live(p,an);float sd=step(.5,fract(z.z*7.))*2.-1.,t=uT;vec3 q=vec3(l,sd*hgt(g)*uDeep);
      float f=fract(z.w*9.+t*(.10+.13*z.z)),a=(1.-f)*smoothstep(0.,.10,f),sz=1.;vec3 c=uCol;
      if(uEl<.5){q+=vec3(sin(t*2.2+z.w*60.)*.07*f,f*.62,sd*f*.12);c=mix(vec3(1.9,.85,.22),vec3(1.5,.22,.06),f);sz=1.-.4*f;}
      else if(uEl<1.5){q+=vec3((fract(z.w*31.)-.5)*.16*f,-f*f*.42,sd*f*.16);c=mix(vec3(1.2,.92,.55),c,.4);a*=.75;}
      else if(uEl<2.5){q+=vec3(f*.72,sin(t*1.4+z.w*40.)*.06*f+f*.05,sd*f*.16);c=mix(vec3(.80,.95,1.15),c,.35);a*=.8;}
      else if(uEl>3.5){q+=vec3(sin(t*.9+z.w*50.)*.06*f,f*.62,sd*(.04+f*.20));c=uCol*1.25+.12;a=sin(f*3.1416)*.62;sz=.45+.5*fract(z.w*23.);}
      else{q+=vec3(sin(t*1.7+z.w*50.)*.05,f*.52,sd*f*.14);c=vec3(.45,.95,1.25);a=sin(f*3.1416)*.9;sz=.7+.8*fract(z.w*23.);}
      a*=al*.95*(1.-.92*smoothstep(.8,2.6,uB));                                    /* what is out of focus keeps its lights to itself */
      if(uBur>.001){vec3 r=vec3(sin(z.z*91.+z.w*13.),cos(z.w*77.+z.x*9.),sin(z.x*63.+z.z*21.));q+=r*uBur*(.10+.62*z.w)+vec3(-q.y,q.x,0.)*uBur*.55;a=max(a,uBur*1.25*(.45+.55*sin(t*9.+z.z*80.)));c=mix(c,uCol*1.5+.25,.6);}
      vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=on>.5?projectionMatrix*m:vec4(3.,3.,3.,1.);float sc=length(modelMatrix[0].xyz);gl_PointSize=clamp(uPx*projectionMatrix[1][1]*.5*sc*.030*sz/max(-m.z,1.),1.2,15.)*2.;vC=vec4(c,a*uVis);}`;

  /* the largest size at which the outline stays inside its house and clear of the sign's name; centre and size in the units of the world */
  function fitIn(h, s) {
    const V = KB_POLY[h].split(' ').map(q => q.split(',').map(Number)), cx = V.reduce((a, q) => a + q[0], 0) / V.length, cy = V.reduce((a, q) => a + q[1], 0) / V.length, H = RASHI_HULL[s - 1], K = [], m = 5.5;

    /* reach of the figure towards (x, y), y down */
    const sup = (x, y) => {
      const a = (Math.atan2(-y, x) / TAU * 48 + 48) % 48, i = Math.floor(a), f = a - i;
      return mix(H[i % 48], H[(i + 1) % 48], f);
    };

    V.forEach((p, i) => {
      const q = V[(i + 1) % V.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      let nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;

      if ((cx - p[0]) * nx + (cy - p[1]) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }

      K.push([nx, ny, nx * p[0] + ny * p[1] + m]);
    });

    const b = snBox(h), row = k => [k[0], k[1], -sup(-k[0], -k[1]), k[2]], E = K.map(row);

    /* n·c − size·reach ≥ edge, for every edge; and one more line, in any direction, that parts it from the name */
    let B = null;

    for (let w = 0; w < 32; w++) {
      const nx = Math.cos(w / 32 * TAU),
            ny = Math.sin(w / 32 * TAU),
            R = E.concat([
              row([nx, ny, Math.max(...[[b.x1, b.y1], [b.x2, b.y1], [b.x1, b.y2], [b.x2, b.y2]].map(q => nx * q[0] + ny * q[1])) + 1])
            ]);

      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) for (let k = j + 1; k < R.length; k++) {
        const A3 = [R[i], R[j], R[k]], D = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), d = D(...A3);

        if (Math.abs(d) < 1e-6) continue;
        const sw = n => A3.map(r => r.map((v, x) => x === n ? r[3] : v)), x = D(...sw(0)) / d, y = D(...sw(1)) / d, z = D(...sw(2)) / d;

        if (z > 0 && R.every(r => r[0] * x + r[1] * y + r[2] * z >= r[3] - 1e-3) && (!B || z > B[2])) B = [x, y, z];
      }
    }

    if (!B) B = [cx, cy, 30];
    const z = Math.min(B[2], 56);

    return { x: (B[0] - 200) * SC, y: (200 - B[1]) * SC, s: z * SC };
  }

  const FT = {}, fitOf = (h, s) => FT[h + '.' + s] || (FT[h + '.' + s] = fitIn(h, s)), NOWF = { x: 0, y: 0, s: 1 };

  /* while the wheel turns the panel lies between two houses, and so does its sculpture */
  function fitNow(p) {
    const a = fitOf(p.a, p.s), b = p.mx ? fitOf(p.b, p.s) : a, n = 1 - .14 * Wheel.W.tr.value;
    NOWF.x = p.cen[0] + (mix(a.x, b.x, p.mx) - p.cen[0]) * n;
    NOWF.y = p.cen[1] + (mix(a.y, b.y, p.mx) - p.cen[1]) * n;
    NOWF.s = mix(a.s, b.s, p.mx) * n;
    return NOWF;
  }

  function shapes(N, n) {
    const P = [], I = [[], []];

    for (const z of [1, -1]) {
      const o = P.length / 3;

      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        P.push(i / N * 2 - 1, j / N * 2 - 1, z);

        if (i < N && j < N) {
          const a = o + j * (N + 1) + i, b = a + N + 1;

          if (z > 0) I[0].push(a, a + 1, b + 1, a, b + 1, b); else I[1].push(a, b + 1, a + 1, a, b, b + 1);
        }
      }
    }

    /* the front sheet and the back sheet: only the one that faces us is drawn */
    const at = new THREE.Float32BufferAttribute(P, 3),
          ge = I.map(x => {
            const q = new THREE.BufferGeometry();
            q.setAttribute('position', at);
            q.setIndex(x);
            return q;
          });

    const R = rng(5), Z = new Float32Array(n * 4);

    for (let i = 0; i < Z.length; i++) Z[i] = R();
    const gp = new THREE.BufferGeometry();
    gp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    gp.setAttribute('z', new THREE.BufferAttribute(Z, 4));

    return { ge, gp };
  }

  /* one body and its small lights, from any sheet of pictures */
  function make(u, sh) {
    const m = new THREE.Mesh(sh.ge[0], shader({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: VS,
      fragmentShader: FS,
      uniforms: {...U,...u }
    }));

    const q = new THREE.Points(sh.gp, glowMat({
      vertexShader: PS,
      fragmentShader: 'varying vec4 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC.rgb*vC.a*exp(-r*4.2)*1.2,0.);}',
      uniforms: u
    }));

    for (const o of [m, q]) {
      o.frustumCulled = false;
      o.matrixAutoUpdate = false;
    }

    m.renderOrder = 1;
    q.renderOrder = 3;

    return {
      m,
      q,
      u,
      turn(front) {
        m.geometry = sh.ge[front ? 0 : 1];
      }
    };
  }

  function build() {
    const ph = isPhone(innerWidth, innerHeight), sh = shapes(ph ? 38 : 48, ph ? 700 : 1300);

    for (let s = 1; s <= 12; s++) {
      const p = Wheel.P[s], j = [], jb = [];

      for (let i = 0; i < 6; i++) {
        const q = JT[s][i];
        j.push(q ? new THREE.Vector4(q[0], q[1], q[2], q[3]) : new THREE.Vector4());
        jb.push(q ? V3(1 / q[4], 1 / q[5], 0) : V3());
      }

      const u = {
        tC: { value: Art.T.rashi },
        tL: { value: Art.T.lean },
        tH: { value: Art.T.high },
        uCell: { value: new THREE.Vector2((s - 1) % 4, 2 - Math.floor((s - 1) / 4)) },
        uGr: { value: new THREE.Vector2(4, 3) },
        J: { value: j },
        Jb: { value: jb },
        uMv: { value: MV(s) },
        uEl: { value: EL(s) },
        uSd: { value: s * 1.7 },
        uDeep: { value: DEEP },
        uCam: U.uCam,
        uSun: Wheel.W.sun,
        uSunK: Wheel.W.sunK,
        uCol: { value: rgb(COL[s]) },
        uTone: p.u.uTone,
        uAct: p.u.uAct,
        uHot: p.u.uHot,
        uP: p.u.uP,
        uPc: p.u.uPc,
        uPw: p.u.uPw,
        uFire: { value: s === 6 ? new THREE.Vector4(.435, .255, .085, .13) : new THREE.Vector4() },
        uB: { value: 0 },
        uVis: { value: 1 },
        uDis: { value: 0 },
        uDim: { value: 1 },
        uLit: Wheel.W.lit,
        uBur: { value: 0 }
      };

      const { m, q, turn } = make(u, sh);
      g.add(m, q);
      A[s] = { m, q, u, turn, w: V3(), n: V3(0, 0, 1), r: 12 };
    }

    return g;
  }

  const a = V3(), X = V3(), Y = V3(), Z = V3(), M = new THREE.Matrix4(), RS = 12.9;

  /* stand the sculpture on its panel, whatever shape the panel has now. v = how much of it is there (0…1), cr = 1 when grahas stand in front: then it steps back, darker and out of focus; co = 1 when it would cover a graha: then it turns to glass; bl = 1 when the eye rests on something nearer: then it is out of focus */
  function set(s, v, cr, co, bl) {
    const p = Wheel.P[s], q = A[s], k = p.k, mid = (s - .5) * 30 * DEG, r = RR + .8 + p.up * 3, b = Math.sin(k * Math.PI), c = Math.cos(mid), d = Math.sin(mid), f = fitNow(p), u = q.u;
    a.set(
      mix(c * r, f.x, k) + b * c * 26,
      mix(0, f.y, k) + b * (14 + 9 * Math.sin(mid * 3)),
      mix(-d * r, .7 + p.up * 5, k) - b * d * 26
    );

    Z.set(c, 0, -d).lerp(Y.set(0, 0, 1), k).normalize();

    /* in the ring it turns half the way to the one who looks */
    if (k < .98) {
      Y.copy(U.uCam.value).sub(a).setY(0).normalize();
      const f = Y.dot(Z);
      Z.addScaledVector(Y, Math.sign(f) * smooth(.05, .45, Math.abs(f)) * .85 * (1 - k)).normalize();
    }

    Y.set(0, 1, 0).lerp(X.copy(Y), 0);
    X.crossVectors(Y, Z).normalize();
    Y.crossVectors(Z, X).normalize();
    const sc = mix(RS, f.s, k);
    q.w.copy(a);
    q.n.copy(Z);
    q.r = sc;
    q.turn((U.uCam.value.x - a.x) * Z.x + (U.uCam.value.y - a.y) * Z.y + (U.uCam.value.z - a.z) * Z.z > 0);
    M.makeBasis(X.multiplyScalar(sc), Y.multiplyScalar(sc), Z.multiplyScalar(sc)).setPosition(a);

    for (const o of [q.m, q.q]) {
      o.matrix.copy(M);
      o.matrixWorldNeedsUpdate = true;
      o.visible = v > .004;
    }

    const di = Math.max(1 - smooth(0, .55, v), calm() ? 0 : b * .40);
    u.uDis.value = di;
    u.uBur.value = calm() ? 0 : Math.max(b * .8, di > .02 && di < .98 ? .55 * Math.sin(di * Math.PI) : 0);
    u.uVis.value = mix(1, .78, cr) * mix(1, .16, co);
    q.m.material.depthWrite = co < .03;
    u.uDeep.value = DEEP * mix(1, .62, cr) * mix(.66, 1, k);
    u.uB.value = Math.max(cr * .7, bl * 2.9);
    u.uDim.value = (calm() ? smooth(0, .5, v) : 1) * mix(.22, 1, smooth(.12, 1, v)) * mix(1, .56, cr) * mix(1, mix(.70, .58, k), bl);

    /* how far each limb is turned now */
    if (v > .004) JT[s].forEach((j, i) => {
      u.Jb.value[i].z = j[6] * Math.sin(U.uT.value * j[7] + j[8]);
    });

    const w = p.u.uFg.value;
    w.set(mix(0, f.x - p.cen[0], k), mix(0, f.y - p.cen[1], k), sc, (1 - di) * v * (1 - b));
  }

  return { g, A, build, shapes, make, set, COL, fitIn };
})();

/* ═══════════════════════════════════════════════════════════════
   The deva of a graha, as Matsya Purana 94.1-8 tells the makers of
   pictures to form him. In the close look he sits beside his graha:
   the same kind of body, lit by the graha itself.
   ═══════════════════════════════════════════════════════════════ */
const Devata = (() => {
  const g = new THREE.Group(),
        ON = { Sun: 0, Moon: 1, Mars: 2, Mercury: 3, Jupiter: 4, Venus: 5, Saturn: 6, Rahu: 7, Ketu: 8 },
        M = new THREE.Matrix4(),
        X = V3(),
        Y = V3(),
        Z = V3();

  let D, A, k = 0, cur = null;

  function build() {
    const u = {
      tC: { value: Art.T.dev },
      tL: { value: Art.T.devN },
      tH: { value: Art.T.devH },
      uCell: { value: new THREE.Vector2() },
      uGr: { value: new THREE.Vector2(3, 3) },
      J: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      Jb: { value: Array.from({ length: 6 }, () => V3()) },
      uMv: { value: 1 },
      uEl: { value: 4 },
      uSd: { value: 3.1 },
      uDeep: { value: .36 },
      uCam: U.uCam,
      uSun: Wheel.W.sun,
      uSunK: { value: .5 },
      uCol: { value: rgb('#fff') },
      uTone: { value: rgb('#fff') },
      uAct: { value: 1 },
      uHot: { value: .5 },
      uP: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      uPc: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) },
      uPw: { value: Array.from({ length: 6 }, () => V3()) },
      uFire: { value: new THREE.Vector4() },
      uB: { value: -.4 },
      uVis: { value: 1 },
      uDis: { value: 0 },
      uDim: { value: 1.12 },
      uLit: { value: 1 },
      uBur: { value: 0 }
    };

    const ph = isPhone(innerWidth, innerHeight);
    D = Figures.make(u, Figures.shapes(ph ? 64 : 112, ph ? 700 : 1500));
    D.m.renderOrder = 5;
    D.q.renderOrder = 6;
    A = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat({
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*1.75,-.30,1.);}',
      fragmentShader: GN + 'varying vec2 v;uniform vec3 uCol;uniform float uVis;void main(){float r=length(v),a=atan(v.y,v.x);if(r>1.)discard;float ray=n4(vec3(cos(a)*.42,sin(a)*.42,uT*.013)).r*.6+n4(vec3(cos(a)*1.5,sin(a)*1.5,uT*.021+.4)).g*.4,f=smoothstep(1.,.10,r);float k=f*f*(.10+.55*smoothstep(.36,.80,ray))+exp(-pow((r-.56)*30.,2.))*.05;gl_FragColor=vec4(uCol*k*uVis*.62,.42*f*uVis);}',
      uniforms: { uCol: u.uCol, uVis: { value: 0 } }
    }));

    A.matrixAutoUpdate = false;
    A.frustumCulled = false;
    A.renderOrder = 4.9;
    g.add(A, D.m, D.q);
    return g;
  }

  return {
    g,
    build,
    get k() {
      return k;
    },

    /* on = how much (0…1) · at = his place · z = where he looks, up = his upright · r = half his height · P = the graha beside him */
    set(p, on, at, z, up, r, P, dt) {
      if (p && p !== cur && k < .02) cur = p;
      const want = p === cur ? on : 0;
      k = calm() ? want : damp(k, want, want > k ? 3.4 : 7, dt);

      if (k < .004 && want === 0) {
        k = 0;
        g.visible = false;
        return;
      }

      g.visible = k > .004;

      if (!cur || !at) return;
      const n = ON[cur], u = D.u;
      u.uCell.value.set(n % 3, 2 - Math.floor(n / 3));
      u.uCol.value.set(GC[cur]);
      u.uTone.value.copy(u.uCol.value);
      Z.copy(z).normalize();
      X.crossVectors(up, Z).normalize();
      Y.crossVectors(Z, X);
      M.makeBasis(X.multiplyScalar(r), Y.multiplyScalar(r), Z.multiplyScalar(r)).setPosition(at);

      for (const o of [D.m, D.q, A]) {
        o.matrix.copy(M);
        o.matrixWorldNeedsUpdate = true;
      }

      Z.copy(z);
      D.turn((U.uCam.value.x - at.x) * Z.x + (U.uCam.value.y - at.y) * Z.y + (U.uCam.value.z - at.z) * Z.z > 0);
      const di = calm() ? 0 : 1 - smooth(0, .9, k);
      u.uDis.value = di;
      u.uBur.value = calm() ? 0 : .6 * Math.sin(di * Math.PI);
      u.uVis.value = smooth(0, .2, k);
      A.material.uniforms.uVis.value = k * k;

      if (P) {
        u.uPw.value[0].copy(P.w);
        const d = at.distanceTo(P.w);
        u.uP.value[0].z = .42 * (1 + d * d / 110);
        u.uPc.value[0].copy(u.uCol.value);
      }
    }
  };
})();
