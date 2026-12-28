/* node tests/places.js [folder with src] : names, links, numbers and clocks, without a browser and without the internet */
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const rd=f=>fs.readFileSync(path.join(root,'src',f),'utf8').replace(/^\s*'use strict';\s*$/gm,'');
const kept=new Map(),localStorage={getItem:k=>kept.has(k)?kept.get(k):null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)};
const ctx=vm.createContext({console,Intl,URL,AbortController,setTimeout,clearTimeout,atob,localStorage});
vm.runInContext('const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),DEG=Math.PI/180;\n'+['engine/core.js','engine/drishti_data.js','astro_data.js','astro.js','engine/chart.js','cities.js','places.js','people.js'].map(rd).join('\n')+'\nthis.X={Places,People,tzMoment,tzMidnight,tzOff,tzName,tzT,tzD,makeChart,setL:l=>{lang=l;}};',ctx);
const {Places:P,People,tzMoment,tzMidnight,tzName,tzT,tzD}=ctx.X;let n=0,bad=0;const is=(what,got,want)=>{n++;const a=JSON.stringify(got),b=JSON.stringify(want);if(a!==b){bad++;console.log('✕',what,'\n   got ',a,'\n   want',b);}};
const at=(s,a,b,name)=>{const r=P.read(s);n++;if(!r||Math.abs(r.lat-a)>.0006||Math.abs(r.lon-b)>.0006||(name!=null&&(r.name||'')!==name)){bad++;console.log('✕ read',s,'→',JSON.stringify(r));}};
/* what people copy from Google Maps and other maps */
at('https://www.google.com/maps/place/Taj+Mahal/@27.1751448,78.0395673,17z/data=!3m1!4b1!4m6!3m5!1s0x39747121d702ff6d:0xdd2ae4803f767dde!8m2!3d27.1751448!4d78.0421422!16zL20vMGw4Y2I',27.1751,78.0421,'Taj Mahal');
at('https://www.google.com/maps/place/Ujjain,+Madhya+Pradesh/@23.1685895,75.7180117,12z/data=!3m1!4b1!4m5!3m4!1s0x39637469de00ff23:0x7f82abdf7899d412!8m2!3d23.1764665!4d75.7885163',23.1765,75.7885,'Ujjain, Madhya Pradesh');
at('https://www.google.com/maps/@23.1765,75.7885,13z',23.1765,75.7885,'');at('https://maps.google.com/?q=23.1765,75.7885',23.1765,75.7885);at('https://www.google.com/maps?q=23.1765,+75.7885&z=12',23.1765,75.7885);
at('https://www.google.com/maps/search/?api=1&query=23.1765%2C75.7885',23.1765,75.7885);at('https://www.google.com/maps/search/23.1765,+75.7885?entry=tts',23.1765,75.7885);at('https://www.google.com/maps/dir//23.1765,75.7885/@23.1,75.7,12z',23.1765,75.7885);
at('https://www.google.com/maps/place/23%C2%B010\'35.3%22N+75%C2%B047\'18.7%22E/@23.1764722,75.7859612,17z/data=!3m1!4b1!4m4!3m3!8m2!3d23.1764722!4d75.7885361',23.1765,75.7885,'');
at('https://www.google.co.in/maps/place/%E0%A4%89%E0%A4%9C%E0%A5%8D%E0%A4%9C%E0%A5%88%E0%A4%A8/@23.1685,75.7180,12z',23.1685,75.718,'उज्जैन');at('geo:23.1765,75.7885?z=12',23.1765,75.7885);at('geo:0,0?q=23.1765,75.7885(Ujjain)',23.1765,75.7885);
at('https://maps.apple.com/?ll=23.1765,75.7885&q=Ujjain',23.1765,75.7885);at('https://www.openstreetmap.org/#map=13/23.1765/75.7885',23.1765,75.7885);at('https://www.openstreetmap.org/?mlat=23.1765&mlon=75.7885#map=13/1/2',23.1765,75.7885);
at('https://www.google.com/maps/place/Sydney/@-33.8469759,150.3715249,9z/data=!4m6!3m5!1s0x0!8m2!3d-33.8688197!4d151.2092955!16z',-33.8688,151.2093,'Sydney');
/* numbers */
at('23.1765, 75.7885',23.1765,75.7885);at('23.1765 75.7885',23.1765,75.7885);at('(23.1765, 75.7885)',23.1765,75.7885);at('23.1765° N, 75.7885° E',23.1765,75.7885);at('33.8688° S, 151.2093° E',-33.8688,151.2093);at('40.7128 N 74.0060 W',40.7128,-74.006);at('-33.8688,151.2093',-33.8688,151.2093);
at('23°10\'35.3"N 75°47\'18.7"E',23.1765,75.7885);at('23° 10′ 35.3″ N, 75° 47′ 18.7″ E',23.1765,75.7885);at('N 23°10\'35.3" E 75°47\'18.7"',23.1765,75.7885);at('75°47\'18.7"E 23°10\'35.3"N',23.1765,75.7885);at('23°10.588\' N 75°47.312\' E',23.1765,75.7885);at('२३.१७६५, ७५.७८८५',23.1765,75.7885);at('૨૩.૧૭૬૫, ૭૫.૭૮૮૫',23.1765,75.7885);at('151.2093, -33.8688',-33.8688,151.2093);
is('short link',P.read('https://maps.app.goo.gl/AbCdEf123'),{short:1});is('short link with words',P.read('Ujjain https://maps.app.goo.gl/AbCdEf123?g_st=ic'),{short:1});is('link with a name only',P.read('https://www.google.com/maps/place/Ujjain,+Madhya+Pradesh/'),{name:'Ujjain, Madhya Pradesh'});is('q with a name',P.read('https://maps.google.com/?q=Ujjain'),{name:'Ujjain'});
for(const w of ['Ujjain','उज्जैन','12','Sector 21, Noida','21 Jump Street','','   '])is('plain words: '+w,P.read(w),null);
/* names */
const f=s=>P.here(s).map(x=>x.n.en),first=(s,w)=>is('find '+s,f(s)[0],w);
for(const [s,w] of [['ujj','Ujjain'],['उज्ज','Ujjain'],['ઉજ્જ','Ujjain'],['मुम्बई','Mumbai'],['मुंबई','Mumbai'],['bombay','Mumbai'],['बनारस','Varanasi'],['kashi','Varanasi'],['vrundavan','Vrindavan'],['vrndavan','Vrindavan'],['jaypur','Jaipur'],['udaypur','Udaipur'],['dvarka','Dwarka'],['द्वारका','Dwarka'],['nathdvara','Nathdwara'],['नाथद्वारा','Nathdwara'],['चंडीगढ','Chandigarh'],['इन्दौर','Indore'],['baroda','Vadodara'],['બરોડા','Vadodara'],['calcutta','Kolkata'],['new york','New York'],['sao paulo','São Paulo'],['zurich','Zurich'],['Ujjain, Madhya Pradesh','Ujjain'],['goa','Panaji'],['Haridvar','Haridwar'],['ahemdabad','Ahmedabad'],['allahabad','Prayagraj'],['ગોકુળ','Gokul']])first(s,w);
is('one letter finds nothing',f('u'),[]);is('nonsense finds nothing',f('xqzt'),[]);
const la=(s,w)=>{n++;if(!P.latin(s).includes(w)){bad++;console.log('✕ latin',s,P.latin(s),'without',w);}};
for(const [s,w] of [['अमरनाथ','amarnath'],['राजकोट','rajkot'],['जैसलमेर','jaisalmer'],['नाथद्वारा','nathdwara'],['भावनगर','bhavnagar'],['जबलपुर','jabalpur'],['वृंदावन','vrindavan'],['સુરત','surat'],['अम्बाला','ambala'],['कांकरोली','kankroli'],['हरिद्वार','haridwar'],['रामपुर','rampur'],['लखनऊ','lakhnau']])la(s,w);
/* clocks */
const iso=(...a)=>new Date(tzMoment(...a)).toISOString().slice(0,16);
is('India',iso(2007,1,1,15,0,'Asia/Kolkata'),'2007-01-01T09:30');is('India in the war',iso(1943,6,1,12,0,'Asia/Kolkata'),'1943-06-01T05:30');is('Nepal',iso(2000,1,1,0,0,'Asia/Kathmandu'),'1999-12-31T18:15');is('London, summer',iso(2020,7,1,12,0,'Europe/London'),'2020-07-01T11:00');
is('an hour that does not exist',iso(2021,3,14,2,30,'America/New_York'),'2021-03-14T07:30');is('an hour that comes twice',iso(2021,11,7,1,30,'America/New_York'),'2021-11-07T05:30');is('by hand +4:51',iso(1930,1,1,12,0,291),'1930-01-01T07:09');is('by hand -3:30',iso(2000,1,1,0,0,-210),'2000-01-01T03:30');
is('midnight',new Date(tzMidnight(Date.UTC(2026,11,28,20),'Asia/Kolkata')).toISOString(),'2026-12-28T18:30:00.000Z');is('next midnight over the change to summer time',(tzMidnight(Date.UTC(2021,2,14,12),'America/New_York',1)-tzMidnight(Date.UTC(2021,2,14,12),'America/New_York'))/36e5,23);
is('names of offsets',[tzName(Date.UTC(2020,0,1),'Asia/Kolkata'),tzName(Date.UTC(2020,0,1),'UTC'),tzName(0,-210)],['UTC+5:30','UTC','UTC−3:30']);is('time by hand',tzT(Date.UTC(2000,0,1,0,0),330),'05:30');
/* every city has a clock, a place on the Earth, and is found by each of its names */
P.LIST.forEach(c=>{n++;if(!P.okay({...c})||c.z==='UTC'){bad++;console.log('✕ city',c.n.en,c.z);}['en','hi','gu'].forEach(l=>{n++;if(!f(c.n[l]).includes(c.n.en)){bad++;console.log('✕ not found:',c.n[l],f(c.n[l]));}});});
/* the example, and what is kept */
is('example',[People.now().id,People.place(People.now()).n.en,tzD(People.EX.t,'Asia/Kolkata'),tzT(People.EX.t,'Asia/Kolkata')],['ex','Ujjain','1 जन॰ 2007','15:00']);
const x=People.save({id:'a',name:'अ',d:[2000,1,1,0,0],t:Date.UTC(1999,11,31,18,30),at:P.city('Surat')},true);People.open('a');is('opened',People.now().id,'a');People.remove('a');is('removed',[People.now().id,People.list().length],['ex',0]);
People.save({id:'g',name:'',d:[2000,1,1,0,0],t:Date.UTC(1999,11,31,18,30),at:P.city('Surat')},false);is('guest',[People.list().length,People.kept(People.find('g'))],[1,false]);
/* from where the live sky of a chart is seen: the place of birth, until another one is chosen for this chart */
{const mine=(id,at)=>People.save({id,name:id,d:[2000,1,1,0,0],t:Date.UTC(1999,11,31,18,30),at},true),a=mine('p1',P.city('Surat')),b=mine('p2',P.city('Delhi')),w=x=>[People.place(x).n.en,People.atHome(x,People.place(x)),x.at.n.en],D=P.city('Dwarka');
is('starts at the place of birth',[w(a),w(b)],[['Surat',true,'Surat'],['Delhi',true,'Delhi']]);People.setPlace(a,D);is('another place, for this chart only',[w(a),w(b),People.place(People.EX).n.en],[['Dwarka',false,'Surat'],['Delhi',true,'Delhi'],'Ujjain']);
const e=mine('p1',P.city('Surat'));is('still there after the chart was changed',w(People.find('p1')),['Dwarka',false,'Surat']);People.setPlace(e,P.city('Surat'));is('back at the place of birth',[w(e),'live' in e],[['Surat',true,'Surat'],false]);
People.setPlace(People.EX,D);is('the example has a place of its own',[People.place(People.EX).n.en,w(b)],['Dwarka',['Delhi',true,'Delhi']]);is('places used last',People.recent().map(q=>q.n.en).slice(0,2),['Dwarka','Surat']);
const old=mine('p3',{...P.city('Surat'),off:291});is('a clock typed by hand belongs to the birth, not to today',['off' in People.place(old),old.at.off],[false,291]);['p1','p2','p3'].forEach(i=>People.remove(i));}
console.log(n-bad+' of '+n+' right');process.exit(bad?1:0);
