/* ═══════════════════════════════════════════════════════════════
   The nine grahas, each with its own body and its own movement.
   Surfaces are drawn once at start; light falls from the true
   direction of the Sun, so every phase is the real one.
   Order of the paths around the Earth: Surya Siddhanta 12.31.
   Birth planets are set as the nine gems of Phaladeepika 2.29.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const GC = {
  Sun: '#ffb04a',
  Moon: '#dfe9ff',
  Mars: '#ff5a3c',
  Mercury: '#58e08a',
  Jupiter: '#ffd76a',
  Venus: '#ffc3dc',
  Saturn: '#7f9cff',
  Rahu: '#a88bff',
  Ketu: '#e2a67a'
};

/* radius in the ring view · shell (distance from the Earth in the picture) · true nearest and farthest distance in AU · north pole (RA, Dec) · turn in seconds */
const GD = {
  Moon: [4, 25, .00238, .00272, 270, 66.5, 0],
  Mercury: [3, 34, .55, 1.45, 281.01, 61.41, 70],
  Venus: [4, 43.5, .26, 1.74, 272.76, 67.16, -90],
  Sun: [6.8, 56.5, .983, 1.017, 286.13, 63.87, 80],
  Mars: [3.7, 69, .37, 2.68, 317.68, 52.89, 48],
  Jupiter: [6.2, 80, 3.95, 6.45, 268.06, 64.5, 36],
  Saturn: [4.5, 90, 8, 11.1, 40.59, 83.54, 40],
  Rahu: [4.6, RR - 5.6, 0, 0, 270, 66.5, 0],
  Ketu: [4.3, RR - 5.6, 0, 0, 270, 66.5, 0]
};

const shellR = (p, d) => {
  const q = GD[p];
  return q[3] ? q[1] + 3.2 * clamp((d - (q[2] + q[3]) / 2) / ((q[3] - q[2]) / 2), -1, 1) : q[1];
};

