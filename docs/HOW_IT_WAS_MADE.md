# How it was made

**हिंदी में: [HOW_IT_WAS_MADE.hi.md](HOW_IT_WAS_MADE.hi.md)**

## The question

A kundali on paper is a square with twelve boxes and a few numbers. To read it you have to carry the sky in your head: where every graha stands, which houses it looks at, what kind of sign it sits in. I wanted to see all that instead of remembering it.

The first try was flat: arrows from every graha to the houses it looks at. That helps, but nine grahas with up to three drishtis each soon turn a flat chart into a net of lines.

Then came the thought the whole project hangs on. The chart is not really a square. It is a ring around the Earth that somebody folded flat. Let every house fly back to its place in the ring, and a drishti becomes what it is: a direction in space.

## Step by step

1. **Numbers first.** Before the first picture was drawn, the places of the grahas were worked out and compared with NASA JPL for three centuries. The largest difference is 6.4 seconds of arc, for the Moon.
2. **One wheel, two shapes.** Twelve panels know both their place in the ring and their place in the square, and fly from one to the other. The third view puts you on the ground, under the same ring.
3. **A word becomes a movement.** Fire rises, water ripples. A movable sign takes steps, a fixed one stands, a dual one sways. Behind every such word stands a verse, and the panel names it.
4. **Drishti as light.** A belt runs from the graha to the house it looks at. Its inside tells how it works out, its edges tell whose drishti it is.
5. **Bodies.** Brihat Jataka 1.5 says what the signs look like: two fishes with heads in opposite directions, a couple with a mace and a lute, an archer whose hind part is a horse. Matsya Purana 94 does the same for the nine devas. After these words pictures were made with an AI, and the code turned them into bodies with depth that move and catch the light of the Sun.
6. **Nakshatras.** 27 seals, drawn line by line after Muhurta Chintamani.
7. **For everyone.** Then came the birth form, the search for a place, and the hardest small thing of all: which clock was in use in that town on that day.
8. **Two questions from the first use.** From which place is the live sky seen? From the place of birth, until you choose another. And from where are the houses counted? From the lagna or from the birth Moon: press the button, and the wheel turns.

## What went wrong on the way

Good pictures hide mistakes well. So a second set of programs opens the page like a visitor, presses everything and compares what it says with what is true. Some of the things that came to light:

- **Names lay on names.** Now every name tries 38 places around its body and then a shorter wording.
- **A graha stood right in front of the sculpture you wanted to see.** In the close look the others now step aside.
- **At a month per second the panel still named the sign of a moment ago.** Now it may lag by 0.13 seconds at most.
- **The picture jumped when a panel opened.** Now it glides over.
- **On small screens buttons hid behind panels.** Now more than forty window sizes and languages are tried each time.

## What it shows better than paper

- Press *transit* and let the days run. You see why the Moon is quick to change and Saturn takes years.
- Watch Mars for some months: it slows down, stops, goes back, and goes on. That is all there is to "retrograde".
- Open the sky at your own place. The sign that rises in the east is the lagna. No calculation is needed to understand that; you are looking at it.

## Tools

three.js for the 3D, Python for the build, Claude Code for writing the code, Higgsfield for the pictures. No framework, no server.
