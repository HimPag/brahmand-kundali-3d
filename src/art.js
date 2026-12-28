/* ═══════════════════════════════════════════════════════════════
   Pictures made with Higgsfield become surfaces here: the twelve
   sculptures and the nine deva forms (colour, leaning, height), the
   four elements, the nebula and the land on the horizon. Nothing is loaded from outside.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const Art = (() => {
  const T = { el: [] },
        IM = ['rashi', 'rashi_n', 'rashi_h', 'elem', 'nebula', 'hills', 'hills_a', 'dev', 'dev_n', 'dev_h'],
        el = id => document.getElementById('a-' + id);

  /* colour pictures keep the screen's colour curve; grey ones hold numbers and need one channel only */
  const make = (src, col, an, ws, wt) => {
    const t = new THREE.Texture(src);

    if (col)
      t.colorSpace = THREE.SRGBColorSpace;
    else {
      t.colorSpace = THREE.NoColorSpace;
      t.format = THREE.RedFormat;
      t.internalFormat = 'R8';
    }

    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = an || 1;
    t.wrapS = ws || THREE.ClampToEdgeWrapping;
    t.wrapT = wt || ws || THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  };

  /* a small chip gets the pictures at half size */
  const small = (id, k) => {
    const i = el(id);

    if (!k) return i;
    const c = document.createElement('canvas');
    c.width = i.naturalWidth >> 1;
    c.height = i.naturalHeight >> 1;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(i, 0, 0, c.width, c.height);
    return c;
  };

  return {
    T,
    decode: () => Promise.all(IM.map(i => el(i).decode())),
    async load() {
      const ph = isPhone(innerWidth, innerHeight),
            M = THREE.MirroredRepeatWrapping,
            go = async t => {
              G.r.initTexture(t);
              await breathe();
              return t;
            };

      T.rashi = await go(make(small('rashi', ph), 1, 8));
      T.lean = await go(make(el('rashi_n'), 0, 4));
      T.high = await go(make(small('rashi_h', ph), 0, 4));
      const e = el('elem'), h = e.naturalWidth >> 1;

      for (let i = 0; i < 4; i++) {
        const c = document.createElement('canvas'), n = ph ? h >> 1 : h;
        c.width = c.height = n;
        c.getContext('2d').drawImage(e, (i & 1) * h, (i >> 1) * h, h, h, 0, 0, n, n);
        T.el[i] = await go(make(c, 0, 4, M, i ? M : THREE.ClampToEdgeWrapping));
      }

      T.neb = await go(make(small('nebula', ph), 1, 1, M));
      T.hills = await go(make(small('hills', ph), 1, 4));
      T.land = await go(make(small('hills_a', ph), 0, 4));
      T.dev = await go(make(small('dev', ph), 1, 8));
      T.devN = await go(make(el('dev_n'), 0, 4));
      T.devH = await go(make(small('dev_h', ph), 0, 4));
    }
  };
})();

/* what polished metal and stones mirror: a warm light from the upper left, a cool one from the right, a line at the horizon. r = mirrored direction as the camera sees it, w = how blurred */
const ENV = `
vec3 env(vec3 r,float w){float a=dot(r,vec3(-.46,.74,.49)),b=dot(r,vec3(.86,.12,.50)),d=dot(r,vec3(-.80,-.25,.55));
 vec3 c=mix(vec3(.030,.026,.055),vec3(.085,.12,.26),r.y*.5+.5);
 c+=vec3(2.1,1.62,1.02)*smoothstep(.80-.55*w,.96+.10*w,a)*(1.-.45*w);c+=vec3(.26,.52,1.25)*smoothstep(.74-.5*w,.97+.1*w,b)*(1.-.45*w);
 c+=vec3(.46,.19,.34)*smoothstep(.70-.5*w,1.,d)*(1.-.4*w);c+=vec3(.27,.22,.16)*smoothstep(.10+.25*w,0.,abs(r.y-.12));return c;}
`;