const Graha = (() => {
  /* width of a surface picture; fine enough for a close look */
  const BW = innerWidth < 700 ? 1024 : 2048;
  const g = new THREE.Group(), B = {}, sphere = () => B.geo || (B.geo = new THREE.SphereGeometry(1, 80, 56));
  const VB = 'varying vec3 vN,vP,vO,vT;varying vec2 vUv;void main(){vUv=uv;vO=position;mat3 m=mat3(modelMatrix);vN=normalize(m*normal);vec3 t=vec3(normal.z,0.,-normal.x);vT=normalize(m*(length(t)<.001?vec3(1.,0.,0.):t));vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const HEAD = GN + `varying vec3 vN,vP,vO,vT;varying vec2 vUv;uniform vec3 s,uCam;uniform float uSel,uDim,uFill;
    vec3 bump(sampler2D m,vec2 u,vec3 N,vec3 T,float k){vec2 e=vec2(1./${BW}.,2./${BW}.);float a=texture2D(m,u+vec2(e.x,0.)).a-texture2D(m,u-vec2(e.x,0.)).a,b=texture2D(m,u+vec2(0.,e.y)).a-texture2D(m,u-vec2(0.,e.y)).a;vec3 q=cross(N,T);return normalize(N-k*(T*a+q*b));}`;

  /* a face that always looks at us: halos, smoke, rays */
  const VQ = 'uniform float uSize;varying vec2 q;void main(){q=position.xy*2.*uSize;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);float k=length(modelMatrix[0].xyz);m.xy+=position.xy*2.*k*uSize;gl_Position=projectionMatrix*m;}';
  const solid = (frag, un) => shader({ vertexShader: VB, fragmentShader: HEAD + frag, uniforms: {...U,...un } });
  const face = (size, frag, un) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat({
      vertexShader: VQ,
      fragmentShader: GN + 'varying vec2 q;uniform float uSel,uDim;uniform vec3 s;' + frag,
      uniforms: { uSize: { value: size },...un }
    }));

    m.frustumCulled = false;
    return m;
  };

  /* small lights on their own ways: what they do is written per planet */
  function sparks(n, seed, body, un) {
    const R = rng(seed), a = new Float32Array(n * 4);

    for (let i = 0; i < a.length; i++) a[i] = R();
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    ge.setAttribute('z', new THREE.BufferAttribute(a, 4));
    const m = new THREE.Points(ge, glowMat({
      vertexShader: `uniform float uT,uPx,uSel,uDim;uniform sampler3D tN;precision highp sampler3D;attribute vec4 z;varying vec4 c;mat2 rot(float a){float x=cos(a),y=sin(a);return mat2(x,-y,y,x);}
      void main(){vec3 p=vec3(0.);float a=1.,sz=1.;vec3 k=vec3(1.);float t=uT;${body}
      vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float sc=length(modelMatrix[0].xyz);gl_PointSize=clamp(uPx*projectionMatrix[1][1]*.5*sc*sz*.10/max(-m.z,1.),1.2,22.)*2.;c=vec4(k,a)*uDim;}`,
      fragmentShader: 'varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(c.rgb*c.a*exp(-r*4.),0.);}',
      uniforms: un
    }));

    m.frustumCulled = false;
    return m;
  }

  const poleQ = (ra, dec) => {
    const a = AST.star(ra, dec), y = dirOf(a[0], a[1]).clone(), x = V3(1, 0, 0).addScaledVector(y, -y.x).normalize(), z = V3().crossVectors(x, y);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  };

  const LIT = 'float nl=dot(N,s);vec3 V=normalize(uCam-vP);float mu=max(dot(normalize(vN),V),0.);';
  const maps = {};

  function bakeAll() {
    /* Moon: the real dark seas at their real places, bright rays of Tycho, Copernicus, Kepler */
    const ll = (la, lo) => `vec3(${(Math.cos(la * DEG) * Math.cos(lo * DEG)).toFixed(4)},${Math.sin(la * DEG).toFixed(4)},${(-Math.cos(la * DEG) * Math.sin(lo * DEG)).toFixed(4)})`;
    const seas = [
      [33, -16, .34],
      [28, 17, .21],
      [8, 31, .25],
      [17, 59, .13],
      [-8, 51, .17],
      [-15, 35, .10],
      [-21, -17, .21],
      [-24, -39, .12],
      [20, -55, .36],
      [4, -45, .27],
      [56, 0, .10],
      [56, -28, .09],
      [55, 27, .08],
      [-10, -23, .14],
      [7, -31, .16],
      [13, 4, .08],
      [13, 87, .09],
      [-19, 92, .08],
      [2, 86, .09]
    ];

    maps.Moon = bake(
      BW,
      BW / 2,
      `float ray(vec3 d,vec3 c,float w,float k){float a=acos(clamp(dot(d,c),-1.,1.));vec3 x=normalize(cross(c,vec3(.13,1.,.21))),y=cross(c,x);float f=atan(dot(d,y),dot(d,x));float st=pow(.5+.5*pn(vec3(cos(f)*k,sin(f)*k,1.7)),2.)*2.4;return exp(-a/w)*st+exp(-pow(a/.035,2.))*.9;}
      void main(){vec3 d=dirUV(vUv);float w=fbm(d*3.6)*.16+fbm(d*13.)*.05,m=0.;${seas.map(q => `m=max(m,smoothstep(${q[2]},${(q[2] * .62).toFixed(3)},acos(clamp(dot(d,${ll(q[0], q[1])}),-1.,1.))+w));`).join('')}
      vec2 a=crater(d*3.6,.30,1.),b=crater(d*8.,.46,2.),c=crater(d*18.,.55,3.),e=crater(d*40.,.6,4.);float r=1.-.72*m;
      float h=(a.x*.9+b.x*.55+c.x*.32+e.x*.18)*r+fbm(d*30.)*.12;
      float al=mix(.60,.235,m)+fbm(d*7.)*.09+fbm(d*40.)*.05+(a.x+b.x)*.05*r+(b.y+c.y)*.16;
      al+=ray(d,${ll(-43, -11)},.62,5.)*.20+ray(d,${ll(10, -20)},.17,4.)*.22+ray(d,${ll(8, -38)},.10,4.)*.2+ray(d,${ll(24, -47)},.06,3.)*.4;
      vec3 k=mix(vec3(1.,.985,.95),vec3(.86,.93,1.06),m);gl_FragColor=vec4(sqrt(clamp(k*al,0.,1.)),clamp(.5+h*.34,0.,1.));}`
    );

    maps.Mercury = bake(
      BW,
      BW / 2,
      `void main(){vec3 d=dirUV(vUv);vec2 a=crater(d*3.1+4.,.42,11.),b=crater(d*7.,.55,12.),c=crater(d*15.,.62,13.),e=crater(d*36.,.62,14.);float h=a.x*.9+b.x*.6+c.x*.36+e.x*.2+rdg(d*3.)*.25;
      float al=.36+fbm(d*2.4)*.22+fbm(d*18.)*.07+h*.05+(a.y*.34+b.y*.28+c.y*.2);vec3 k=mix(vec3(.93,.86,.76),vec3(.72,.93,.80),smoothstep(-.1,.35,fbm(d*3.+5.)));gl_FragColor=vec4(clamp(k*al,0.,1.),clamp(.5+h*.34,0.,1.));}`
    );

    maps.Mars = bake(
      BW,
      BW / 2,
      `void main(){vec3 d=dirUV(vUv);float w=fbm(d*2.2),lat=asin(d.y),dk=smoothstep(-.02,.26,fbm(d*vec3(1.7,2.6,1.7)+3.+w*.7)-.30*abs(lat));
      vec3 c=mix(vec3(.80,.36,.15),vec3(.93,.55,.27),smoothstep(-.3,.35,w+fbm(d*9.)*.4));c=mix(c,vec3(.27,.12,.085),dk*.85);c*=1.+fbm(d*26.)*.3;
      vec3 vm=${ll(-9, -70)};float a=dot(d,normalize(cross(vm,vec3(0.,1.,0.)))),b=asin(d.y)+.157+.05*fbm(vec3(a*7.,1.,2.));float cy=exp(-pow(b/.030,2.))*smoothstep(.36,.18,abs(a))*step(0.,dot(d,vm));c=mix(c,vec3(.17,.06,.045),cy*.85);
      float vol=0.;${[[18, -133], [-1, -112], [-9, -120], [11, -104]].map(
  q => `{float r=acos(clamp(dot(d,${ll(q[0], q[1])}),-1.,1.));vol=max(vol,exp(-pow(r/.10,2.))-1.4*exp(-pow(r/.022,2.)));}`
).join('')}
      c+=vol*vec3(.12,.08,.05);vec2 k=crater(d*9.,.34,21.),k2=crater(d*22.,.4,22.);float h=k.x*.5+k2.x*.3-cy*1.3+vol*1.2+fbm(d*14.)*.35;c*=1.+k.x*.12;
      float ice=smoothstep(1.30,1.40,lat+w*.16)+smoothstep(1.36,1.45,-lat+w*.14);c=mix(c,vec3(.96,.95,.96),clamp(ice,0.,1.));gl_FragColor=vec4(clamp(c,0.,1.),clamp(.5+h*.3,0.,1.));}`
    );

    maps.Jupiter = bake(
      BW,
      BW / 2,
      `void main(){vec3 d=dirUV(vUv);float lat=asin(d.y);vec3 gs=${ll(-22, 40)};vec3 gx=normalize(cross(vec3(0.,1.,0.),gs));vec2 q=vec2(dot(d,gx),(d.y-gs.y)*1.75)/.205;float gr=length(q),on=step(0.,dot(d,gs));
      float sw=exp(-gr*gr*.55)*on;float a=sw*4.2;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;vec3 e=d;e.y+=sw*.05*sin(a+q.x*3.);
      float w=fbm(vec3(e.xz*3.2,e.y*9.))*.055+fbm(vec3(e.xz*9.,e.y*26.)+2.)*.020;float y=lat+w*(1.+.6*sin(lat*20.));y+=on*exp(-pow((gr-1.35)/.35,2.))*.05*sign(lat+.384);
      float f=fbm(vec3(e.xz*2.6,y*42.)),f2=fbm(vec3(e.xz*7.,y*95.)+4.);
      #define BD(c,w) smoothstep(w,w*.55,abs(y-(c)))
      vec3 k=vec3(.90,.80,.63);k=mix(k,vec3(.62,.34,.18),BD(.20,.105)*.95);k=mix(k,vec3(.55,.30,.17),BD(-.215,.115)*.9);k=mix(k,vec3(.70,.50,.34),BD(.45,.055)*.75);k=mix(k,vec3(.66,.46,.32),BD(-.50,.06)*.75);k=mix(k,vec3(.98,.92,.80),BD(0.,.085)*.75);
      k=mix(k,vec3(.58,.48,.42),smoothstep(.62,1.25,abs(y)));k*=1.+f*.55+f2*.30;k=mix(k,k*vec3(1.08,.9,.72),smoothstep(0.,.3,f));
      float rr=length(vec2(dot(d,gx),(d.y-gs.y)*1.75))/.165;float sp=smoothstep(1.05,.72,rr)*on;k=mix(k,vec3(.80,.27,.13)*(1.+.35*sin(rr*16.+atan(q.y,q.x)*2.)*.6),sp*.92);k=mix(k,vec3(.98,.90,.78),on*exp(-pow((rr-1.16)/.10,2.))*.6);
      gl_FragColor=vec4(clamp(k,0.,1.),.5);}`
    );

    maps.Venus = bake(
      BW,
      BW / 2,
      `void main(){vec3 d=dirUV(vUv);float lat=asin(d.y),l=atan(-d.z,d.x);float sh=l+abs(lat)*abs(lat)*1.9;vec3 e=vec3(cos(sh)*cos(lat),sin(lat)*1.0,sin(sh)*cos(lat));
      float w=fbm(e*2.1),f=fbm(vec3(e.xz*2.2+w*1.3,lat*6.+w)),f2=fbm(vec3(e.xz*6.+w*2.,lat*17.));float y=exp(-pow((abs(lat)-.35-.35*abs(sin(l*.5)))/.22,2.));
      vec3 k=mix(vec3(.985,.93,.80),vec3(.90,.66,.46),smoothstep(-.12,.42,f+y*.16));k=mix(k,vec3(.95,.72,.70),smoothstep(.05,.5,w)*.45);k*=1.+f2*.22;k=mix(k,vec3(1.,.97,.90),smoothstep(1.,1.4,abs(lat))*.7);gl_FragColor=vec4(clamp(k,0.,1.),.5+f*.3);}`
    );

    maps.Saturn = bake(
      BW,
      BW / 2,
      `void main(){vec3 d=dirUV(vUv);float lat=asin(d.y);float w=fbm(vec3(d.xz*2.,d.y*8.))*.03,y=lat+w,f=fbm(vec3(d.xz*1.3,y*24.)),b=.5+.5*sin(y*31.+sin(y*13.)*1.6);
      vec3 k=mix(vec3(.93,.80,.56),vec3(.74,.60,.42),b*.55+f*.7);k=mix(k,vec3(.55,.62,.72),smoothstep(.85,1.35,lat));float hx=atan(d.z,d.x),r=1.5708-lat;float hex=r*(1.+.045*cos(hx*6.));k=mix(k,vec3(.34,.40,.52),smoothstep(.27,.23,hex)*.65);k*=1.+.15*exp(-pow((hex-.25)/.014,2.));gl_FragColor=vec4(clamp(k,0.,1.),.5);}`
    );
  }

  const MAKE = {
    /* सूर्य: a boiling ball of light; plumes rise at its edge */
    Sun(u) {
      return [new THREE.Mesh(sphere(), solid(
        `void main(){vec3 V=normalize(uCam-vP);float mu=max(dot(normalize(vN),V),0.);vec3 q=vO*.40;float t=uT*.030;vec3 w=(n4(q*1.25+vec3(0.,t,0.)).rgb-.5)*.42;float a=fb(q*1.5+w+vec3(t*.6,0.,-t)),c=n4(q*4.6+w*1.8+vec3(0.,0.,t*2.2)).b,c2=n4(q*10.+w*2.+vec3(t*3.,0.,0.)).b;
        float f=a*.86+(1.-c)*.30+(1.-c2)*.12-.17;vec3 k=mix(vec3(.42,.035,.0),vec3(1.65,.36,.035),smoothstep(.20,.48,f));k=mix(k,vec3(3.3,1.45,.30),smoothstep(.44,.68,f));k=mix(k,vec3(5.6,3.9,1.9),smoothstep(.66,.90,f));k*=1.-.72*smoothstep(.27,.19,a);
        k*=mix(.42,1.,pow(mu,.55));k+=vec3(2.2,.62,.10)*pow(1.-mu,3.);gl_FragColor=vec4(k*uDim,1.);}`,
        u
      )), face(
        3.7,
        `void main(){float r=length(q);if(r>3.7)discard;vec2 d=q/max(r,.001);float t=uT;float st=fb(vec3(d*.62,r*.10-t*.022)),pl=fb(vec3(d*1.05+3.,r*.34-t*.034));
        float g1=.55*exp(-(r-1.)*2.6)+.20*exp(-(r-1.)*.95);float ray=pow(st,2.2)*2.6*exp(-(r-1.)*1.35);float pr=smoothstep(.50,.72,pl)*exp(-(r-1.)*5.2)*1.7;
        vec3 k=vec3(1.7,.66,.16)*g1+vec3(1.55,.72,.24)*ray*.62+vec3(3.2,.62,.12)*pr;float e=smoothstep(3.7,2.5,r)*smoothstep(.90,1.0,r);gl_FragColor=vec4(k*e*uDim,0.);}`,
        u
      ), sparks(
        220,
        5,
        `float f=fract(z.x+t*(.05+.07*z.y));vec3 d=normalize(vec3(z.z*2.-1.,z.w*2.-1.,fract(z.x*7.7)*2.-1.)+.001);p=d*(1.02+f*2.0);p.xz=rot(f*.8)*p.xz;a=(1.-f)*smoothstep(0.,.1,f)*1.3;sz=.5+z.y*.4;k=vec3(1.9,.85,.25);`,
        u
      )];
    },

    /* चन्द्र: real seas, real phase, a cool ring of light and falling dew */
    Moon(u) {
      return [new THREE.Mesh(sphere(), solid(
        `uniform sampler2D m;void main(){vec3 N=bump(m,vUv,normalize(vN),normalize(vT),5.5);${LIT}vec3 c=texture2D(m,vUv).rgb;c*=c;float d=smoothstep(-.02,.20,nl)*(.62+.38*max(nl,0.));vec3 k=c*(d*vec3(1.55,1.53,1.47)+vec3(.030,.042,.075)*(1.+uFill*3.))+vec3(.35,.52,1.)*pow(1.-mu,4.)*.32;gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Moon } }
      )), face(
        3.4,
        `void main(){float r=length(q);if(r>3.4||r<.9)discard;vec2 d=q/r;float n=fb(vec3(d*.5,uT*.02));float g=.24*exp(-(r-1.)*2.4)+.07*exp(-(r-1.)*.8),h=exp(-pow((r-2.35)/.075,2.))*.15*(.65+.7*n)+exp(-pow((r-2.5)/.22,2.))*.035;gl_FragColor=vec4(vec3(.70,.83,1.18)*(g+h)*smoothstep(3.4,2.7,r)*uDim,0.);}`,
        u
      ), sparks(
        130,
        8,
        `float f=fract(z.x+t*(.035+.04*z.y)),b=z.z*6.283+t*.05;float r=1.25+z.w*1.0;p=vec3(cos(b)*r,1.5-f*3.2,sin(b)*r);a=sin(f*3.14)*.75*(.6+.4*sin(t*3.+z.x*60.));sz=.42;k=vec3(.80,.90,1.2);`,
        u
      )];
    },

    /* मंगल: red dust storms run over it, embers fly up */
    Mars(u) {
      return [new THREE.Mesh(sphere(), solid(
        `uniform sampler2D m;void main(){vec3 N=bump(m,vUv,normalize(vN),normalize(vT),4.5);${LIT}vec3 c=texture2D(m,vUv).rgb;c*=c;float t=uT;vec3 q=vO*.5;vec3 w=(n4(q*.9+vec3(0.,0.,t*.010)).rgb-.5)*.55;float st=smoothstep(.54,.78,fb(vec3(q.x-t*.010,q.y*1.7,q.z)+w))*smoothstep(.95,.3,abs(vO.y));
        c=mix(c,vec3(.93,.50,.22),st*.62);float d=smoothstep(-.10,.32,nl)*(.5+.5*max(nl,0.));vec3 k=c*(d*1.32+.04+uFill*.10);k+=vec3(1.,.40,.17)*pow(1.-mu,3.2)*(.12+.75*smoothstep(-.3,.5,nl));gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Mars } }
      )), face(
        2.5,
        `void main(){float r=length(q);if(r>2.5||r<.9)discard;vec2 d=q/r;float n=fb(vec3(d*.8,r*.4-uT*.06));gl_FragColor=vec4(vec3(1.5,.30,.10)*(.34*exp(-(r-1.)*3.4)+pow(n,3.)*.75*exp(-(r-1.)*2.2))*smoothstep(2.5,1.6,r)*uDim,0.);}`,
        u
      ), sparks(
        240,
        12,
        `float f=fract(z.x+t*(.10+.12*z.y)),b=z.z*6.283+sin(t*.5+z.w*20.)*.3,r=mix(1.05,.75,f)+z.w*.45;p=vec3(cos(b)*r,-1.05+f*3.0,sin(b)*r)+vec3(sin(t*2.+z.x*40.),0.,cos(t*1.7+z.y*50.))*.09*f;a=(1.-f)*smoothstep(0.,.12,f)*(.7+.5*sin(t*9.+z.x*99.));sz=.55*(1.-f*.5);k=mix(vec3(2.6,.95,.18),vec3(1.7,.22,.05),f);`,
        u
      )];
    },

    /* बुध: the fast one; green lights race around it and turn back */
    Mercury(u) {
      return [new THREE.Mesh(sphere(), solid(
        `uniform sampler2D m;void main(){vec3 N=bump(m,vUv,normalize(vN),normalize(vT),6.);${LIT}vec3 c=texture2D(m,vUv).rgb;c*=c;float d=smoothstep(-.02,.18,nl)*(.5+.5*max(nl,0.));vec3 k=c*(d*2.0+.04+uFill*.12)+vec3(.12,.85,.42)*pow(1.-mu,3.)*(.16+.5*smoothstep(-.4,.5,nl));gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Mercury } }
      )), face(
        2.7,
        `void main(){float r=length(q);if(r>2.7||r<.9)discard;float a=atan(q.y,q.x);float w=sin(a*3.+uT*1.7)*sin(a*2.-uT*1.1);gl_FragColor=vec4(vec3(.16,1.05,.46)*(.30*exp(-(r-1.)*3.)+.05*exp(-pow((r-1.75-.10*w)/.05,2.)))*smoothstep(2.7,1.8,r)*uDim,0.);}`,
        u
      ), sparks(
        260,
        16,
        `float lane=floor(z.y*5.),dirn=mod(lane,2.)*2.-1.;float tail=z.x*.55;float b=dirn*(t*(1.5+lane*.33)+sin(t*.6+lane)*1.1-tail)+lane*1.3+floor(z.w*2.)*3.14159;float r=1.36+lane*.16;p=vec3(cos(b)*r,0.,sin(b)*r);p.xy=rot(lane*1.25+.3)*p.xy;p.yz=rot(lane*.7)*p.yz;a=pow(1.-z.x,1.8)*1.5;sz=.46*(1.-z.x*.6);k=mix(vec3(.75,2.0,1.1),vec3(.10,1.1,.45),z.x);`,
        u
      )];
    },

    /* गुरु: cloud bands stream in opposite directions, the red storm turns, four moons keep their pace */
    Jupiter(u) {
      const ms = new THREE.Group();
      const r = [1.72, 2.15, 2.75, 3.5], T = [1.769, 3.551, 7.155, 16.689], c = ['#ffe08a', '#f1e7da', '#cdb9a4', '#8f8478'], sz = [.075, .066, .11, .10];
      r.forEach((q, i) => {
        const m = new THREE.Mesh(B.sm || (B.sm = new THREE.SphereGeometry(1, 20, 14)), solid(
          'uniform vec3 c;void main(){vec3 N=normalize(vN);float nl=dot(N,s),mu=max(dot(N,normalize(uCam-vP)),0.);gl_FragColor=vec4(c*(smoothstep(-.05,.45,nl)*(.35+1.05*pow(mu,.8))+.06)*uDim,1.);}',
          {...u, c: { value: rgb(c[i]) } }
        ));

        m.scale.setScalar(sz[i]);
        m.userData = { r: q, w: TAU / (T[i] * 5.2), a: i * 1.9 };
        ms.add(m);
      });

      ms.userData.moons = 1;

      return [new THREE.Mesh(sphere(), solid(
        `uniform sampler2D m;void main(){vec3 N=normalize(vN);${LIT}float lat=(vUv.y-.5)*3.14159,la=abs(lat);float v=exp(-pow(lat/.13,2.))*1.0-.55*exp(-pow((la-.27)/.07,2.))+.45*exp(-pow((la-.42)/.06,2.))-.35*exp(-pow((la-.58)/.07,2.))+.2*sin(lat*26.)*smoothstep(.6,.8,la);
        float f0=fract(uT*.028),f1=fract(uT*.028+.5);vec2 tb=(n4(vec3(vO.xz*.55,vO.y*1.6+uT*.004)).rg-.5)*.010;vec3 a=texture2D(m,vUv+vec2(v*(f0-.5)*.085,0.)+tb*f0).rgb,b=texture2D(m,vUv+vec2(v*(f1-.5)*.085,0.)+tb*f1).rgb;vec3 c=mix(a,b,abs(f0*2.-1.));c*=c;
        float d=smoothstep(-.08,.35,nl)*(.38+.62*max(nl,0.));vec3 k=c*(d*1.12*mix(.55,1.,pow(mu,.6))+.04+uFill*.09)+vec3(1.,.74,.36)*pow(1.-mu,3.)*(.07+.32*smoothstep(-.2,.6,nl));gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Jupiter } }
      )), face(
        3.1,
        `void main(){float r=length(q);if(r>3.1||r<.9)discard;float a=atan(q.y,q.x);float ry=pow(.5+.5*cos(a*8.+uT*.12),7.)*.8+pow(.5+.5*cos(a*8.-uT*.09+.7),9.)*.5;gl_FragColor=vec4(vec3(1.35,.90,.30)*(.27*exp(-(r-1.)*2.6)+.15*ry*exp(-(r-1.)*1.7))*smoothstep(3.1,2.,r)*uDim,0.);}`,
        u
      ), ms];
    },

    /* शुक्र: bright rolling clouds, a rainbow sheen (its colour is "variegated") and drifting petals */
    Venus(u) {
      return [new THREE.Mesh(sphere(), solid(
        `uniform sampler2D m;void main(){vec3 N=normalize(vN);${LIT}float lat=(vUv.y-.5)*3.14159;float f0=fract(uT*.022),f1=fract(uT*.022+.5);float v=.10*cos(lat);vec2 w=(n4(vO*.45+uT*.006).rg-.5)*.020;vec3 a=texture2D(m,vUv-vec2(v*(f0-.5),0.)+w*f0).rgb,b=texture2D(m,vUv-vec2(v*(f1-.5),0.)+w*f1).rgb;vec3 c=mix(a,b,abs(f0*2.-1.));c*=c;
        float d=smoothstep(-.18,.38,nl)*(.45+.55*max(nl,0.));float fr=pow(1.-mu,2.4);vec3 ir=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+mu*1.5+uT*.03));vec3 k=c*(d*1.16+.05+uFill*.12)+ir*fr*.62*(.22+.8*smoothstep(-.4,.5,nl))+vec3(1.,.93,.85)*pow(max(dot(normalize(s+V),N),0.),26.)*.55*d;gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Venus } }
      )), face(
        3.8,
        `void main(){float r=length(q);if(r<.9||r>3.8)discard;float a=atan(q.y,q.x);vec2 e=abs(q);float st=exp(-e.x*13.)*exp(-e.y*1.0)+exp(-e.y*13.)*exp(-e.x*1.0);vec2 h=abs(rot(.785)*q);st+=.35*(exp(-h.x*15.)*exp(-h.y*1.7)+exp(-h.y*15.)*exp(-h.x*1.7));float tw=.82+.18*sin(uT*1.3);vec3 ir=.6+.4*cos(6.2831*(vec3(0.,.33,.67)+r*.3-uT*.04));gl_FragColor=vec4((ir*vec3(1.25,1.02,1.1)*.30*exp(-(r-1.)*2.5)+vec3(1.25,1.1,1.)*st*.85*tw)*smoothstep(3.8,2.4,r)*uDim,0.);}`,
        u
      ), sparks(
        150,
        20,
        `float f=fract(z.x+t*.030),b=z.z*6.283+f*4.2+t*.10,r=1.35+z.w*1.0+.12*sin(t+z.y*30.);p=vec3(cos(b)*r,(z.y-.5)*1.9+sin(t*.7+z.x*44.)*.16,sin(b)*r);a=sin(f*3.14)*.95;sz=.60+.3*z.y;k=mix(vec3(1.35,.62,.86),vec3(1.35,1.12,.92),step(.5,z.w));`,
        u
      )];
    },

    /* शनि: the slow one; true tilt, rings with shadow, thousands of grains going round */
    Saturn(u) {
      const pr = `float ringA(float r){float a=0.;a+=smoothstep(1.235,1.26,r)*smoothstep(1.53,1.52,r)*(.16+.22*(r-1.24)/.29);a+=smoothstep(1.525,1.545,r)*smoothstep(1.955,1.945,r)*(.86+.12*sin(r*90.));a+=smoothstep(2.02,2.035,r)*smoothstep(2.272,2.262,r)*(.60+.06*sin(r*70.));a*=1.-.85*smoothstep(.008,.003,abs(r-2.214));a+=smoothstep(.012,.004,abs(r-2.33))*.10;return a;}`;
      const rg = new THREE.RingGeometry(1.2, 2.36, 160, 3);
      rg.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(rg, shader({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: {...U,...u },
        vertexShader: 'varying vec3 vO,vP;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: GN + pr + `varying vec3 vO,vP;uniform vec3 sL,uCam;uniform float uDim,uFill,uSel;void main(){float r=length(vO.xz),A=ringA(r);if(A<.004)discard;float a=atan(vO.z,vO.x),w=uT*.55/pow(r,1.5);float g=n4(vec3(r*9.,.3,.7)).r*.7+n4(vec3(r*31.,.6,.2)).g*.5;float cl=n4(vec3(cos(a-w)*1.7*r,sin(a-w)*1.7*r,r*4.)).r;
          float dp=dot(vO,sL),sh=length(vO-sL*dp);float lit=dp<0.?smoothstep(.985,1.03,sh):1.;vec3 c=mix(vec3(.50,.36,.21),vec3(.94,.78,.54),g);c*=.70+.60*cl;float e=.55+.9*abs(sL.y);float al=clamp(A*(.55+.6*g),0.,1.);gl_FragColor=vec4(c*al*(lit*e*.86+.04+uFill*.06)*uDim,al*min(1.,uDim+.2));}`
      }));

      ring.renderOrder = 2;

      return [new THREE.Mesh(sphere(), solid(
        pr + `uniform sampler2D m;uniform vec3 sL;void main(){vec3 N=normalize(vN);${LIT}float lat=(vUv.y-.5)*3.14159,v=exp(-pow(lat/.35,2.));float f0=fract(uT*.02),f1=fract(uT*.02+.5);vec3 a=texture2D(m,vUv+vec2(v*(f0-.5)*.05,0.)).rgb,b=texture2D(m,vUv+vec2(v*(f1-.5)*.05,0.)).rgb;vec3 c=mix(a,b,abs(f0*2.-1.));c*=c;
        float sh=1.;if(abs(sL.y)>.004){float t=-vO.y/sL.y;if(t>0.)sh=1.-.78*ringA(length((vO+sL*t).xz));}float d=smoothstep(-.06,.32,nl)*(.42+.58*max(nl,0.))*sh;vec3 k=c*(d*1.02*mix(.55,1.,pow(mu,.6))+.035+uFill*.09)+vec3(.30,.42,1.)*pow(1.-mu,2.8)*(.14+.4*smoothstep(-.3,.6,nl));gl_FragColor=vec4(k*uDim,1.);}`,
        {...u, m: { value: maps.Saturn } }
      )), ring, sparks(
        420,
        24,
        `float r=mix(1.30,2.34,sqrt(z.x)),b=z.z*6.283-t*.62/pow(r,1.5);p=vec3(cos(b)*r,(z.y-.5)*.035,sin(b)*r);float tw=pow(.5+.5*sin(t*(1.+z.w*2.)+z.x*90.),4.);a=.10+tw*.85;sz=.17+.12*z.w;k=vec3(1.15,1.05,.95);`,
        u
      ), face(
        3.2,
        `void main(){float r=length(q);if(r<.9||r>3.2)discard;gl_FragColor=vec4(vec3(.26,.38,1.)*(.24*exp(-(r-1.)*2.6))*smoothstep(3.2,2.,r)*uDim,0.);}`,
        u
      )];
    },

    /* राहु: an eclipse; smoke with a blue heart winds into the dark */
    Rahu(u) {
      return [new THREE.Mesh(sphere(), solid(
        `void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);float mu=max(dot(N,V),0.);float n=fb(vO*.5+vec3(0.,uT*.02,0.));vec3 k=vec3(.010,.010,.026)+vec3(.10,.09,.34)*pow(1.-mu,2.)*(.5+n)+vec3(.62,.44,1.5)*pow(1.-mu,7.)*1.2;gl_FragColor=vec4(k*uDim,1.);}`,
        u
      )), face(
        4.2,
        `void main(){float r=length(q);if(r>4.2)discard;float t=uT;vec2 a=rot(log(max(r,.2))*2.6-t*.22)*q;vec2 b=rot(log(max(r,.2))*3.4-t*.34+1.)*q;float n=fb(vec3(a*.23,t*.020)),m=fb(vec3(b*.42,t*.035+.5));float arm=smoothstep(.44,.80,n*.62+m*.46);float env=exp(-(r-1.)*1.05)*smoothstep(4.2,2.5,r)*smoothstep(.86,1.02,r);
        vec3 sm=mix(vec3(.16,.13,.42),vec3(.42,.66,1.25),smoothstep(.55,.9,m))*arm*env*1.25;float cr=exp(-pow((r-1.035)/.038,2.));vec2 d=q/max(r,.01);float dia=pow(max(dot(d,normalize(vec2(cos(t*.13),sin(t*.13)))),0.),26.);vec3 k=sm+vec3(.72,.58,1.5)*cr*(.75+4.2*dia)+vec3(.95,.85,1.5)*dia*exp(-(r-1.)*5.)*step(1.,r)*1.5;
        float dk=.80*env*(.35+.65*n);gl_FragColor=vec4(k*uDim,dk*uDim);}`,
        u
      ), sparks(
        200,
        28,
        `float f=fract(z.x+t*(.045+.03*z.y));float r=mix(3.6,1.03,pow(f,.8)),b=z.z*6.283+7.5*log(r)*-1.+t*.2;p=vec3(cos(b)*r,(z.w-.5)*.55*(r-1.),sin(b)*r);p.yz=rot(1.05)*p.yz;a=smoothstep(0.,.25,f)*(1.-smoothstep(.92,1.,f))*.95;sz=.40;k=mix(vec3(.45,.35,1.15),vec3(.70,.95,1.6),f);`,
        u
      )];
    },

    /* केतु: a crest without a head; a burning core and a long banner of smoke and fire */
    Ketu(u) {
      const fl = new THREE.PlaneGeometry(1, 1, 60, 10);
      const flag = new THREE.Mesh(fl, glowMat({
        side: THREE.DoubleSide,
        vertexShader: `uniform float uT;varying vec2 v;void main(){v=uv;float x=uv.x,y=uv.y-.5,t=uT;float w=.42+x*1.05*(1.-x*.35);vec3 p=vec3(.2+x*5.0,y*w*2.,0.);p.y+=sin(x*6.5-t*2.4)*.34*x+sin(x*13.-t*3.7)*.10*x;p.z+=cos(x*5.2-t*2.0+y*2.)*.55*x;p.y+=x*x*1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: GN + `varying vec2 v;uniform float uDim;void main(){float x=v.x,y=abs(v.y-.5)*2.,t=uT;float n=fb(vec3(x*.62-t*.095,v.y*.38,t*.02)),m=fb(vec3(x*1.5-t*.19,v.y*.9,t*.03+.4));float tongue=smoothstep(1.,.25,y+(n-.5)*1.5+x*.42)*smoothstep(1.,.55,x+(m-.5)*.5);float f=n*.6+m*.5;vec3 k=mix(vec3(.34,.27,.36),vec3(1.9,.62,.14),smoothstep(.52,.86,f)*(1.-x*.75));k=mix(k,vec3(2.6,1.5,.55),smoothstep(.78,1.,f)*(1.-x));gl_FragColor=vec4(k*tongue*(.42+f*.6)*uDim*.85,tongue*.30*uDim*(1.-x*.6));}`,
        uniforms: u
      }));

      flag.frustumCulled = false;
      flag.userData.flag = 1;

      return [new THREE.Mesh(sphere(), solid(
        `void main(){vec3 V=normalize(uCam-vP);float mu=max(dot(normalize(vN),V),0.);vec4 a=n4(vO*.34+vec3(0.,uT*.004,0.)),b=n4(vO*.72+.3);float cr=pow(1.-smoothstep(0.,.20,a.a+(b.r-.5)*.10),2.)+.55*pow(1.-smoothstep(0.,.13,b.a),2.);float hb=.75+.25*sin(uT*1.4+a.r*9.);vec3 k=vec3(.055,.042,.045)*(.6+b.r)+vec3(3.1,.78,.12)*cr*hb+vec3(.95,.52,.28)*pow(1.-mu,3.)*.55;gl_FragColor=vec4(k*uDim,1.);}`,
        u
      )), face(
        2.8,
        `void main(){float r=length(q);if(r>2.8||r<.9)discard;vec2 d=q/r;float n=fb(vec3(d*.7,r*.42-uT*.09));gl_FragColor=vec4(mix(vec3(.55,.42,.52),vec3(1.7,.56,.16),pow(n,2.)*1.6)*(.24*exp(-(r-1.)*2.6)+pow(n,3.)*.9*exp(-(r-1.)*2.))*smoothstep(2.8,1.7,r)*uDim,0.);}`,
        u
      ), flag, sparks(
        180,
        32,
        `float f=fract(z.x+t*(.10+.08*z.y));p=vec3(.4+f*5.2,(z.z-.5)*(.7+f*1.9)+f*f*1.0+sin(f*6.5-t*2.4)*.34*f,(z.w-.5)*(.6+f)+cos(f*5.2-t*2.)*.5*f);a=(1.-f)*smoothstep(0.,.08,f)*1.2;sz=.42;k=mix(vec3(2.4,1.0,.28),vec3(.75,.55,.75),f);`,
        u
      )];
    }
  };

  function build() {
    bakeAll();
    PL.forEach((p, i) => {
      const o = new THREE.Group(),
            spin = new THREE.Group(),
            u = {
              s: { value: V3(1, 0, 0) },
              sL: { value: V3(1, 0, 0) },
              uCam: U.uCam,
              uSel: { value: 0 },
              uDim: { value: 1 },
              uFill: { value: 0 }
            };

      const parts = MAKE[p](u), turn = new THREE.Group();
      parts.forEach(m => {
        if (m.geometry === sphere() && p !== 'Saturn') turn.add(m); else spin.add(m);
      });

      if (p === 'Saturn') {
        turn.add(parts[0]);
        spin.remove(parts[0]);
      }

      spin.add(turn);
      o.add(spin);
      const q = GD[p];
      B[p] = { p, o, spin, turn, u, parts, R: q[0], q0: poleQ(q[4], q[5]), pos: V3(), dir: V3(1, 0, 0), scale: 1 };
      g.add(o);
    });

    return g;
  }

  const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), X = V3(), Y = V3(), Z = V3(), I = new THREE.Quaternion();

  /* the turn that brings the line Earth → planet straight into the screen, north up: the chart then shows each planet as it looks from the Earth */
  function look(d, o) {
    Z.copy(d).negate();
    X.crossVectors(Y.set(0, 1, 0), Z).normalize();
    Y.crossVectors(Z, X);
    M.makeBasis(X, Y, Z);
    return o.setFromRotationMatrix(M).invert();
  }

  function place(p, o) {
    /* o: pos, r (size), dir (true direction), sun (true light), k (0 ring · 1 chart), t (clock in seconds), dim, sel, fill */
    const b = B[p];
    b.pos.copy(o.pos);
    b.scale = o.r;
    {
      const e = o.sq.e, c = 1 - o.sq.c, r = o.r, m = b.o.matrix;
      b.o.matrixAutoUpdate = false;
      m.set(
        r * (1 - c * e.x * e.x),
        -r * c * e.x * e.y,
        -r * c * e.x * e.z,
        o.pos.x,
        -r * c * e.y * e.x,
        r * (1 - c * e.y * e.y),
        -r * c * e.y * e.z,
        o.pos.y,
        -r * c * e.z * e.x,
        -r * c * e.z * e.y,
        r * (1 - c * e.z * e.z),
        o.pos.z,
        0,
        0,
        0,
        1
      );

      b.o.matrixWorldNeedsUpdate = true;
    }

    look(o.dir, Q2);
    Q.copy(I).slerp(Q2, o.k);
    b.spin.quaternion.copy(Q);
    const T = GD[p][6];

    if (p === 'Moon') {
      X.copy(o.dir).negate();
      Y.set(0, 1, 0);
      Z.crossVectors(X, Y).normalize();
      Y.crossVectors(Z, X).normalize();
      M.makeBasis(X, Y, Z);

      /* always the same face towards us */
      b.turn.quaternion.setFromRotationMatrix(M);
    } else
      b.turn.quaternion.copy(b.q0).multiply(I.identity().setFromAxisAngle(Y.set(0, 1, 0), T ? o.t / T * TAU : 0));

    I.identity();
    b.u.s.value.copy(o.sun).applyQuaternion(Q);

    if (p === 'Saturn') {
      b.u.sL.value.copy(o.sun).applyQuaternion(Q2.copy(b.q0).invert());
      b.parts[1].quaternion.copy(b.q0);
      b.parts[2].quaternion.copy(b.q0);
    }

    if (p === 'Jupiter') {
      const ms = b.parts[2];
      ms.quaternion.copy(b.q0);
      ms.children.forEach(m => {
        const d = m.userData, a = d.a + o.t * d.w;
        m.position.set(Math.cos(a) * d.r, 0, -Math.sin(a) * d.r);
      });
    }

    if (p === 'Ketu') {
      b.spin.quaternion.identity();
      const f = b.parts[2], s = b.parts[3];
      X.set(-Math.sin(o.lon), 0, -Math.cos(o.lon));
      X.lerp(Y.set(1, .28, 0), o.k).normalize();
      Z.set(Math.cos(o.lon), 0, -Math.sin(o.lon)).lerp(Y.set(0, 0, 1), o.k).normalize();
      Y.crossVectors(Z, X).normalize();
      Z.crossVectors(X, Y);
      M.makeBasis(X, Y, Z);
      f.quaternion.setFromRotationMatrix(M);
      s.quaternion.copy(f.quaternion);
    }

    b.u.uDim.value = o.dim;
    b.u.uSel.value = o.sel;
    b.u.uFill.value = o.fill;
    b.o.visible = o.r > .01 && o.dim > .01;
  }

  return { g, B, build, place, MAKE };
})();

