# Brahmanda Kundali 3D

**हिंदी में पढ़ें: [README.hi.md](README.hi.md)**

A birth chart you can walk around in. Enter a birth (date, time, place) and the page builds the whole kundali as a moving 3D scene: twelve signs, nine grahas, 27 nakshatras, and a belt of light for every drishti. Search any place on Earth and you see the sky above it at this very moment.

It is one HTML file. Free, open source, no installation, no account.

![The zodiac ring around the Earth folds into the square kundali and opens again](docs/media/en/ring-to-chart.webp)

<!-- After the video is online, put its link here:  **Watch how it was made:** https://youtu.be/… -->

## Open it

1. Press the green **Code** button on this page, then **Download ZIP**, and unpack the file.
2. Double-click `index.html`.
3. Press **Make your kundali**.

A current Chrome, Edge, Firefox or Safari is enough; the page needs WebGL 2. It speaks English, Hindi and Gujarati (gear button, top right). The chart you see first is only an example: a moment we picked, not anybody's birth.

## What you can do with it

### Make anyone's kundali

Name, date, time, and the place typed the way you would type it into a map. The page finds latitude and longitude and the clock that was in use there on that very day, flies to the spot on the Earth, and unfolds the chart from the sky. Asha in this picture is made up.

![A birth is typed in; the page flies to the place and builds the chart](docs/media/en/make.webp)

You can also paste a link copied from Google Maps, or two numbers such as `23.18, 75.77`. If the time of birth is not known, say so: the page then takes noon and tells you that the lagna and the houses are uncertain.

### Click a graha and see where it looks

Every graha looks fully at the seventh house from itself. Mars also looks at the 4th and 8th, Jupiter at the 5th and 9th, Saturn at the 3rd and 10th (Brihat Parashara Hora Shastra 26.2–5). Each drishti is a belt that starts at the graha, widens, and covers the whole house it falls on. The inside of the belt shows how it works out: green is good, amber is mixed, red is difficult. Its two edges carry the colour of the graha.

![Saturn, then Jupiter, are clicked in the birth chart; belts of light run to the houses they look at](docs/media/en/drishti-chart.webp)

The same thing on the zodiac ring, where you can see the real angles between the grahas:

![Mars, then Jupiter, are clicked on the ring](docs/media/en/drishti-ring.webp)

### See the nature of a sign move

Press **Fire** and the panels of Aries, Leo and Sagittarius (Mesha, Simha, Dhanu) burn. **Earth** is layers of rock that hardly move, **Air** is running streams, **Water** is ripples. The same panel lights up movable, fixed and dual signs, water-dwellers and four-footed ones, signs of day and night, kendra and trikona, and the seven natures of the nakshatras.

![Fire, earth, air and water are lit up one after another](docs/media/en/natures.webp)

### The 27 nakshatras

Each has a seal with its symbol, its name, and in small letters its deity and nature. Come nearer and it is written more clearly; touch it and its panel opens. Symbols, deities and natures are those of Muhurta Chintamani, chapter 2.

![Rohini is opened from near: a cart, Brahma, dhruva](docs/media/en/nakshatra.webp)

### Go right up to a graha

Beside every graha stands his deva as Matsya Purana 94.1–8 describes him. The twelve signs are sculptures formed after Brihat Jataka 1.5.

![The camera flies up to Saturn; his deva appears beside him](docs/media/en/graha.webp)

### The sky of any place, now or at any moment

Search a city or a village and you get its live sky: which sign is rising there, when the Sun rises and sets, where each graha stands to the second of arc.

When somebody's own chart is open and you press **Transit, live**, the sky is first that of the place of birth. Do they live somewhere else now? Press the name of the place under the clock and search for it. The birth chart stays as it was, the chosen place is remembered with that chart, and one press leads back to the place of birth.

![Asha was born in Jaisalmer, so her live transit starts there; then Dwarka is searched](docs/media/en/place.webp)

### Count the houses from the lagna or from the Moon

The two small buttons beside the modes, **Lagna** and **Moon**, say from where the houses are counted. With **Moon** the sign in which the Moon stood at birth becomes the first house, in the birth chart, in the live transit and in both together. Every graha keeps its sign; the wheel turns and the houses get other numbers. What a drishti does there is weighed anew, so its percentage changes too. For transits Phaladeepika 26.1 calls the Moon the chief lagna.

