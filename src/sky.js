/* ═══════════════════════════════════════════════════════════════
   The sky itself: 4,103 real stars, the Milky Way in its true place,
   the twelve star figures, the Earth with its true turn and light,
   and — when one stands on the Earth — horizon, ground and daylight.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const dirOf = (lon, lat, o) => {
  const l = lon * DEG, b = (lat || 0) * DEG, c = Math.cos(b);
  return (o || V3()).set(c * Math.cos(l), Math.sin(b), -c * Math.sin(l));
};

const Sky = (() => {
  const g = new THREE.Group(), far = 700, soft = new THREE.Scene();
  let mStar, mCons, mMilky, mDome, dome, mNeb, neb, BG = null, mBack;

  function stars() {
    const b = atob(STARS.d), n = STARS.n, u = new Uint8Array(b.length);

    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const v = new DataView(u.buffer), P = new Float32Array(n * 3), A = new Float32Array(n * 4), d = V3();

    for (let i = 0; i < n; i++) {
      const o = i * 6, lon = v.getUint16(o, true) / 65535 * 360, lat = v.getInt16(o + 2, true) / 32767 * 90, mag = v.getUint8(o + 4) / 30 - 2, K = v.getUint8(o + 5) * 120;
      dirOf(lon, lat, d);
      P[i * 3] = d.x * far;
      P[i * 3 + 1] = d.y * far;
      P[i * 3 + 2] = d.z * far;
      const t = clamp((K - 3000) / 9000);
      const c = t < .33 ? [1, mix(.62, .86, t * 3), mix(.36, .68, t * 3)] : t < .55 ? [1, mix(.86, .97, (t - .33) * 4.5), mix(.68, .95, (t - .33) * 4.5)] : [mix(1, .66, (t - .55) * 2.2), mix(.97, .8, (t - .55) * 2.2), 1];
      A[i * 4] = c[0];
      A[i * 4 + 1] = c[1];
      A[i * 4 + 2] = c[2];
      A[i * 4 + 3] = Math.pow(10, -.4 * (mag - 2.2));
    }

    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.BufferAttribute(P, 3));
    ge.setAttribute('a', new THREE.BufferAttribute(A, 4));
    mStar = glowMat({
      vertexShader: `attribute vec4 a;uniform float uT,uPx,uK;varying vec3 c;varying float s;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;
      float f=a.w,tw=1.+.28*sin(uT*(1.6+fract(position.x)*3.)+position.y)*smoothstep(3.,.2,f);s=clamp(1.5+pow(f,.36)*1.55,1.6,9.)*uPx/900.;gl_PointSize=s*2.;c=a.rgb*min(.16+f*.62,3.4)*tw*uK;}`,
      fragmentShader: `varying vec3 c;varying float s;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float k=exp(-r*r*7.)+.1*(1.-r)*(1.-r);gl_FragColor=vec4(c*k,0.);}`,
      uniforms: { uK: { value: 1 } }
    });

    const p = new THREE.Points(ge, mStar);
    p.frustumCulled = false;
    p.renderOrder = -8;
    g.add(p);
  }

  function figures() {
    const P = [], d = V3();
    CONS.forEach(r => {
      for (let i = 0; i < r.length; i += 4) {
        const a = dirOf(r[i], r[i + 1]).clone(), b = dirOf(r[i + 2], r[i + 3]).clone();

        for (let k = 0; k < 6; k++) {
          d.copy(a).lerp(b, k / 6).normalize().multiplyScalar(far * .98);
          P.push(d.x, d.y, d.z);
          d.copy(a).lerp(b, (k + 1) / 6).normalize().multiplyScalar(far * .98);
          P.push(d.x, d.y, d.z);
        }
      }
    });

    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    mCons = glowMat({
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99998;}',
      fragmentShader: 'uniform float uK;void main(){gl_FragColor=vec4(vec3(.42,.6,.95)*uK,0.);}',
      uniforms: { uK: { value: .2 } }
    });

    const l = new THREE.LineSegments(ge, mCons);
    l.frustumCulled = false;
    l.renderOrder = -7;
    g.add(l);
  }

  function milky() {
    const np = AST.star(192.859, 27.128), gc = AST.star(266.405, -28.936), n = dirOf(np[0], np[1]).clone(), c = dirOf(gc[0], gc[1]).clone(), x = c.clone().addScaledVector(n, -c.dot(n)).normalize(), y = n.clone().cross(x);
    const t = bake(
      4096,
      2048,
      `uniform vec3 n,x,y;void main(){vec3 d=dirUV(vUv);float b=asin(clamp(dot(d,n),-1.,1.)),l=atan(dot(d,y),dot(d,x));
      vec3 wp=vec3(pn(d*2.6),pn(d*2.6+5.),pn(d*2.6+9.));float bb=b+wp.x*.055;
      float core=exp(-pow(l/.55,2.)),arm=.30+.70*exp(-pow(l/1.55,2.));
      float glow=exp(-pow(bb/mix(.085,.155,core),2.)),wide=exp(-pow(bb/mix(.22,.36,core),2.));
      float cl=clamp(.5+1.25*fbm(d*6.5+wp*.8),0.,1.3),fn=clamp(.5+1.1*fbm(d*26.+wp),0.,1.4);          /* clouds of stars, and their grain */
      float rift=exp(-pow((bb-.012-wp.y*.05)/mix(.045,.070,core),2.));                                      /* the dark lane along the middle */
      vec3 gp=vec3(cos(l)*cos(b),sin(l)*cos(b),sin(b)*2.5);float dn=.5+.95*fbm(gp*5.5+wp*1.5+3.),df=clamp(rdg(gp*12.+wp*2.)*1.1,0.,1.);
      float dm=dn*.60+df*.42;float dust=clamp(rift*smoothstep(.30,.92,dm)*1.15+exp(-pow(b/.17,2.))*smoothstep(.55,1.05,dm)*.9,0.,.96)*mix(.35,1.,smoothstep(2.7,.5,abs(l)));
      float I=(glow*(.16+.62*core)*(.30+cl)*(.62+.42*fn)+wide*(.035+.10*core)*(.5+cl*.6))*arm;
      vec3 col=mix(mix(vec3(.26,.42,1.),vec3(.66,.46,1.),clamp(cl-.25,0.,1.)),vec3(1.,.66,.40),clamp(core*.95-.05,0.,1.));
      vec3 o=col*I*mix(vec3(1.),vec3(.13,.085,.07),dust);
      float neb=smoothstep(.62,.95,.5+.9*fbm(d*7.3+11.))*glow*(1.-dust);o+=neb*vec3(.95,.16,.30)*.10*arm;
      o+=vec3(.0050,.0075,.020)*(.75+.5*fbm(d*1.6+4.))+vec3(.010,.004,.018)*smoothstep(.5,.85,.5+fbm(d*1.1+9.));
      gl_FragColor=vec4(sqrt(max(o,0.)),1.);}`,
      { n: { value: n }, x: { value: x }, y: { value: y } },
      { flat: true }
    );

    mMilky = shader({
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      uniforms: {...U, m: { value: t }, uK: { value: 1 } },
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position*600.,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}',
      fragmentShader: GN + 'uniform sampler2D m;uniform float uK;varying vec3 d;void main(){vec3 q=normalize(d);float f=atan(q.z,-q.x)/6.2831853;vec2 u=vec2(fract(f),asin(clamp(q.y,-1.,1.))/3.14159265+.5);vec3 c=textureLod(m,u,0.).rgb;gl_FragColor=vec4(c*c*uK*.50,1.);}'
    });

    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), mMilky);
    s.frustumCulled = false;
    s.renderOrder = -10;
    soft.add(s);
  }

  /* ── clouds of gas behind the chart ── a picture made with Higgsfield, three times around, each time another part of it, one flowing over into the next; it is there for its beauty, not a place in the sky */
  function nebula() {
    mNeb = glowMat({
      side: THREE.BackSide,
      depthTest: false,
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position*600.,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}',
      fragmentShader: GN + `varying vec3 d;uniform sampler2D m;uniform float uK;
        vec3 part(float f,float id,float v,vec2 w){vec2 u=vec2((f+.15)/1.30,v+id*.37);return textureLod(m,u+w,0.).rgb*.75+textureLod(m,u*vec2(1.,.93)-w*.8+vec2(0.,.03),1.).rgb*.45;}
        void main(){vec3 q=normalize(d);float el=asin(clamp(q.y,-1.,1.))+.20,x=atan(q.x,-q.z)/6.2831853*3.+1.62,v=el/.86+.5,i=floor(x),f=x-i;vec3 s=q*1.1;
        vec4 a=n4(s*.62+vec3(0.,0.,uT*.010)),b=n4(s*1.9+vec3(0.,uT*.017,.4));vec2 w=(a.rg-.5)*.075+(b.rg-.5)*.022;i=mod(i,3.);vec3 c=part(f,i,v,w);
        if(f<.15)c=mix(part(f+1.,mod(i+2.,3.),v,w),c,smoothstep(0.,1.,.5+f/.30));else if(f>.85)c=mix(part(f-1.,mod(i+1.,3.),v,w),c,smoothstep(0.,1.,.5+(1.-f)/.30));
        c*=.72+.75*n4(s*.42+vec3(2.,0.,uT*.014)).r;gl_FragColor=vec4(c*uK*smoothstep(1.2,.62,abs(el)),0.);}`,

      uniforms: { m: { value: Art.T.neb }, uK: { value: 0 } }
    });

    neb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mNeb);
    neb.frustumCulled = false;
    neb.renderOrder = -9;
    soft.add(neb);
  }

  /* the Milky Way and the clouds are soft: they are drawn at half size first and then laid behind everything, which costs a third */
  function back() {
    mBack = shader({
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.99999,1.);}',
      fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}',
      uniforms: { t: { value: null } },
      depthTest: false,
      depthWrite: false
    });

    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mBack);
    q.frustumCulled = false;
    q.renderOrder = -10;
    g.add(q);
  }

  /* ── standing on the ground ── the dome is written in the local sky: x east, y up, z south.
       The land is a picture made with Higgsfield, dry hills, the same for every place on the Earth; only the light on it is true: it follows the Sun and the Moon of the place */
  function ground() {
    mDome = glowMat({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position*500.,1.);gl_Position.z=gl_Position.w*.9999;}',
      fragmentShader: GN + `varying vec3 d;uniform vec3 uS,uM;uniform float uK,uEx,uMl,uLa;uniform sampler2D tH,tL;
      /* one copy covers 126 of every 120 degrees: at the two ends the next copy already begins */
      void look(float f,float row,float lod,out vec3 c,out float a){vec2 p=vec2((f+.025)/1.05,1.-clamp(row,.002,.998));c=textureLod(tH,p,lod).rgb;a=row<.002?0.:textureLod(tL,p,lod).r;}
      void land(float az,float el,float lod,out vec3 c,out float a){float row=(292.-el*1149.6)/512.,x=az/6.2831853*3.+.35,f=fract(x);look(f,row,lod,c,a);
        if(f<.025||f>.975){vec3 c2;float a2,w=f<.025?.5+f*20.:.5+(1.-f)*20.;look(f<.025?f+1.:f-1.,row,lod,c2,a2);float p=smoothstep(0.,.5,w)*a,q=smoothstep(0.,.5,1.-w)*a2;c=mix(c2,c,clamp(w*p/max(w*p+(1.-w)*q,1e-4),0.,1.));a=max(p,q);}}
      void main(){vec3 q=normalize(d);float el=asin(clamp(q.y,-1.,1.)),az=atan(q.x,-q.z),sa=uS.y;
      float day=smoothstep(-.12,.22,sa),tw=smoothstep(-.32,-.02,sa)*(1.-smoothstep(.02,.4,sa));
      float cs=max(dot(q,uS),0.),low=exp(-max(el,0.)*mix(7.5,3.4,day));
      vec2 hz=normalize(q.xz+1e-5),sz=normalize(uS.xz+1e-5);float side=clamp(.5+.5*dot(hz,sz),0.,1.);
      vec3 sky=mix(vec3(.004,.007,.018),vec3(.022,.115,.44),day)*(1.-.42*max(q.y,0.));
      sky+=mix(vec3(.010,.018,.05),vec3(.27,.42,.62),day)*low;
      sky+=tw*exp(-max(el,0.)*5.5)*mix(vec3(.10,.06,.20),vec3(1.05,.40,.10),pow(side,2.2))*(.25+side*.9);
      sky+=tw*exp(-pow((el-.24)/.16,2.))*vec3(.30,.10,.24)*side*.6;
      sky+=(day*.5+tw*.8)*vec3(1.,.72,.42)*(pow(cs,60.)*.8+pow(cs,8.)*.22);
      sky+=vec3(.20,.26,.38)*uMl*(pow(max(dot(q,uM),0.),220.)*.6+pow(max(dot(q,uM),0.),18.)*.1)*(1.-day);
      /* thin clouds high up, lit by the Sun; at night only a breath of them */
      float up=max(q.y,.02);vec2 cu=q.xz/(up+.22);float cl=fb(vec3(cu*.115+vec2(uT*.0011,0.),.35+uT*.0009)),cn=n4(vec3(cu*.52+vec2(uT*.004,0.),.7)).g;cl=smoothstep(.53,.80,cl*.80+cn*.24)*smoothstep(.03,.24,q.y);
      vec3 cc=mix(vec3(.010,.014,.026)*(1.+2.5*uMl*(1.-day)),vec3(.92,.95,1.02),day)+tw*mix(vec3(.16,.06,.16),vec3(1.15,.42,.16),pow(side,1.6))+vec3(1.,.75,.45)*pow(cs,14.)*(day*.5+tw);sky=mix(sky,cc,cl*mix(.30,.50,day));
      float a=clamp(day*.84+tw*.36*low+low*.20+cl*.10,0.,.92);
      if(el<.30){float lod=max(log2(fwidth(el)*1149.6),0.);vec3 c;float ga;land(az,el,lod,c,ga);
        /* the light of the hour on the land */
        float face=.62+.55*(1.-side);vec3 sun=mix(vec3(1.05,.52,.25),vec3(1.,.95,.86),smoothstep(.0,.35,sa))*smoothstep(-.03,.18,sa),amb=mix(vec3(.060,.070,.110),vec3(.60,.72,.92),day)+vec3(.09,.12,.18)*uMl*max(uM.y,0.)*(1.-day)+tw*vec3(.34,.20,.26);
        c=mix(c,sqrt(c)*.42,.30*day);vec3 g=c*1.45*(sun*1.55*face+amb*.62);
        vec3 haze=sky;float far=exp(-max(.10-el,0.)*9.)*.16;g=mix(g,haze,far*(.35+.65*day));
        /* under our feet the picture ends; the ground goes on */
        float un=smoothstep(-.115,-.19,el);vec3 gr=vec3(.150,.092,.040)*(.55+.9*n4(vec3(q.xz*.9/max(-q.y,.06)*.4,.3)).r)*(sun*1.2+amb*.62);g=mix(g,gr,un);ga=max(ga,un)*uLa;
        sky=mix(sky,g,ga);a=mix(a,mix(.965,1.,day),ga);}
      gl_FragColor=vec4(sky*uEx,a)*uK;}`,
      uniforms: {
        uS: { value: V3(0, 1, 0) },
        uM: { value: V3(0, 1, 0) },
        uK: { value: 0 },
        uEx: { value: 1 },
        uMl: { value: 1 },
        uLa: { value: 1 },
        tH: { value: Art.T.hills },
        tL: { value: Art.T.land }
      }
    });

    dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 6), mDome);
    dome.frustumCulled = false;
    dome.renderOrder = -5;
    dome.visible = false;
    dome.matrixAutoUpdate = false;
    g.add(dome);
  }

  function build() {
    milky();
    nebula();
    back();
    stars();
    figures();
    ground();
    return g;
  }

  return {
    g,
    soft,
    build,
    dome: () => dome,
    size(w, h) {
      if (BG) BG.dispose();
      BG = new THREE.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), {
        type: THREE.HalfFloatType,
        depthBuffer: false
      });

      mBack.uniforms.t.value = BG.texture;
    },

    pre(cam) {
      if (BG) {
        G.r.setRenderTarget(BG);
        G.r.render(soft, cam);
      }
    },

    /* k = how much of the ground view is there; m = local axes; s, mo = Sun and Moon in the local sky; lit = lit part of the Moon; nb = how much of the clouds of gas; ex = how open the eye is, la = how much of the land is there */
    set(k, m, s, mo, lit, cons, nb, ex, la) {
      mDome.uniforms.uLa.value = la;
      const day = clamp((s.y + .1) / .3) * k;
      mStar.uniforms.uK.value = mix(1, mix(1.5, .18, clamp((s.y + .16) / .3)), k);
      mMilky.uniforms.uK.value = mix(1, mix(1.9, .07, clamp((s.y + .2) / .3)), k);
      mCons.uniforms.uK.value = cons * mix(1, 1 - day * .7, k);
      mNeb.uniforms.uK.value = nb;
      neb.visible = nb > .004;
      mDome.uniforms.uEx.value = ex;
      dome.visible = k > .002;
      mDome.uniforms.uK.value = k;
      mDome.uniforms.uS.value.copy(s);
      mDome.uniforms.uM.value.copy(mo);
      mDome.uniforms.uMl.value = lit;
      dome.matrix.copy(m);
      dome.matrixWorldNeedsUpdate = true;
    }
  };
})();

/* ── Earth: photograph of the day side, true axis, true hour ── */
const Earth = (() => {
  const g = new THREE.Group(), S = { value: V3(1, 0, 0) };
  let ball, air, pin, PC, PV, at = '', pk = 0;

  function build() {
    const t = new THREE.Texture(EARTH_IMG);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.needsUpdate = true;
    const v = 'varying vec3 vN,vP;varying vec2 vUv;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), shader({
      uniforms: {...U, m: { value: t }, s: S, uC: U.uCam },
      vertexShader: v,
      fragmentShader: GN + `uniform sampler2D m;uniform vec3 s,uC;varying vec3 vN,vP;varying vec2 vUv;
      void main(){vec3 N=normalize(vN),V=normalize(uC-vP);float nl=dot(N,s),day=smoothstep(-.10,.22,nl);vec3 c=texture2D(m,vUv).rgb;
      vec3 q=dirUV(vUv);float cl=fb(q*.62+vec3(uT*.0016,0.,0.)+(n4(q*.8).rgb-.5)*.24);cl=smoothstep(.60,.80,cl+.10*n4(q*2.6).b);
      float sea=smoothstep(.02,.10,c.b-c.r*1.05);vec3 H=normalize(s+V);
      vec3 o=c*2.05*max(nl,0.)+c*vec3(.085,.115,.20)+sea*pow(max(dot(N,H),0.),90.)*vec3(1.,.82,.6)*1.1*day;
      o=mix(o,vec3(1.)*(max(nl,0.)*.95+.010),cl*.60);
      o+=vec3(1.,.36,.10)*exp(-pow((nl-.03)/.085,2.))*.10*(.4+cl);
      float f=pow(1.-max(dot(N,V),0.),3.);o+=vec3(.16,.42,1.)*f*(.06+day*.95);
      gl_FragColor=vec4(o,1.);}`
    }));

    air = new THREE.Mesh(new THREE.SphereGeometry(1.07, 64, 48), glowMat({
      side: THREE.BackSide,
      vertexShader: v,
      fragmentShader: 'uniform vec3 s,uC;varying vec3 vN,vP;void main(){vec3 N=normalize(vN),V=normalize(uC-vP);float f=pow(clamp(-dot(N,V)*2.55,0.,1.),2.4),d=smoothstep(-.35,.5,dot(N,s));gl_FragColor=vec4(vec3(.20,.50,1.)*f*(.05+d)*1.25,0.);}',
      uniforms: { s: S, uC: U.uCam }
    }));

    /* a needle of light stands on the shown place, and small waves run away from its foot */
    PC = { value: rgb('#7fe3ff') };
    PV = { value: 0 };
    pin = new THREE.Group();
    const pu = {...U, c: PC, k: PV },
          pv = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          add = (ge, y, fs, rx) => {
            const m = new THREE.Mesh(ge, glowMat({
              side: THREE.DoubleSide,
              vertexShader: pv,
              fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k,uT;void main(){float a=0.;' + fs + 'gl_FragColor=vec4(c*a*k,0.);}',
              uniforms: pu
            }));

            m.position.y = y;
            m.rotation.x = rx || 0;
            pin.add(m);
          };

    add(new THREE.CylinderGeometry(.011, .004, .34, 8, 1, true), 1.17, 'a=1.5-.8*v.y;');
    add(new THREE.SphereGeometry(.036, 20, 14), 1.36, 'a=2.1;');
    add(
      new THREE.PlaneGeometry(.46, .46),
      1.006,
      'float r=length(v-.5)*2.,w=fract(uT*.55);a=(exp(-pow((r-w)*13.,2.))*(1.-w)+exp(-pow((r-fract(w+.5))*13.,2.))*(1.-fract(w+.5))+exp(-r*r*60.)*1.4)*step(r,1.);',
      -Math.PI / 2
    );

    g.add(ball, air, pin);
    return g;
  }

  const X = V3(), Y = V3(), Z = V3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UPW = V3(0, 1, 0), onGlobe = (lat, lon) => V3(Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.sin(lat * DEG), -Math.cos(lat * DEG) * Math.sin(lon * DEG));

  return {
    g,
    build,
    /* picture: longitude −180° at the left edge; the sphere carries that edge at −x. sun = where the Sun stands as seen from here; while the time travels, the globe turns from its old place (from) to the new one (k = 0 … 1) */
    set(ms, sun, from, k) {
      const q = AST.globe(ms);
      Y.set(...q.pole);
      X.set(...q.gw);
      Z.crossVectors(X, Y);
      M.makeBasis(X, Y, Z);
      g.quaternion.setFromRotationMatrix(M);

      if (from && k < 1) {
        Q.copy(g.quaternion);
        g.quaternion.slerpQuaternions(from, Q, k);
      }

      S.value.copy(sun);
    },

    /* the needle: gold on a place of birth, blue on the place of the live sky; on the way to another place it goes out and comes up again there */
    pin(pl, birth, dt) {
      const id = pl.lat + ',' + pl.lon + birth;

      if (!at) at = id;

      if (id !== at || !pin.userData.on) {
        pk = calm() || !pin.userData.on ? 0 : pk - dt * 4;

        if (pk <= 0) {
          pk = 0;
          at = id;
          pin.userData.on = 1;
          pin.quaternion.setFromUnitVectors(UPW, onGlobe(pl.lat, pl.lon));
          PC.value.set(birth ? '#ffc65c' : '#7fe3ff');
        }
      } else
        pk = Math.min(1, pk + dt * 2.2);

      PV.value = pk;
      pin.visible = pk > .01;
    },

    onGlobe
  };
})();
