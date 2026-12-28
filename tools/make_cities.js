/* node tools/make_cities.js : reads tools/cities.txt, asks Open-Meteo (data: GeoNames, CC BY 4.0) where each city lies
   and which clock it keeps, and writes src/cities.js. */
const fs=require('fs'),path=require('path'),here=f=>path.join(__dirname,f);
/* the states of India as GeoNames writes them, in three languages */
const ST={'National Capital Territory of Delhi':['Delhi','दिल्ली','દિલ્હી'],Maharashtra:['Maharashtra','महाराष्ट्र','મહારાષ્ટ્ર'],'West Bengal':['West Bengal','पश्चिम बंगाल','પશ્ચિમ બંગાળ'],'Tamil Nadu':['Tamil Nadu','तमिलनाडु','તમિલનાડુ'],Karnataka:['Karnataka','कर्नाटक','કર્ણાટક'],Telangana:['Telangana','तेलंगाना','તેલંગાણા'],Gujarat:['Gujarat','गुजरात','ગુજરાત'],Rajasthan:['Rajasthan','राजस्थान','રાજસ્થાન'],'Uttar Pradesh':['Uttar Pradesh','उत्तर प्रदेश','ઉત્તર પ્રદેશ'],'Madhya Pradesh':['Madhya Pradesh','मध्य प्रदेश','મધ્ય પ્રદેશ'],Bihar:['Bihar','बिहार','બિહાર'],Uttarakhand:['Uttarakhand','उत्तराखंड','ઉત્તરાખંડ'],Odisha:['Odisha','ओडिशा','ઓડિશા'],'Andhra Pradesh':['Andhra Pradesh','आंध्र प्रदेश','આંધ્ર પ્રદેશ'],Haryana:['Haryana','हरियाणा','હરિયાણા'],Jharkhand:['Jharkhand','झारखंड','ઝારખંડ'],Punjab:['Punjab','पंजाब','પંજાબ'],Chandigarh:['Chandigarh','चंडीगढ़','ચંદીગઢ'],'Himachal Pradesh':['Himachal Pradesh','हिमाचल प्रदेश','હિમાચલ પ્રદેશ'],'Jammu and Kashmir':['Jammu and Kashmir','जम्मू और कश्मीर','જમ્મુ અને કાશ્મીર'],Ladakh:['Ladakh','लद्दाख','લદ્દાખ'],Chhattisgarh:['Chhattisgarh','छत्तीसगढ़','છત્તીસગઢ'],Kerala:['Kerala','केरल','કેરળ'],Puducherry:['Puducherry','पुदुचेरी','પુડુચેરી'],Assam:['Assam','असम','આસામ'],Meghalaya:['Meghalaya','मेघालय','મેઘાલય'],Tripura:['Tripura','त्रिपुरा','ત્રિપુરા'],Manipur:['Manipur','मणिपुर','મણિપુર'],Mizoram:['Mizoram','मिज़ोरम','મિઝોરમ'],Nagaland:['Nagaland','नागालैंड','નાગાલેન્ડ'],'Arunachal Pradesh':['Arunachal Pradesh','अरुणाचल प्रदेश','અરુણાચલ પ્રદેશ'],Sikkim:['Sikkim','सिक्किम','સિક્કિમ'],Goa:['Goa','गोवा','ગોવા']},SK=Object.keys(ST);
const rows=fs.readFileSync(here('cities.txt'),'utf8').split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('|').map(x=>x.trim()));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),plain=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
async function ask(name){
  for(let i=0;i<4;i++){try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=40&language=en&format=json`);if(r.ok)return (await r.json()).results||[];}catch(e){}await wait(1500);}
  throw new Error('no answer for '+name);
}
(async()=>{
  const zones=[],out=[],bad=[];
  const one=async([en,hi,gu,place,alt])=>{
    const [at,spelt]=place.split('='),[cc,state]=at.split('@'),fits=r=>r.country_code===cc&&/^(PPL|PPLA|PPLC)/.test(r.feature_code||'')&&(!state||plain(r.admin1).includes(plain(state)));
    let hit=null;for(const name of [spelt||en].concat((alt||'').split(',').filter(x=>/^[ -~]+$/.test(x)))){const a=(await ask(name)).filter(fits).sort((x,y)=>(y.population||0)-(x.population||0));const same=a.filter(r=>plain(r.name)===plain(name));hit=spelt?a[0]:(same[0]||a[0]);if(hit)break;}
    if(!hit){bad.push(en);return null;}
    return {en,hi,gu,cc,alt:alt||'',hit};};
  for(let i=0;i<rows.length;i+=20){out.push(...await Promise.all(rows.slice(i,i+20).map(one)));await wait(300);}
  const list=out.filter(Boolean).map(c=>{let z=zones.indexOf(c.hit.timezone);if(z<0)z=zones.push(c.hit.timezone)-1;console.log([c.en,c.hit.name,c.hit.admin1||'',c.cc,c.hit.latitude.toFixed(3),c.hit.longitude.toFixed(3),c.hit.timezone,c.hit.population||0].join(' | '));
    const st=c.cc==='IN'?SK.indexOf(c.hit.admin1):-1;if(c.cc==='IN'&&st<0)bad.push('state of '+c.en+': '+c.hit.admin1);
    return [c.en,c.hi,c.gu,c.cc,+c.hit.latitude.toFixed(4),+c.hit.longitude.toFixed(4),z,st].concat(c.alt?[c.alt]:[]);});
  fs.writeFileSync(here('../src/cities.js'),`/* Cities that are found without the internet, made by tools/make_cities.js: English, Hindi, Gujarati, country, latitude, longitude,\n   number of the time zone, number of the Indian state (−1 elsewhere), other names. Places and zones: GeoNames (CC BY 4.0) by way of Open-Meteo. */\nconst ZONES=${JSON.stringify(zones)};\nconst STATES=${JSON.stringify(SK.map(k=>ST[k]))};\nconst CITIES=[\n${list.map(x=>JSON.stringify(x)).join(',\n')}];\n`);
  console.log(list.length,'cities',zones.length,'zones · to look at:',bad.join(', ')||'none');
})();
