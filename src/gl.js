/* ═══════════════════════════════════════════════════════════════
   Drawing base: renderer, shared noise, surfaces baked once at
   start, and the final light (bloom, film tone, fine grain).
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, easeOut = t => 1 - Math.pow(1 - t, 4);

/* the same feel at any frame rate */
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);

const rng = s => () => {
  s |= 0;
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rgb = h => new THREE.Color(h);
const CALM = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => CALM.matches;

/* uniforms every shader may read */
const U = { uT: { value: 0 }, tN: { value: null }, uCam: { value: V3() }, uPx: { value: 1 } };

const GN = `
precision highp float;precision highp sampler3D;
uniform float uT;uniform sampler3D tN;
vec4 n4(vec3 p){return texture(tN,p);}
float fb(vec3 p){return texture(tN,p).r*.6+texture(tN,p*2.17+.31).g*.28+texture(tN,p*4.9+.77).r*.12;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 dirUV(vec2 u){float f=u.x*6.2831853,t=(1.-u.y)*3.14159265;return vec3(-cos(f)*sin(t),cos(t),sin(f)*sin(t));}
`;

/* a power of a negative number is undefined and shows as white dots on some chips: squares stay squares, every other power starts at zero */
const PW = 'precision highp float;\nfloat pw(float a,float b){return b==2.?a*a:pow(max(a,0.),b);}vec3 pw(vec3 a,vec3 b){return pow(max(a,vec3(0.)),b);}\n#define pow pw\n';

const shader = o => new THREE.ShaderMaterial({
  ...o,
  vertexShader: PW + o.vertexShader,
  fragmentShader: PW + o.fragmentShader
});

/* finer noise, only for surfaces that are baked once */
const GH = `
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float pn(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
#define GQ(o) dot(h33(i+o)*2.-1.,f-o)
return mix(mix(mix(GQ(vec3(0,0,0)),GQ(vec3(1,0,0)),u.x),mix(GQ(vec3(0,1,0)),GQ(vec3(1,1,0)),u.x),u.y),mix(mix(GQ(vec3(0,0,1)),GQ(vec3(1,0,1)),u.x),mix(GQ(vec3(0,1,1)),GQ(vec3(1,1,1)),u.x),u.y),u.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*pn(p);p=p*2.03+7.1;a*=.5;}return s;}
float rdg(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*(1.-abs(pn(p))*2.);p=p*2.07+3.7;a*=.5;}return s;}
/* round bowls with a raised rim; x = height, y = bright young ejecta */
vec2 crater(vec3 p,float dens,float sd){vec3 i=floor(p),f=fract(p);float h=0.,e=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),r=h33(i+g+sd);float k=h13(i+g+sd+9.);if(k>dens)continue;
  float R=.16+.3*fract(k*37.7);float d=length(g+r-f)/R;if(d>2.2)continue;
  h+=d<1.?mix(-.75+.75*d*d,.32,smoothstep(.82,1.,d)):.32*exp(-(d-1.)*4.2);if(fract(k*91.)>.8)e=max(e,exp(-d*1.6));}
 return vec2(h,e);}
`;

function noiseTex(N = 64) {
  const n3 = N * N * N, out = new Uint8Array(n3 * 4), R = rng(11);
  const field = L => {
    /* one tiling octave */
    const g = new Float32Array(L * L * L), o = new Float32Array(n3), ix = new Int32Array(N), jx = new Int32Array(N), w = new Float32Array(N);

    for (let i = 0; i < g.length; i++) g[i] = R();

    for (let i = 0; i < N; i++) {
      const q = i * L / N, a = Math.floor(q), f = q - a;
      ix[i] = a % L;
      jx[i] = (a + 1) % L;
      w[i] = f * f * (3 - 2 * f);
    }

    let c = 0;

    for (let z = 0; z < N; z++) {
      const z0 = ix[z] * L * L, z1 = jx[z] * L * L, wz = w[z];

      for (let y = 0; y < N; y++) {
        const y0 = ix[y] * L, y1 = jx[y] * L, wy = w[y];

        for (let x = 0; x < N; x++) {
          const a = ix[x], b = jx[x], q = w[x];
          const e = mix(mix(g[z0 + y0 + a], g[z0 + y0 + b], q), mix(g[z0 + y1 + a], g[z0 + y1 + b], q), wy), h = mix(mix(g[z1 + y0 + a], g[z1 + y0 + b], q), mix(g[z1 + y1 + a], g[z1 + y1 + b], q), wy);
          o[c++] = mix(e, h, wz);
        }
      }
    }

    return o;
  };

  [0, 1].forEach(k => {
    const A = [[4, .5], [8, .27], [16, .15], [32, .08]].map(([L, a]) => [field(L), a]);
    let lo = 9, hi = -9;
    const s = new Float32Array(n3);

    for (let i = 0; i < n3; i++) {
      let v = 0;

      for (const [f, a] of A) v += f[i] * a;
      s[i] = v;

      if (v < lo) lo = v;

      if (v > hi) hi = v;
    }

    for (let i = 0; i < n3; i++) out[i * 4 + k] = 255 * (s[i] - lo) / (hi - lo);
  });

  const C = 7, P = [];

  for (let i = 0; i < C * C * C; i++) P.push([R(), R(), R()]);

  for (let z = 0, c = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, c++) {
    const px = x * C / N, py = y * C / N, pz = z * C / N, ax = Math.floor(px), ay = Math.floor(py), az = Math.floor(pz);
    let d1 = 9, d2 = 9;

    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const q = P[((az + k + C) % C * C + (ay + j + C) % C) * C + (ax + i + C) % C], dx = ax + i + q[0] - px, dy = ay + j + q[1] - py, dz = az + k + q[2] - pz, d = dx * dx + dy * dy + dz * dz;

      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) d2 = d;
    }

    out[c * 4 + 2] = Math.min(255, Math.sqrt(d1) * 255);
    out[c * 4 + 3] = Math.min(255, (Math.sqrt(d2) - Math.sqrt(d1)) * 300);
  }

  const t = new THREE.Data3DTexture(out, N, N, N);
  t.format = THREE.RGBAFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

