"""Packs the real sky into src/stars_data.js: 4,103 stars to magnitude 5.8 and the figures of the twelve constellations.

usage: python3 tools/pack_stars.py bsc5-short.json
       (the file is in https://github.com/brettonw/YaleBrightStarCatalog: Yale Bright Star Catalogue as JSON, MIT)"""
import json, sys, os, re, math, struct, base64

H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(sys.argv[1]))
AY = 23.857092                      # Lahiri ayanamsa at J2000
E = math.radians(23.4392911)


def num(x):
    return [float(v) for v in re.findall(r'[\d.]+', x)]


# equator → ecliptic, sidereal
out = []
name = {}
for s in d:
    v = float(s['V'])
    if v > 5.8 or not s.get('RA'):
        continue
    h, m, c = num(s['RA'])
    a = math.radians((h + m / 60 + c / 3600) * 15)
    g = num(s['Dec'])
    b = math.radians((g[0] + g[1] / 60 + g[2] / 3600) * (-1 if s['Dec'].strip()[0] in '-−' else 1))
    x = math.cos(b) * math.cos(a)
    y = math.cos(b) * math.sin(a)
    z = math.sin(b)
    lon = (math.degrees(math.atan2(y * math.cos(E) + z * math.sin(E), x)) - AY) % 360
    lat = math.degrees(math.asin(max(-1, min(1, -y * math.sin(E) + z * math.cos(E)))))
    out.append((v, lon, lat, int(s.get('K') or 6500), s['HR']))
    if s.get('B') and s.get('C'):
        name.setdefault(s['C'] + ' ' + s['B'], []).append((v, lon, lat))
out.sort()

# six bytes for a star: longitude, latitude, magnitude, temperature
b = b''.join(struct.pack('<HhBB', round(l / 360 * 65535), round(t / 90 * 32767), round((v + 2) * 30), max(0, min(255, round(k / 120)))) for v, l, t, k, _ in out)

# stick figures of the twelve zodiac constellations, by Bayer letter (our own simple selection)
FIG = {
    'Ari': ['γ β', 'β α', 'α 41'],
    'Tau': ['α γ', 'γ δ', 'δ ε', 'α ζ', 'ε β', 'γ λ', 'λ ξ'],
    'Gem': ['α τ', 'τ ε', 'ε μ', 'μ η', 'β υ', 'υ δ', 'δ ζ', 'ζ γ', 'τ υ', 'δ λ', 'λ ξ'],
    'Cnc': ['ι γ', 'γ δ', 'δ α', 'δ β'],
    'Leo': ['ε μ', 'μ ζ', 'ζ γ', 'γ η', 'η α', 'α θ', 'θ β', 'β δ', 'δ γ', 'δ θ'],
    'Vir': ['β η', 'η γ', 'γ δ', 'δ ε', 'γ θ', 'θ α', 'δ ζ', 'ζ τ'],
    'Lib': ['α β', 'β γ', 'α σ', 'γ υ', 'α γ'],
    'Sco': ['β δ', 'δ π', 'δ σ', 'σ α', 'α τ', 'τ ε', 'ε μ', 'μ ζ', 'ζ η', 'η θ', 'θ ι', 'ι κ', 'κ λ'],
    'Sgr': ['γ δ', 'δ ε', 'ε γ', 'δ λ', 'λ φ', 'φ δ', 'φ ζ', 'ε ζ', 'φ σ', 'σ τ', 'τ ζ', 'σ ξ'],
    'Cap': ['α β', 'β ψ', 'ψ ω', 'ω ζ', 'ζ ε', 'ε δ', 'δ γ', 'γ ι', 'ι θ', 'θ α'],
    'Aqr': ['ε β', 'β α', 'α γ', 'γ ζ', 'ζ η', 'ζ π', 'α θ', 'θ λ', 'λ τ', 'τ δ', 'η φ'],
    'Psc': ['γ θ', 'θ ι', 'ι λ', 'λ κ', 'κ γ', 'ι ω', 'ω δ', 'δ ε', 'ε ζ', 'ζ μ', 'μ ν', 'ν α', 'α ο', 'ο η', 'η ρ', 'ρ φ']}
fl = {(s.get('C'), s.get('F')): s for s in d if s.get('F')}


def find(c, n):
    if n.isdigit():
        s = fl[(c, n)]
        h, m, x = num(s['RA'])
        k = [o for o in out if o[4] == s['HR']][0]
        return k[1], k[2]
    q = [v for k, v in name.items() if k == c + ' ' + n or re.match(re.escape(c + ' ' + n) + r'[¹²³⁴1-9]', k)]
    if not q:
        raise SystemExit(f'missing {c} {n}: ' + str([k for k in name if k.startswith(c)]))
    return min(sum(q, []))[1:]


seg = []
for i, (c, L) in enumerate(FIG.items()):
    row = []
    for p in L:
        a, z = p.split()
        A, Z = find(c, a), find(c, z)
        row += [round(A[0], 2), round(A[1], 2), round(Z[0], 2), round(Z[1], 2)]
    seg.append(row)

s = '/* Real stars to magnitude 5.8 (Yale Bright Star Catalogue), sidereal ecliptic places, and simple figures of the twelve constellations. Made by tools/pack_stars.py */\nconst STARS={n:%d,d:"%s"};\nconst CONS=%s;\n' % (len(out), base64.b64encode(b).decode(), json.dumps(seg, separators=(',', ':')))
open(H + '/../src/stars_data.js', 'w').write(s)
print(len(out), 'stars', len(s), 'bytes; brightest', [(round(v, 2), round(l, 1), round(t, 1)) for v, l, t, _, h in out[:4]])
for nme, l, t in (('Chitra/Spica', 180, -2), ('Aldebaran', 46, -5), ('Antares', 226, -4.5), ('Regulus', 126, .5)):
    print(nme, [(round(o[1], 2), round(o[2], 2)) for o in out if abs(o[1] - l) < 2 and abs(o[2] - t) < 1.2][:1])
