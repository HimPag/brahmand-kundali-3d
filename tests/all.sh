#!/bin/sh
# Every check, three browsers side by side:   ./all.sh [page.html]
# JOBS=2 ./all.sh for a small computer; PART=2/4 ./all.sh runs only the second quarter of the list.
# Exit code 0 = everything right.
cd "$(dirname "$0")" || exit 1
F="${1:-../index.html}"; export F
LOG="$(mktemp -d)"; export LOG
grep -v '^#' <<'J' | awk -v p="${PART:-1/1}" 'BEGIN{split(p,a,"/")} (NR-1)%a[2]==a[1]-1' | tr '\n' '\0' | xargs -0 -P "${JOBS:-3}" -I{} sh -c 'r=$({} 2>&1) || echo "{}" >> "$LOG/wrong"; printf "%s\n" "$r"'
node places.js
node form.js "$F" make
node form.js "$F" place
node form.js "$F" live
node form.js "$F" live 390x844
node form.js "$F" live 844x390
node form.js "$F" keep
node charts.js "$F" lagna k 1440x900
node charts.js "$F" lagna s 1366x768
node charts.js "$F" lagna c 390x844
node charts.js "$F" crowd k 1366x768
node charts.js "$F" crowd c 1366x768
node charts.js "$F" crowd c 390x844
node houses.js "$F" rest 1440x900,1280x720
node houses.js "$F" rest 1024x640,768x1024
node houses.js "$F" rest 390x844,360x640
node houses.js "$F" rest 844x390,568x320
node houses.js "$F" sel 1440x900,1024x640,390x844
node houses.js "$F" sel 360x640,844x390,700x540
node moon.js "$F" 1366x768
node moon.js "$F" 390x844
node moon.js "$F" 844x390
node lang.js "$F" hi
node lang.js "$F" en
node lang.js "$F" gu
node fresh.js "$F" step
node fresh.js "$F" stay
node fresh.js "$F" press
node fresh.js "$F" run
node follow.js "$F" moon
node follow.js "$F" sky
node follow.js "$F" mercury
node follow.js "$F" sun
node follow.js "$F" hint
node names.js "$F" mouse
node names.js "$F" touch
node names.js "$F" touch 844x390
node click.js "$F" mouse
node click.js "$F" touch
node click.js "$F" touch 667x375
node click.js "$F" keys
node dates.js "$F" k 24
node dates.js "$F" c 24
node dates.js "$F" s 16
# texts on texts, in many windows
node overlap.js "$F" hi 1440x900
node overlap.js "$F" en 390x844
node overlap.js "$F" gu 844x390
node overlap.js "$F" gu 667x375
node overlap.js "$F" en 932x430
node overlap.js "$F" gu 768x1024
node overlap.js "$F" gu 1200x720
node overlap.js "$F" hi 360x640
node overlap.js "$F" en 1920x1080
node overlap.js "$F" en 740x560
node overlap.js "$F" hi 700x540
node fit.js "$F" 320x568,390x844,667x375,700x540,768x1024,844x390,1024x768 hi
node fit.js "$F" 500x390,560x446,568x320,740x560,740x700,820x1180,1180x820 hi
node fit.js "$F" 320x568,360x640,500x390,560x446,568x320,667x375,700x540 en
node fit.js "$F" 740x560,768x1024,800x600,844x390,860x700,1024x600,1280x720 en
node fit.js "$F" 320x568,360x640,390x844,568x320,667x375,700x540,768x1024 gu
node fit.js "$F" 520x410,844x390,932x430,1024x768,1180x820,1280x720,1440x900 gu
# the close look: nine devas, twelve sculptures, twenty-seven signs
node near.js "$F" k graha hi 1440x860 g
node near.js "$F" c graha en 1440x860 b
node near.js "$F" c graha hi 390x844 g
node near.js "$F" s graha gu 390x844 g
node near.js "$F" s graha hi 1440x860 g
node near.js "$F" k graha gu 844x390 b
node near.js "$F" k sign hi 1440x860 n
node near.js "$F" k sign en 844x390 g
node near.js "$F" c sign en 390x844 b
node near.js "$F" s sign hi 1440x860 g
node near.js "$F" k nak en 844x390 b
node near.js "$F" c nak hi 1440x860 g
node near.js "$F" c nak gu 390x844 b
node near.js "$F" s nak en 844x390 g
node run.js "$F" time
node run.js "$F" calm
node run.js "$F" tour
node run.js "$F" open
node run.js "$F" early
J
if [ -s "$LOG/wrong" ]; then echo; echo "NOT RIGHT:"; cat "$LOG/wrong"; rm -r "$LOG"; exit 1; fi
rm -r "$LOG"; echo; echo "everything right"