const G = { r: null, dpr: 1, w: 1, h: 1 };

const FSV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
fsQuad.frustumCulled = false;
const fsScene = new THREE.Scene();
fsScene.add(fsQuad);

function pass(mat, target) {
  fsQuad.material = mat;
  G.r.setRenderTarget(target);
  G.r.render(fsScene, fsCam);
}

/* draw a picture once with the graphics chip and keep it; colours are stored as square roots so that dark tones stay smooth.
   The pictures wait in a queue: the chip prepares all their programs side by side, then paints them. */
const QB = [];

function bake(w, h, frag, un, opt) {
  const rt = new THREE.WebGLRenderTarget(w, h, {
    depthBuffer: false,
    generateMipmaps: !(opt && opt.flat),
    minFilter: opt && opt.flat ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    ...(opt && opt.half ? { type: THREE.HalfFloatType } : {})
  });

  rt.texture.wrapS = THREE.RepeatWrapping;
  rt.texture.anisotropy = opt && opt.flat ? 1 : 8;
  const m = shader({
    vertexShader: FSV,
    fragmentShader: GN + GH + 'varying vec2 vUv;' + frag,
    uniforms: {...U,...un },
    depthTest: false,
    depthWrite: false
  });

  QB.push([m, rt]);
  return rt.texture;
}

/* prepare programs together, and give the page time to breathe meanwhile */
async function warm(mats) {
  const s = new THREE.Scene();
  mats.forEach(m => s.add(new THREE.Mesh(fsQuad.geometry, m)));
  await G.r.compileAsync(s, fsCam);
}

/* wait until the chip has really finished what it was asked to do (at most about 3 s); else the page would stand still soon after opening */
async function settled() {
  const gl = G.r.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();

  for (const a = performance.now(); performance.now() - a < 3000; ) {
    await new Promise(r => setTimeout(r, 8));

    if (gl.clientWaitSync(f, 0, 0) !== gl.TIMEOUT_EXPIRED) break;
  }

  gl.deleteSync(f);
}

