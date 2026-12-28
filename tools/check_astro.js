/* node tools/check_astro.js <folder with obs_*.txt from get_jpl.sh>
   Our own places of the seven grahas against NASA JPL Horizons, century by century, in arcseconds. */
const fs=require('fs'),path=require('path'),src=path.join(__dirname,'../src/');
const read=f=>fs.readFileSync(src+f,'utf8'),AST=new Function(read('astro_data.js')+read('astro.js')+';return AST;')();
const NAMES={sun:'Sun',moon:'Moon',mer:'Mercury',ven:'Venus',mars:'Mars',jup:'Jupiter',sat:'Saturn'},D=Math.PI/180;
/* Horizons gives the true equinox of the day, we use the mean one: the difference is the nutation */
const nutation=jd=>{const T=(jd-2451545)/36525,O=(125.04452-1934.136261*T)*D,L=(280.4665+36000.7698*T)*D,M=(218.3165+481267.8813*T)*D;return (-17.20*Math.sin(O)-1.32*Math.sin(2*L)-.23*Math.sin(2*M)+.21*Math.sin(2*O))/3600;};
let worst=0;
for(const k in NAMES){
  const rows=fs.readFileSync(path.join(process.argv[2],`obs_${k}.txt`),'utf8').split('$$SOE')[1].split('$$EOE')[0].trim().split('\n').map(l=>l.split(',').map(x=>x.trim())),bins={};
  for(const r of rows){const jd=+r[0],ms=(jd-2440587.5)*864e5,q=AST.pos(NAMES[k],ms),y=1970+ms/31556952e3,c=y<1900?'1800–1899':y<2000?'1900–1999':'2000–2100';
    const dl=AST.w180(q.lon+AST.ayan(ms)+nutation(jd)-+r[5])*3600,db=(q.lat-+r[6])*3600,b=bins[c]||(bins[c]={n:0,s:0,l:0,b:0,d:0});b.n++;b.s+=dl*dl;b.l=Math.max(b.l,Math.abs(dl));b.b=Math.max(b.b,Math.abs(db));b.d=Math.max(b.d,Math.abs(q.dist/+r[3]-1));}
  for(const c in bins){const b=bins[c];worst=Math.max(worst,b.l,b.b);console.log(NAMES[k].padEnd(8),c,`${String(b.n).padStart(4)} days · longitude rms ${Math.sqrt(b.s/b.n).toFixed(2)}″, largest ${b.l.toFixed(2)}″ · latitude largest ${b.b.toFixed(2)}″ · distance ${(b.d*100).toFixed(4)} %`);}
}
console.log('largest difference of all:',worst.toFixed(1)+'″ =',(worst/3600).toFixed(4)+'°');