![Moon is pressed: Taurus, where Asha's Moon stands, turns into the first house; the live transit is then counted from there too](docs/media/en/moon.webp)

### Let time run

Time can run at an hour, a day or a month per second, forwards or backwards, from 1800 to 2100. Here three months go by. Look at Mars: in Leo he turns round and walks slowly back into Cancer.

![A month per second: the Moon races, Saturn hardly moves](docs/media/en/gochar.webp)

### Stand on the ground and look up

4,103 real stars, the true horizon, dawn and night of your place.

![Dawn at Ujjain, with Sagittarius rising in the east](docs/media/en/sky.webp)

<details>
<summary>Keys</summary>

| Key | What it does |
|---|---|
| `1` `2` `3` | chart, zodiac ring, sky |
| `J` `G` `D` | birth, transit, both together |
| `L` `M` | houses counted from the lagna, from the birth Moon |
| `/` | search a place |
| `N` | your charts |
| arrows | turn the picture |
| `+` `-` | nearer, farther |
| space | stop and start time |
| `[` `]` | previous and next graha |
| `Esc` | close |

</details>

## Is it right?

Every position is worked out in your browser and was compared with NASA JPL Horizons (DE441) for the years 1800 to 2100:

| | largest difference |
|---|---|
| Moon | 6.4″ |
| Sun, Mercury, Venus, Mars, Jupiter, Saturn | 1.2″ |

One degree has 3,600″. The method: sidereal zodiac with the Lahiri ayanamsa, mean Rahu and Ketu, each whole sign one house, Vimshottari dasha with a year of 365.25 days. A programme with other settings can differ a little.

Every panel names the book, chapter and verse it speaks from. These things are ours, and the page says so where they appear:

- the percentage of a drishti: we found none in any book, so we worked out a way to weigh what the books say;
- the short sentences about a transit;
- how a word such as "movable" becomes a movement.

Teachers do not agree on the 5th and 9th drishti of Rahu and Ketu. They are shown, with a note.

**What it does not do:** no South-Indian or East-Indian chart style, no other ayanamsa, no true node, no divisional charts, nothing before 1800 or after 2100. It is made for seeing and learning; it is no advice on health, money or law.

## Your data stays with you

Names, dates and times never leave your browser. There is no account, no server of ours, no counting of visitors. The charts you save lie in the storage of your own browser, and you can delete them there.

Only the search for a place uses the internet. It sends the name you type to [Open-Meteo](https://open-meteo.com/). For a map link, bare numbers or **Where I am** it sends the spot instead, rounded to about a kilometre, so that the right clock can be found. 281 cities are built in and need no internet at all.

## How it works

![From a birth to a cosmos: how the page works](docs/media/en/architecture.svg)

More about it: [how it is built](docs/ARCHITECTURE.md) and [how it was made](docs/HOW_IT_WAS_MADE.md).

## Make it your own

```sh
python3 build.py        # puts src/, data/ and vendor/ together into index.html
```

That is the whole build: Python 3, no packages. Change something in `src/`, build, reload.

| You want to change | Look here |
|---|---|
| words and meanings | `src/engine/texts.js`, `src/engine/drishti_data.js`, `src/info.js` |
| how a drishti is weighed | `DR_W` at the top of `src/engine/drishti.js` |
| the look of a graha | `src/graha.js` |
| fire, earth, air, water | `src/wheel.js` |
| nakshatra symbols | `src/nak_data.js` |
| cities that work without the internet | `tools/cities.txt`, then `node tools/make_cities.js` |
| colours and layout | `src/style.css` |

To check your change (needs Node.js and `npm install playwright-core`):

```sh
tests/all.sh            # 80 checks: births, places, languages, window sizes, words lying on words
```

To put your own copy online for free: fork this repository, then **Settings → Pages → Deploy from a branch → main**.

## Licence and thanks

The code and texts are under the [MIT licence](LICENSE): use them, change them, pass them on. The parts made by others (three.js, star catalogue, NASA map, place data) and the AI-made pictures are listed in [CREDITS.md](CREDITS.md). One thing to know: Open-Meteo's free place search is meant for non-commercial pages.

Found a mistake, or miss something? Open an issue. If it is about a rule of Jyotish, please name the book and the verse.

Made by VIRAL COSMOS.
