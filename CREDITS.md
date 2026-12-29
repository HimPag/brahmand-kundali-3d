# Credits

The [MIT licence](LICENSE) covers the code and the texts written for this project. The parts below come from others or were made with AI, and keep their own terms.

## Software and data

| What | From | Terms |
|---|---|---|
| 3D engine, `vendor/three/` | [three.js](https://threejs.org/) r170, © 2010–2024 three.js authors | MIT, see `vendor/three/LICENSE` |
| Places of the grahas, `src/astro_data.js` | fitted to [NASA JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (DE441); mean elements by E. M. Standish, JPL | public data |
| Difference between clock time and the turning of the Earth, in `src/astro.js` | polynomials of F. Espenak and J. Meeus, NASA/TP-2006-214141 | public data |
| 4,103 stars, `src/stars_data.js` | Yale Bright Star Catalogue; JSON copy by [Bretton Wade](https://github.com/brettonw/YaleBrightStarCatalog) | catalogue public, copy MIT |
| The Earth, `data/earth.webp` | NASA Blue Marble | public domain |
| Cities and their clocks, `src/cities.js`; the search for a place | [GeoNames](https://www.geonames.org/) by way of [Open-Meteo](https://open-meteo.com/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); Open-Meteo's free service is for non-commercial use |

## Pictures made with AI

These were made with [Higgsfield](https://higgsfield.ai/) from descriptions we wrote after the old texts. They are not photographs, and no artist painted them:

- the twelve signs as sculptures (`data/rashi*.webp`), after Brihat Jataka 1.5, colours after 1.20
- the nine grahas as devas (`data/dev*.webp`), after Matsya Purana 94.1–8
- the grounds of fire, earth, air and water (`data/elem.webp`)
- the clouds of gas behind the chart (`data/nebula.webp`) and the hills on the horizon (`data/hills*.webp`)

Higgsfield's own terms apply to them. If you use the pictures outside this project, read those terms first, and say that the pictures are AI-made.

The bodies of the grahas, the gems of the birth chart, the 27 nakshatra seals, the belts of light and all movement are drawn by the code itself.

## Books

The rules and descriptions were taken from these books and written down in our own words. The panel of the page names chapter and verse.

- Brihat Parashara Hora Shastra: grahas, signs, dignity, drishti, dasha, ashtakavarga, houses counted from the Moon
- Brihat Jataka of Varahamihira: forms, colours and natures of the signs
- Phaladeepika of Mantreshvara: kinds of signs and houses, transits and the Moon as their chief lagna
- Muhurta Chintamani, chapter 2 (Khemraj edition with Hindi commentary): nakshatras
- Matsya Purana 94: the forms of the nine devas
- Surya Siddhanta 12.31: the order of the paths
- Bharatiya Jyotish by Nemichandra Shastri, pp. 246–250: what a drishti does in each house

## How it was written

Idea, direction and choice of sources: VIRAL COSMOS. The code was written with Claude Code (Anthropic).
