#!/bin/zsh
# Fetches the planet positions of 1800–2101 from NASA JPL Horizons (DE441), on the very grid of src/astro_data.js.
# Run it inside an empty folder; the texts land there. One request at a time, as JPL asks.
# Then: python3 tools/pack_astro.py <that folder>   and   node tools/check_astro.js <that folder>
zmodload zsh/mathfunc
api='https://ssd.jpl.nasa.gov/api/horizons.api'
T0=2447161.5                                   # 1 January 1988: every table has a sample at this moment
A=2378496.5 B=2488800.5                        # 1 January 1800 … end of 2101
v(){ # name, body, centre, step in days or hours, first and last moment
  curl -s --max-time 280 -G $api --data-urlencode 'format=text' --data-urlencode "COMMAND='$2'" --data-urlencode "OBJ_DATA='NO'" --data-urlencode "MAKE_EPHEM='YES'" --data-urlencode "EPHEM_TYPE='VECTORS'" --data-urlencode "CENTER='$3'" \
    --data-urlencode "START_TIME='JD $5'" --data-urlencode "STOP_TIME='JD $6'" --data-urlencode "STEP_SIZE='$4'" --data-urlencode "VEC_TABLE='1'" --data-urlencode "REF_PLANE='ECLIPTIC'" --data-urlencode "REF_SYSTEM='ICRF'" --data-urlencode "OUT_UNITS='AU-D'" --data-urlencode "CSV_FORMAT='YES'" --data-urlencode "VEC_LABELS='NO'" -o "$1.txt"
  echo "$1 $(grep -c 'A.D.' $1.txt) lines"; }
for q in "mer 199 8" "ven 299 30" "emb 3 40" "mars 4 60" "jup 5 200" "sat 6 240"; do
  set -- ${=q}; n=$(( int(($T0-$A)/$3) + 5 )); m=$(( int(($B-$T0)/$3) + 5 )); v $1 $2 500@10 "$3 d" $(( T0-n*$3 )) $(( T0+m*$3 )); done
v moon 301 500@399 '127 h' 2378300.5 $B
# apparent geocentric places, only for checking our own formula
o(){ curl -s --max-time 100 -G $api --data-urlencode 'format=text' --data-urlencode "COMMAND='$2'" --data-urlencode "OBJ_DATA='NO'" --data-urlencode "MAKE_EPHEM='YES'" --data-urlencode "EPHEM_TYPE='OBSERVER'" --data-urlencode "CENTER='500@399'" --data-urlencode "START_TIME='$4'" --data-urlencode "STOP_TIME='$5'" --data-urlencode "STEP_SIZE='$3'" --data-urlencode "QUANTITIES='20,31'" --data-urlencode "CSV_FORMAT='YES'" --data-urlencode "CAL_FORMAT='JD'" --data-urlencode "TIME_TYPE='UT'" -o "obs_$1.txt"; }
for x in "sun 10" "moon 301" "mer 199" "ven 299" "mars 499" "jup 599" "sat 699"; do n=${x% *}; o $n ${x#* } '97 d' 1800-01-07 2100-06-01; echo "obs_$n $(grep -c '^ *2[34][0-9]*\.' obs_$n.txt) lines"; done
