# -*- coding: utf-8 -*-
"""Puts the whole page into one HTML file that opens by double click: no server, no packages, only Python 3.

    python3 build.py               writes index.html
    python3 build.py other.html    writes another file

Every script is read once by `node --check` when Node.js is there."""
import base64, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'index.html')

# The order matters: each file uses only names of the files before it (or uses them later, when all are there).
SCRIPTS = ['engine/core.js', 'engine/texts.js', 'engine/drishti_data.js', 'astro_data.js', 'astro.js', 'engine/chart.js', 'engine/drishti.js',
           'stars_data.js', 'gl.js', 'art.js', 'sky.js', 'nak_data.js', 'wheel.js', 'nak.js', 'figures.js', 'graha.js', 'belts.js', 'labels.js',
           'info.js', 'cities.js', 'places.js', 'people.js', 'forms.js', 'ui.js', 'main.js']
PICTURES = ['rashi', 'rashi_n', 'rashi_h', 'elem', 'nebula', 'hills', 'hills_a', 'dev', 'dev_n', 'dev_h']


def read(*path):
    with open(os.path.join(HERE, *path), encoding='utf-8') as f:
        return f.read()


def picture(name):
    with open(os.path.join(HERE, 'data', name + '.webp'), 'rb') as f:
        return 'data:image/webp;base64,' + base64.b64encode(f.read()).decode()


def three():
    """three.js as one object instead of a module, because a browser loads no modules from file://"""
    text = read('vendor', 'three', 'three.module.min.js')
    cut = text.rindex('export{')
    names = [x.split(' as ') for x in text[cut + 7:text.rindex('}')].split(',')]
    body = text[:cut] + 'return{' + ','.join('%s:%s' % (n[-1], n[0]) for n in names) + '};'
    return '/* three.js r170 · MIT · © 2010–2024 three.js authors */\nconst THREE=(()=>{' + body + '})();\n'


def app():
    parts = [re.sub(r"^\s*'use strict';\s*$", '', read('src', name), flags=re.M) for name in SCRIPTS]
    code = "'use strict';\n" + '\n'.join(parts)
    # the outlines of the twelve sculptures: names and lines of light keep clear of them
    return code.replace('/*HULL*/null', read('data', 'rashi.json').replace(' ', ''))


def check(page):
    node, count = shutil.which('node'), 0
    for m in re.finditer(r'<script>(.*?)</script>', page, re.S):
        count += 1
        if not node:
            continue
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write(m.group(1))
        done = subprocess.run([node, '--check', f.name], capture_output=True, text=True)
        os.unlink(f.name)
        if done.returncode:
            sys.exit(done.stderr[:900])
    return '%d scripts %s' % (count, 'checked' if node else 'not checked (no node)')


page = read('src', 'template.html')
fill = {'/*CSS*/': read('src', 'style.css'), '/*THREE*/': three(), '/*APP*/': app(), '%EARTH%': picture('earth'),
        '<!--ART-->': '\n'.join('<img id="a-%s" alt="" hidden src="%s">' % (n, picture(n)) for n in PICTURES), '%GRAHA%': picture('graha')}
for mark, text in fill.items():
    if page.count(mark) != 1:
        sys.exit('the mark %s must stand exactly once in the page' % mark)
    page = page.replace(mark, text)
result = check(page)
with open(OUT, 'w', encoding='utf-8') as f:
    f.write(page)
print(os.path.basename(OUT), '%.1f MB,' % (os.path.getsize(OUT) / 1e6), result)
