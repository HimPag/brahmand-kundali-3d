"""Makes src/astro_data.js from the texts of NASA JPL Horizons (DE441) that get_jpl.sh has fetched.

Planets: JPL's published mean elements for "Approximate Positions of the Planets" (E. M. Standish, table 1)
         plus a small table of what is missing between that ellipse and DE441.
Moon:    a series of sines, fitted to DE441 over the whole range.

usage: python3 tools/pack_astro.py <folder with the JPL texts>      (needs numpy)"""
import base64, itertools, json, os, sys
import numpy as np

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'astro_data.js')
D = np.pi / 180
AS = D / 3600
J2000 = 2451545.0

# a (AU), e, inclination, mean longitude, longitude of perihelion, longitude of the node (degrees); then their change in a century
EL = {
    'mer': [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    'ven': [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    'emb': [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0],
    'mars': [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    'jup': [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    'sat': [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]}
SCALE = {'mer': .01, 'ven': .01, 'emb': .01, 'mars': .01, 'jup': .04, 'sat': .06}   # arcseconds in one step of the 16-bit numbers


def load(name):
    """rows of [julian day, x, y, z] from one text"""
    rows, on = [], False
    for line in open(os.path.join(SRC, name + '.txt')):
        if line.startswith('$$SOE'):
            on = True
        elif line.startswith('$$EOE'):
            break
        elif on:
            p = line.split(',')
            rows.append((float(p[0]), float(p[2]), float(p[3]), float(p[4])))
    return np.array(rows)


def polar(v):
    r = np.linalg.norm(v, axis=1)
    return np.arctan2(v[:, 1], v[:, 0]), np.arcsin(v[:, 2] / r), r


def ellipse(name, jd):
    e, T = EL[name], (jd - J2000) / 36525
    a, ec, I, L, w, O = [e[i] + e[i + 6] * T for i in range(6)]
    M = (np.remainder(L - w + 180, 360) - 180) * D
    E = M + ec * np.sin(M)
    for _ in range(12):
        E = E - (E - ec * np.sin(E) - M) / (1 - ec * np.cos(E))
    x, y = a * (np.cos(E) - ec), a * np.sqrt(1 - ec * ec) * np.sin(E)
    o, I, O = (w - O) * D, I * D, O * D
    co, so, cO, sO, cI, sI = np.cos(o), np.sin(o), np.cos(O), np.sin(O), np.cos(I), np.sin(I)
    return np.array([(co * cO - so * sO * cI) * x + (-so * cO - co * sO * cI) * y,
                     (co * sO + so * cO * cI) * x + (-so * sO + co * cO * cI) * y,
                     so * sI * x + co * sI * y]).T


def planet(name):
    a = load(name)
    jd = a[:, 0]
    step = np.diff(jd)
    assert abs(step - step[0]).max() < 1e-6, name
    l, b, r = polar(a[:, 1:])
    l2, b2, r2 = polar(ellipse(name, jd))
    miss = np.stack([(np.remainder(l - l2 + np.pi, 2 * np.pi) - np.pi) / AS, (b - b2) / AS, (r / r2 - 1) / AS], 1) / SCALE[name]
    assert abs(miss).max() < 32000, (name, abs(miss).max())
    q = np.round(miss).astype('<i2')
    return {'t': float(jd[0]), 'h': float(step[0]), 'n': len(q), 's': SCALE[name], 'd': base64.b64encode(q.tobytes()).decode()}


def moon():
    a = load('moon')
    T = (a[:, 0] - J2000) / 36525
    l, b, r = polar(a[:, 1:])
    # from the ecliptic of J2000 to the mean ecliptic of the day
    eta = (47.0029 * T - 0.03302 * T * T + 0.00006 * T**3) * AS
    P = 174.876384 * D + (-869.8089 * T + 0.03536 * T * T) * AS
    x = np.cos(eta) * np.cos(b) * np.sin(P - l) - np.sin(eta) * np.sin(b)
    y = np.cos(b) * np.cos(P - l)
    z = np.cos(eta) * np.sin(b) + np.sin(eta) * np.cos(b) * np.sin(P - l)
    prec = (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T**3) / 3600
    lon, lat = (P - np.arctan2(x, y)) / D + prec, np.arcsin(z) / D
    # mean longitude of the Moon, its distance from the Sun, both anomalies, distance from the node (ELP 2000, J. Meeus ch. 47)
    L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T**3 / 538841 - T**4 / 65194000
    Dm = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T**3 / 545868 - T**4 / 113065000
    M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T**3 / 24490000
    Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T**3 / 69699 - T**4 / 14712000
    F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T**3 / 3526000 + T**4 / 863310000
    ec = 1 - 0.002516 * T - 0.0000074 * T * T
    want = {'l': (np.remainder(lon - L + 180, 360) - 180) * 3600, 'b': lat * 3600, 'r': r * 149597870.7}
    rad = lambda v: np.remainder(v, 360) * D
    Lr, Dm, M, Mp, F = map(rad, (L, Dm, M, Mp, F))
    A1, A2, A3 = rad(119.75 + 131.849 * T), rad(53.09 + 479264.290 * T), rad(313.45 + 481266.484 * T)
    both = lambda *a: [f(v) for v in a for f in (np.sin, np.cos)]
    extra = {'l': [np.ones_like(T), T, T * T] + both(A1, Lr - F, A2), 'b': both(Lr, A3, A1 - F, A1 + F, Lr - Mp, Lr + Mp), 'r': []}
    test = np.random.default_rng(3).random(len(T)) < .25                    # a quarter of the samples is kept back to judge the fit

    def words(odd):
        """all products of the four angles that may appear: with an even or an odd multiple of F"""
        out = set()
        for d, m, p, f in itertools.product(range(7), range(-3, 4), range(-6, 7), range(-5, 6)):
            if abs(f) % 2 == odd and abs(m) + abs(p) + abs(f) < 8:
                t = (d, m, p, f)
                out.add(tuple(-v for v in t) if next((v for v in t if v), 0) < 0 else t)
        return sorted(out)

    res = {}
    for key, odd, fn, keep, digits in (('l', 0, np.sin, .25, 2), ('b', 1, np.sin, .25, 2), ('r', 0, np.cos, 1.0, 1)):
        w = [t for t in words(odd) if fn is np.cos or any(t)]
        X = np.array([ec**abs(t[1]) * fn(t[0] * Dm + t[1] * M + t[2] * Mp + t[3] * F) for t in w] + extra[key]).T
        c = np.linalg.lstsq(X[~test], want[key][~test], rcond=1e-9)[0]
        idx = [i for i in range(len(w)) if abs(c[i]) > keep]
        idx += range(len(w), X.shape[1])
        c = np.linalg.lstsq(X[~test][:, idx], want[key][~test], rcond=None)[0]
        e = want[key] - X[:, idx] @ c
        print('moon', key, len(idx), 'terms, kept-back samples: rms %.2f, largest %.2f %s' % (e[test].std(), abs(e[test]).max(), 'km' if key == 'r' else 'arcseconds'))
        res[key] = [list(w[i]) + [round(float(c[k]), digits)] for k, i in enumerate(idx) if i < len(w)]
        if extra[key]:
            res[key + 'x'] = [round(float(v), 3) for v in c[len(res[key]):]]
    return res


out = {'el': EL, 'cor': {n: planet(n) for n in EL}, 'moon': moon()}
text = ('/* The sky of 1800–2101 as numbers, made by tools/pack_astro.py: JPL mean elements with corrections, and a series for the Moon,\n'
        '   both fitted to NASA JPL Horizons (DE441). */\nconst ASTD=' + json.dumps(out, separators=(',', ':')) + ';\n')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(text)
print(os.path.basename(OUT), len(text), 'characters', {n: v['n'] for n, v in out['cor'].items()})