/* let the browser breathe for a moment; not with a timer, because in a tab at the back every timer waits a whole second */
const breathe = () => new Promise(r => {
  const c = new MessageChannel();
  c.port1.onmessage = () => {
    c.port1.close();
    r();
  };

  c.port2.postMessage(0);
});

async function paint() {
  for (const [m, rt] of QB) {
    pass(m, rt);
    m.dispose();
    await breathe();
  }

  QB.length = 0;
  G.r.setRenderTarget(null);
}

/* ── the last step: light spreads softly, film-like tone, no banding ── */
const Post = (() => {
  let S = null, chain = [], mFirst, mDown, mUp, mOut;
  const L = 5;

  function mats() {
    const f = (s, u) => shader({
      vertexShader: FSV,
      fragmentShader: 'precision highp float;varying vec2 vUv;' + s,
      uniforms: u,
      depthTest: false,
      depthWrite: false
    });

    /* the first step goes to a quarter at once: four soft reads take in 4 × 4 points. It is the only step at a large size, so this is where time is saved */
    mFirst = f(`uniform sampler2D t;uniform vec2 px;
      vec3 k(float x,float y){vec3 c=texture2D(t,vUv+px*vec2(x,y)).rgb;c=c.r>=0.&&c.g>=0.&&c.b>=0.?min(c,vec3(40.)):vec3(0.);return c/(1.+max(c.r,max(c.g,c.b)));}
      void main(){vec3 o=(k(-1.,-1.)+k(1.,-1.)+k(-1.,1.)+k(1.,1.))*.25;o=o/max(1.-max(o.r,max(o.g,o.b)),.02);float m=max(o.r,max(o.g,o.b));o*=smoothstep(.55,1.5,m)*.96+.04;gl_FragColor=vec4(o,1.);}`, {
      t: { value: null },
      px: { value: new THREE.Vector2() }
    });

    mDown = f(`uniform sampler2D t;uniform vec2 px;
      vec3 k(float x,float y){return texture2D(t,vUv+px*vec2(x,y)).rgb;}
      void main(){vec3 a=k(-1.,-1.)+k(1.,-1.)+k(-1.,1.)+k(1.,1.),b=k(-2.,-2.)+k(2.,-2.)+k(-2.,2.)+k(2.,2.),c=k(0.,-2.)+k(0.,2.)+k(-2.,0.)+k(2.,0.);gl_FragColor=vec4(a*.125+b*.03125+c*.0625+k(0.,0.)*.125,1.);}`, {
      t: { value: null },
      px: { value: new THREE.Vector2() }
    });

    mUp = f(`uniform sampler2D t,u;uniform vec2 px;uniform float w;
      void main(){vec3 c=vec3(0.);c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb;
      c+=2.*(texture2D(t,vUv+px*vec2(0.,-1.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb+texture2D(t,vUv+px*vec2(-1.,0.)).rgb+texture2D(t,vUv+px*vec2(1.,0.)).rgb);c+=4.*texture2D(t,vUv).rgb;
      gl_FragColor=vec4(texture2D(u,vUv).rgb+c/16.*w,1.);}`, {
      t: { value: null },
      u: { value: null },
      px: { value: new THREE.Vector2() },
      w: { value: 1 }
    });

    mOut = f(`uniform sampler2D t,b;uniform float bl,veil,uT;uniform vec3 veilC;uniform vec2 asp;
      vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(60.));c+=(c*(smoothstep(.55,1.5,max(c.r,max(c.g,c.b)))*.96+.04)+texture2D(b,vUv).rgb*.75)*bl;c=mix(c,veilC,veil);
      vec2 q=(vUv-.5)*asp;c*=1.-.42*smoothstep(.45,1.15,length(q));
      c=aces(c*1.18);c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
      c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;gl_FragColor=vec4(c,1.);}`, {
      t: { value: null },
      b: { value: null },
      bl: { value: .13 },
      veil: { value: 0 },
      veilC: { value: new THREE.Color(0, 0, 0) },
      asp: { value: new THREE.Vector2(1, 1) },
      uT: U.uT
    });
  }

  function size(w, h) {
    if (!mDown) mats();

    if (S) {
      S.dispose();
      chain.forEach(c => {
        c.a.dispose();
        c.b && c.b.dispose();
      });
    }

    S = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: G.msaa,
      depthBuffer: true,
      stencilBuffer: false
    });

    chain = [];

    for (let i = 0; i < L; i++) {
      const d = i ? 1 : 2;
      w = Math.max(2, w >> d);
      h = Math.max(2, h >> d);
      const o = { type: THREE.HalfFloatType, depthBuffer: false };
      chain.push({
        w,
        h,
        a: new THREE.WebGLRenderTarget(w, h, o),
        b: i < L - 1 ? new THREE.WebGLRenderTarget(w, h, o) : null
      });
    }
  }

  function render(scene, cam) {
    const r = G.r;
    Sky.pre(cam);
    r.setRenderTarget(S);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(scene, cam);
    let src = S.texture, sw = S.width, sh = S.height;
    chain.forEach((c, i) => {
      const m = i ? mDown : mFirst;
      m.uniforms.t.value = src;
      m.uniforms.px.value.set(1 / sw, 1 / sh);
      pass(m, c.a);
      src = c.a.texture;
      sw = c.w;
      sh = c.h;
    });

    let up = chain[L - 1];
    src = up.a.texture;

    for (let i = L - 2; i >= 0; i--) {
      const c = chain[i];
      mUp.uniforms.t.value = src;
      mUp.uniforms.u.value = c.a.texture;
      mUp.uniforms.px.value.set(1 / up.w, 1 / up.h);
      mUp.uniforms.w.value = [.85, .95, 1, 1][i];
      pass(mUp, c.b);
      src = c.b.texture;
      up = c;
    }

    mOut.uniforms.t.value = S.texture;
    mOut.uniforms.b.value = src;
    const a = G.w / G.h;
    mOut.uniforms.asp.value.set(a > 1 ? 1 : a, a > 1 ? 1 / a : 1).multiplyScalar(1.5);
    pass(mOut, null);
  }

  return {
    size,
    render,
    mats() {
      if (!mDown) mats();

      return [mFirst, mDown, mUp, mOut];
    },

    set veil(v) {
      mOut.uniforms.veil.value = v;
    },

    veilC(c) {
      mOut.uniforms.veilC.value.copy(c);
    },

    set bloom(v) {
      mOut.uniforms.bl.value = v;
    }
  };
})();

