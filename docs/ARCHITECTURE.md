# How it is built

![From a birth to a cosmos](media/en/architecture.svg)

## One moment, one place, three ways to look

Everything on the screen follows from very little: the open chart (`C`), the moment that is shown (`S.t`), the place it is seen from, and which view is open. Nothing is animated by hand along a timeline. For every single picture the page asks "where is each graha at this instant?" and draws the answer. That is why time can run forwards and backwards at any speed, and why a planet really slows down, stops and turns back when it becomes retrograde.

The chart, the ring and the sky are not three scenes. They are the same twelve panels:

- `S.kk` goes from 0 (ring around the Earth) to 1 (flat North-Indian chart). Each panel has both shapes and flies from one to the other.
- `S.gv` goes from 0 (outside, in space) to 1 (standing on the ground at your place).

## From a birth to numbers

1. **Place** (`src/places.js`). The typed name is looked for in the 281 built-in cities first, then at Open-Meteo. Google Maps links and pairs of numbers are read on the spot.
2. **Clock** (`src/places.js`, `src/forms.js`). The browser knows the history of the world's time zones. A birth in Kolkata in 1943, for example, is counted with the clock of the war years, one hour ahead of today's.
3. **Grahas** (`src/astro.js`, `src/astro_data.js`). For the planets: JPL's mean ellipses plus a small table of what is missing between them and the ephemeris DE441. For the Moon: a series of sines fitted to DE441. Then light time, aberration and precession are applied and the Lahiri ayanamsa is taken off.
4. **Rules** (`src/engine/`). `chart.js` works out lagna, houses, dignity, dasha and ashtakavarga. `drishti.js` works out which graha looks at which house and weighs the result; the first house is `LAG` in `main.js`: the birth lagna, the sign rising now, or the sign of the birth Moon (`S.from`). The words stand in `texts.js` and `drishti_data.js`.

## What happens for every picture

```mermaid
flowchart LR
  A[clock] --> B[where are the grahas]
  B --> C[rules: only when a sign changed]
  C --> D[panels and sculptures]
  D --> E[grahas, belts, seals]
  E --> F[camera]
  F --> G[names find free places]
  G --> H[light: bloom and film tone]
```

- `update()` in `src/main.js` runs the whole chain; `labelsNow()` places the names; `render()` draws.
- **Names** (`src/labels.js`). Names are ordinary page text, so they stay sharp. Each one tries 38 places around its body, then a shorter wording. If nothing is free it steps back until there is room. No text may lie on another one.
- **Room.** When a panel opens, the picture glides over into the part of the window that stays free.
- **Speed.** `pace()` measures how long the pictures take. If the graphics chip is too slow, the sharpness goes down one step by itself.
- **Less motion.** If the system asks for reduced motion, flights become short cuts and the slow turning stops.

## The files

| File | What it holds |
|---|---|
| `src/template.html`, `src/style.css` | the frame of the page and its look |
| `src/engine/core.js` | languages, names, lords, dasha, the shape of the twelve houses |
| `src/engine/chart.js` | a chart from nothing but a moment and a place |
| `src/engine/drishti.js`, `drishti_data.js` | drishti: rules, weights, words |
| `src/engine/texts.js` | short texts of signs and houses |
| `src/astro.js`, `astro_data.js` | places of the grahas, rising sign, sunrise |
| `src/gl.js` | renderer, noise, surfaces that are drawn once at the start, the final light |
| `src/art.js` | turns the pictures of `data/` into surfaces with relief |
| `src/sky.js`, `stars_data.js` | stars, Milky Way, the Earth, horizon and daylight |
| `src/wheel.js` | the twelve panels: fire, earth, air, water; movable, fixed, dual |
| `src/figures.js` | the twelve signs as bodies that move |
| `src/nak.js`, `nak_data.js` | the 27 nakshatras |
| `src/graha.js` | the nine grahas, their devas, the gems of the birth chart |
| `src/belts.js` | drishti as belts of light, the paths with their loops |
| `src/labels.js` | names that never lie on each other |
| `src/info.js` | natures from the books, with chapter and verse |
| `src/places.js`, `cities.js` | places, clocks, Google Maps links |
| `src/people.js` | the charts kept in this browser, each with the place its live sky is seen from: the place of birth, until another one is chosen |
| `src/forms.js` | the place search and the birth form |
| `src/ui.js` | buttons, panels, clock, keys, tour |
| `src/main.js` | state, cameras, the loop, the start |

`build.py` joins them in this order, packs three.js and the pictures into the same file, and writes `index.html`. A page opened by double click may not load modules or pictures from the disk; that is why everything has to be inside.

## Data that was prepared

| Script | What it makes |
|---|---|
| `tools/get_jpl.sh` | fetches the planet positions of 1800–2101 from NASA JPL |
| `tools/pack_astro.py` | makes `src/astro_data.js` from them |
| `tools/check_astro.js` | compares our own places with JPL, century by century |
| `tools/pack_stars.py` | makes `src/stars_data.js` from the Yale catalogue |
| `tools/make_cities.js` | makes `src/cities.js` from the list `tools/cities.txt` |

You need these only if you want to change the data. The results are already in `src/`.

## Checks

`tests/all.sh` opens the finished page in a browser without a window and uses it like a person does. It runs 80 checks, among them:

- charts for every rising sign, and moments when up to eight grahas stand in one sign;
- no house of the chart is ever without its name, or at least the number of its sign, down to a window of 568 × 320;
- births from many countries and years, compared with a second calculation that uses other formulas;
- 1,234 cases of place names, map links and clocks;
- houses counted from the lagna and from the birth Moon, in all three modes, compared with a count made outside the page;
- from where the live sky is seen: the place of birth, until another place is chosen for this chart, with the birth chart left as it is;
- the page open in two tabs at once: neither loses the charts and places the other has kept;
- every name in the picture is pressed, and the right graha, house or belt must answer;
- no text lies on another one, in every view, in windows from 360 × 640 to 1920 × 1080;
- every panel in all three languages, with no letter of another script in it;
- time running at a month per second: what is written may lag behind what is drawn by 0.13 seconds at most.

`tests/firefox.js` and `tests/safari.swift` do a shorter round in the other two browser engines, `tests/speed.js` measures how evenly the page runs.