/* ── the nine gems: the birth planets, fixed for life ── */
const GEM = {
  Sun: '#ff2f3f',
  Moon: '#fff4e6',
  Mars: '#ff6a45',
  Mercury: '#1fd36e',
  Jupiter: '#ffd23c',
  Venus: '#e9f6ff',
  Saturn: '#2f6bff',
  Rahu: '#d9842a',
  Ketu: '#5fb7c9'
};

const Gems = (() => {
  const g = new THREE.Group(), B = {};

  function build() {
    /* a cut stone: flat facets, light inside */
    const cut = () => {
      const p = [],
            n = 8,
            ring = (r, y, o) => Array.from({ length: n }, (_, i) => {
              const a = (i + o) / n * TAU;
              return [Math.cos(a) * r, Math.sin(a) * r, y];
            }),
            a = ring(.52, .40, .5),
            b = ring(1, .12, 0),
            c = ring(.93, -.06, .5),
            t = [0, 0, .40],
            d = [0, 0, -.86],
            f = (x, y, z) => p.push(...x, ...y, ...z);

      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        f(t, a[i], a[j]);
        f(a[i], b[i], b[j]);
        f(a[i], b[j], a[j]);
        f(b[i], c[i], b[j]);
        f(c[i], c[j], b[j]);
        f(c[j], c[i], d);
      }

      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      ge.computeVertexNormals();
      return ge;
    };

    const ge = cut(), round = new THREE.SphereGeometry(.86, 28, 20);
    PL.forEach((p, i) => {
      const u = {
              c: { value: rgb(GEM[p]) },
              uDim: { value: 1 },
              uSel: { value: 0 },
              uCam: U.uCam,
              pe: { value: p === 'Moon' || p === 'Mars' || p === 'Ketu' ? 1 : 0 },
              id: { value: i }
            },
            o = new THREE.Group();

      const m = new THREE.Mesh(p === 'Moon' || p === 'Mars' || p === 'Ketu' ? round : ge, shader({
        side: THREE.DoubleSide,
        uniforms: {...U,...u },
        vertexShader: 'varying vec3 vN,vP,vO;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: GN + `varying vec3 vN,vP,vO;uniform vec3 c,uCam;uniform float uDim,uSel,pe,id;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);float e=n4(R*.31+vec3(uT*.012,id*.1,0.)).r,e2=n4(R*.8-uT*.010).g;float fr=pow(1.-max(dot(N,V),0.),2.5);
          vec3 T=refract(-V,N,.62);float in1=n4(T*.42+vO*.18+id*.21).r;vec3 k=c*c*(.16+1.5*pow(in1,2.2))+c*pow(e,5.)*3.2+vec3(1.)*pow(e2,9.)*5.+mix(c,vec3(1.),.4)*fr*.55;
          if(pe>.5){float h=pow(max(dot(N,normalize(V+vec3(.4,.9,.3))),0.),42.);k=c*(.16+.62*max(dot(N,normalize(vec3(.4,.9,.5))),0.))+vec3(1.)*h*1.5+mix(vec3(.6,.75,1.),c,.4)*fr*.7;if(id>7.5){float ey=exp(-pow(dot(N,normalize(cross(V,vec3(.3,1.,.1))))*11.,2.));k+=vec3(1.1,1.2,.9)*ey*.9;}}
          gl_FragColor=vec4(k*uDim*(1.+uSel*.5),1.);}`
      }));

      const h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat({
        vertexShader: 'varying vec2 q;void main(){q=position.xy*2.;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);float k=length(modelMatrix[0].xyz);m.xy+=position.xy*2.*k*2.3;gl_Position=projectionMatrix*m;}',
        fragmentShader: 'varying vec2 q;uniform vec3 c;uniform float uDim,uSel,uT;void main(){float r=length(q)*2.3;if(r>2.3)discard;float a=atan(q.y,q.x);float rg=exp(-pow((r-1.42)/.045,2.));float tk=step(.5,fract(a*3.8197+uT*.05))*.6+.4;gl_FragColor=vec4((mix(vec3(1.,.78,.36),c,.25)*rg*tk*(.85+uSel)+c*.24*exp(-max(r-.8,0.)*2.4)*smoothstep(2.3,1.5,r))*uDim,0.);}',
        uniforms: u
      }));

      m.frustumCulled = h.frustumCulled = false;
      o.add(m, h);
      g.add(o);
      B[p] = { p, o, m, u, pos: V3(), scale: 1, R: 2.5 };
    });

    return g;
  }

  const M = new THREE.Matrix4(), X = V3(), Y = V3(), Z = V3();

  return {
    g,
    B,
    build,
    place(p, o) {
      const b = B[p];
      b.pos.copy(o.pos);
      b.scale = o.r;
      b.o.position.copy(o.pos);
      b.o.scale.setScalar(o.r);
      Z.copy(o.n);
      X.crossVectors(Y.set(0, 1, 0), Z).normalize();
      Y.crossVectors(Z, X);
      M.makeBasis(X, Y, Z);
      b.o.quaternion.setFromRotationMatrix(M);
      b.m.rotation.z = o.t * .12;
      b.m.rotation.x = .35 * Math.sin(o.t * .5 + o.i);
      b.m.rotation.y = .45 * Math.sin(o.t * .37 + o.i * 2);
      b.u.uDim.value = o.dim;
      b.u.uSel.value = o.sel;
      b.o.visible = o.r > .01 && o.dim > .01;
    }
  };
})();