function glInit(canvas) {
  const r = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance'
  });

  r.autoClear = false;
  r.toneMapping = THREE.NoToneMapping;
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  r.info.autoReset = false;
  r.setPixelRatio(1);
  G.r = r;
  G.most = r.capabilities.maxSamples || 0;
  U.tN.value = noiseTex();
}

/* the picture's own size in pixels; quality 0…3 trades sharpness for speed */
/* four steps of sharpness: points per screen unit on big and on phone screens, and the most points in all */
const QUAL = [.75, 1, 1.4, 1.75], QPH = [1, 1.5, 2, 2], CAP = [.8e6, 1.5e6, 2.6e6, 3.6e6], isPhone = (w, h) => Math.min(w, h) < 500;

const firstQ = () => {
  const n = navigator.hardwareConcurrency || 4;
  return n < 5 || isPhone(innerWidth, innerHeight) ? 1 : n < 10 ? 2 : 3;
};

function glSize(w, h, q) {
  G.w = w;
  G.h = h;
  G.q = q;
  let d = Math.min(devicePixelRatio || 1, (isPhone(w, h) ? QPH : QUAL)[q]);
  d = Math.min(d, Math.sqrt(CAP[q] / (w * h)));
  /* never more points than the chip can fill in one turn of the screen, whatever the window's size */G.dpr = d;
  U.uPx.value = d * h;

  /* where the points are finer than the screen unit, two samples at an edge look the same as four and cost a fifth less */
  G.msaa = Math.min(d > 1.3 ? 2 : 4, G.most);
  const W = Math.round(w * d), H = Math.round(h * d);
  G.r.setSize(W, H, false);
  Post.size(W, H);
  Sky.size(W, H);
}

/* light added on top (premultiplied): order does not matter, dark glass may still dim what is behind */
const glowMat = o => shader({
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  ...o,
  uniforms: {...U,...o.uniforms }
});
