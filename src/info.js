/* ═══════════════════════════════════════════════════════════════
   What the bodies and panels are: natures from the printed verses,
   each with its place in the book. What is our own drawing or
   reading is said to be ours.
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const BK = {
  bphs: L3('Brihat Parashara Hora Shastra', 'बृहत् पाराशर होरा शास्त्र', 'બૃહત્ પારાશર હોરા શાસ્ત્ર'),
  bj: L3('Brihat Jataka', 'बृहज्जातक', 'બૃહજ્જાતક'),
  ph: L3('Phaladeepika', 'फलदीपिका', 'ફલદીપિકા'),
  ss: L3('Surya Siddhanta', 'सूर्य सिद्धान्त', 'સૂર્ય સિદ્ધાંત'),
  mp: L3('Matsya Purana', 'मत्स्य पुराण', 'મત્સ્ય પુરાણ'),
  mc: L3('Muhurta Chintamani', 'मुहूर्त चिन्तामणि', 'મુહૂર્ત ચિંતામણિ')
};

const TV = [L3('Fire', 'अग्नि', 'અગ્નિ'), L3('Earth', 'पृथ्वी', 'પૃથ્વી'), L3('Air', 'वायु', 'વાયુ'), L3('Water', 'जल', 'જળ')];

const MOV = [
  L3('movable (chara)', 'चर', 'ચર'),
  L3('fixed (sthira)', 'स्थिर', 'સ્થિર'),
  L3('dual (dvisvabhava)', 'द्विस्वभाव', 'દ્વિસ્વભાવ')
];

const KN = {
  jal: L3('water-dweller', 'जलचर', 'જળચર'),
  dwi: L3('two-footed', 'द्विपद', 'દ્વિપદ'),
  chatu: L3('four-footed', 'चतुष्पद', 'ચતુષ્પદ'),
  keet: L3('insect', 'कीट', 'કીટ')
};

/* body kind: Phaladeepika 1.7 · form: Brihat Jataka 1.5 · colour: 1.20 · abode: Phaladeepika 1.5 · guna: BPHS 4 (only where the verse says it) */
const RX = [null, {
  k: ['chatu'],
  f: L3('a ram', 'मेढ़ा', 'ઘેટો'),
  c: L3('red', 'लाल', 'લાલ'),
  a: L3('forest', 'वन', 'વન'),
  g: 'r'
}, {
  k: ['chatu'],
  f: L3('a bull', 'बैल', 'બળદ'),
  c: L3('white', 'सफ़ेद', 'સફેદ'),
  a: L3('watery field', 'पानी वाला खेत', 'પાણીવાળું ખેતર')
}, {
  k: ['dwi'],
  f: L3('a couple, he with a mace, she with a lute', 'गदा लिए पुरुष और वीणा लिए स्त्री', 'ગદા સાથે પુરુષ, વીણા સાથે સ્ત્રી'),
  c: L3('parrot green', 'तोते जैसा हरा', 'પોપટી લીલો'),
  a: L3('bedroom', 'शयन-कक्ष', 'શયનખંડ')
}, {
  k: ['jal'],
  f: L3('a crab', 'केकड़ा', 'કરચલો'),
  c: L3('pink', 'गुलाबी', 'ગુલાબી'),
  a: L3('chasm with water', 'पानी वाली दरार', 'પાણીવાળી ખાઈ'),
  g: 's'
}, {
  k: ['chatu'],
  f: L3('a lion', 'सिंह', 'સિંહ'),
  c: L3('pale smoke', 'धुएँ जैसा फीका', 'ધુમાડિયો'),
  a: L3('mountain', 'पर्वत', 'પર્વત'),
  g: 's'
}, {
  k: ['dwi'],
  f: L3(
    'a maiden in a boat, with grain and fire',
    'नाव में कन्या, हाथों में अन्न और अग्नि',
    'હોડીમાં કન્યા, હાથમાં ધાન્ય અને અગ્નિ'
  ),

  c: L3('many-coloured', 'चितकबरा', 'કાબરચીતરો'),
  a: L3('land with water and corn', 'पानी और अन्न वाली भूमि', 'પાણી અને ધાન્યવાળી જમીન'),
  g: 't'
}, {
  k: ['dwi'],
  f: L3('a man with scales', 'तराज़ू लिए पुरुष', 'ત્રાજવા સાથે પુરુષ'),
  c: L3('black', 'काला', 'કાળો'),
  a: L3('merchant\'s house', 'व्यापारी का घर', 'વેપારીનું ઘર'),
  g: 'r'
}, {
  k: ['keet'],
  f: L3('a scorpion', 'बिच्छू', 'વીંછી'),
  c: L3('gold', 'सोने जैसा', 'સોનેરી'),
  a: L3('hole', 'बिल', 'દર')
}, {
  k: ['dwi', 'chatu'],
  f: L3('an archer whose hind part is a horse', 'धनुर्धर, पीछे का भाग घोड़े का', 'ધનુર્ધર, પાછળનો ભાગ ઘોડાનો'),
  c: L3('tawny', 'पीला-भूरा', 'પીળો-ભૂરો'),
  a: L3('king\'s residence', 'राजा का निवास', 'રાજાનું નિવાસ'),
  g: 's',
  n: L3(
    'front half two-footed, hind half four-footed',
    'आगे का आधा द्विपद, पीछे का आधा चतुष्पद',
    'આગળનો અડધો દ્વિપદ, પાછળનો ચતુષ્પદ'
  )
}, {
  k: ['chatu', 'jal'],
  f: L3('a makara with a deer\'s face', 'हिरण के मुख वाला मकर', 'હરણના મુખવાળો મકર'),
  c: L3('mottled', 'धब्बेदार', 'ટપકાંવાળો'),
  a: L3('watery forest', 'पानी वाला वन', 'પાણીવાળું વન'),
  g: 't',
  n: L3(
    'first half four-footed, second half water-dweller',
    'पहला आधा चतुष्पद, दूसरा आधा जलचर',
    'પહેલો અડધો ચતુષ્પદ, બીજો જળચર'
  )
}, {
  k: ['dwi'],
  f: L3('a man with a water pot', 'घड़ा लिए पुरुष', 'ઘડો લીધેલો પુરુષ'),
  c: L3('brown', 'भूरा', 'ભૂરો'),
  a: L3('potters\' place', 'कुम्हार का स्थान', 'કુંભારનું સ્થાન'),
  g: 't'
}, {
  k: ['jal'],
  f: L3('two fishes, mouth to tail', 'दो मछलियाँ, मुख से पूँछ मिली हुई', 'બે માછલી, મુખથી પૂંછડી'),
  c: L3('clear', 'निर्मल', 'નિર્મળ'),
  a: L3('water', 'जल', 'જળ'),
  g: 's'
}];

const GUNA = { s: L3('sattva', 'सत्त्व', 'સત્ત્વ'), r: L3('rajas', 'रजस्', 'રજસ્'), t: L3('tamas', 'तमस्', 'તમસ્') };

const isNight = s => [1, 2, 3, 4, 9, 10].includes(s), RISE = s => s === 12 ? L3('rises both ways', 'उभयोदय', 'ઉભયોદય') : [1, 2, 4, 9, 10].includes(s) ? L3('rises back first', 'पृष्ठोदय', 'પૃષ્ઠોદય') : L3('rises head first', 'शीर्षोदय', 'શીર્ષોદય');

const DIRN = [
  L3('East', 'पूर्व', 'પૂર્વ'),
  L3('South', 'दक्षिण', 'દક્ષિણ'),
  L3('West', 'पश्चिम', 'પશ્ચિમ'),
  L3('North', 'उत्तर', 'ઉત્તર')
];

/* grahas: element BPHS 3.20 · guna 3.22 · what it stands for 3.12–13 · why it is drawn this way (our own choice) */
const GX = {
  Sun: {
    g: 's',
    m: L3('the soul', 'आत्मा', 'આત્મા'),
    w: L3(
      'A boiling surface, flames at the edge and light flying out, as on the real Sun. Copper red is its colour in the book.',
      'उबलती सतह, किनारे पर लपटें और उड़ता प्रकाश, जैसे असली सूर्य पर। ताँबे जैसा लाल रंग किताब से।',
      'ઊકળતી સપાટી, કિનારે જ્વાળાઓ અને ઊડતો પ્રકાશ, જેવું અસલી સૂર્ય પર છે. તાંબા જેવો લાલ રંગ પુસ્તકમાંથી.'
    )
  },

  Moon: {
    g: 's',
    m: L3('the mind', 'मन', 'મન'),
    w: L3(
      'The dark seas stand at their real places and the lit part is the real phase of this moment. The ring and the falling dew are our picture of its cool, watery nature.',
      'काले मैदान अपनी असली जगह पर हैं और उजला हिस्सा इसी क्षण की असली कला है। घेरा और गिरती ओस इसके शीतल, जलीय स्वभाव का हमारा चित्र है।',
      'કાળાં મેદાનો તેમની અસલી જગ્યાએ છે અને ઉજળો ભાગ આ જ ક્ષણની અસલી કળા છે. વલય અને પડતું ઝાકળ તેના શીતળ, જળમય સ્વભાવનું અમારું ચિત્ર છે.'
    )
  },

  Mars: {
    t: L3('fire', 'अग्नि', 'અગ્નિ'),
    g: 't',
    m: L3('strength', 'बल', 'બળ'),
    w: L3(
      'Red dust storms run over it as on the real Mars; the embers show its fire element.',
      'असली मंगल जैसी लाल धूल की आँधियाँ; उड़ते अंगारे इसका अग्नि तत्व दिखाते हैं।',
      'અસલી મંગળ જેવી લાલ ધૂળની આંધીઓ; ઊડતા અંગારા તેનું અગ્નિ તત્ત્વ બતાવે છે.'
    )
  },

  Mercury: {
    t: L3('earth', 'पृथ्वी', 'પૃથ્વી'),
    g: 'r',
    m: L3('speech', 'वाणी', 'વાણી'),
    w: L3(
      'The real, cratered Mercury; the green lights that race and turn back show the quick mind. Grass green is its colour in the book.',
      'गड्ढों वाला असली बुध; दौड़ती और पलटती हरी रोशनियाँ तेज़ बुद्धि दिखाती हैं। दूब जैसा हरा रंग किताब से।',
      'ખાડાવાળો અસલી બુધ; દોડતી અને પાછી ફરતી લીલી રોશની ઝડપી બુદ્ધિ બતાવે છે. દૂર્વા જેવો લીલો રંગ પુસ્તકમાંથી.'
    )
  },

  Jupiter: {
    t: L3('ether', 'आकाश', 'આકાશ'),
    g: 's',
    m: L3('knowledge and happiness', 'ज्ञान और सुख', 'જ્ઞાન અને સુખ'),
    w: L3(
      'Cloud bands stream in opposite directions, the red storm turns, and the four big moons keep their true pace to each other. The golden rays show knowledge.',
      'बादलों की पट्टियाँ उल्टी दिशाओं में बहती हैं, लाल तूफ़ान घूमता है और चार बड़े चाँद अपनी सही अनुपात वाली चाल से चलते हैं। सुनहरी किरणें ज्ञान दिखाती हैं।',
      'વાદળોના પટ્ટા ઊલટી દિશાઓમાં વહે છે, લાલ તોફાન ફરે છે અને ચાર મોટા ચંદ્રો એકબીજા સાથેની સાચી ગતિથી ચાલે છે. સોનેરી કિરણો જ્ઞાન બતાવે છે.'
    )
  },

  Venus: {
    t: L3('water', 'जल', 'જળ'),
    g: 'r',
    m: L3('desire and love', 'काम और प्रेम', 'કામ અને પ્રેમ'),
    w: L3(
      'Thick bright clouds as on the real Venus, with its real phase. The rainbow sheen is its "variegated" colour from the book, the petals are ours.',
      'असली शुक्र जैसे घने चमकीले बादल और असली कला। इंद्रधनुषी चमक किताब का "चित्र" (रंग-बिरंगा) रंग है, पंखुड़ियाँ हमारी कल्पना।',
      'અસલી શુક્ર જેવાં ઘટ્ટ ચમકતાં વાદળ અને અસલી કળા. મેઘધનુષી ચમક પુસ્તકનો "ચિત્ર" (રંગબેરંગી) રંગ છે, પાંખડીઓ અમારી કલ્પના.'
    )
  },

  Saturn: {
    t: L3('air', 'वायु', 'વાયુ'),
    g: 't',
    m: L3('sorrow', 'दुःख', 'દુઃખ'),
    w: L3(
      'The rings have the true tilt of this day, with shadow and grains that go round. The dark blue light is for Shani, the slow one.',
      'छल्लों का झुकाव इसी दिन का असली झुकाव है, छाया और घूमते कणों के साथ। गहरी नीली रोशनी मन्द गति वाले शनि के लिए।',
      'વલયોનો ઝોક આ જ દિવસનો અસલી ઝોક છે, છાયા અને ફરતા કણો સાથે. ઘેરો વાદળી પ્રકાશ મંદ ગતિવાળા શનિ માટે.'
    )
  },

  Rahu: {
    m: L3('shadow', 'छाया', 'છાયા'),
    w: L3(
      'No body: the point where the Moon\'s path crosses the Sun\'s path upwards. Eclipses happen here, so it is drawn as an eclipse with smoky, blue swirls (smoky and blue in BPHS 3.30).',
      'कोई पिंड नहीं: वह बिंदु जहाँ चन्द्र का पथ सूर्य के पथ को काटकर ऊपर जाता है। ग्रहण यहीं होता है, इसलिए ग्रहण और धुएँ का नीला भँवर (BPHS 3.30 में धूम्र और नीला)।',
      'કોઈ પિંડ નથી: એ બિંદુ જ્યાં ચંદ્રનો પથ સૂર્યના પથને કાપીને ઉપર જાય છે. ગ્રહણ અહીં જ થાય છે, તેથી ગ્રહણ અને ધુમાડાનું વાદળી વમળ (BPHS 3.30 માં ધૂમ્ર અને નીલો).'
    )
  },

  Ketu: {
    m: L3('shadow', 'छाया', 'છાયા'),
    w: L3(
      'No body: the opposite crossing point. In Brihat Jataka 2.3 its name is Shikhi, the crested one, so it carries a banner of smoke and fire.',
      'कोई पिंड नहीं: सामने वाला कटान-बिंदु। बृहज्जातक 2.3 में इसका नाम शिखी (शिखा वाला) है, इसलिए धुएँ और आग की ध्वजा।',
      'કોઈ પિંડ નથી: સામેનું છેદબિંદુ. બૃહજ્જાતક 2.3 માં તેનું નામ શિખી (શિખાવાળો) છે, તેથી ધુમાડા અને અગ્નિની ધજા.'
    )
  }
};

/* the deva forms: Matsya Purana 94.1-8, in our own words; the number is the verse. DVN = place in the sheet of nine */
const DVN = { Sun: 0, Moon: 1, Mars: 2, Mercury: 3, Jupiter: 4, Venus: 5, Saturn: 6, Rahu: 7, Ketu: 8 };

[[
  'Sun',
  '94.1',
  'Seated on a lotus, two arms, a lotus in each hand, a chariot with seven horses.',
  'कमल का आसन, दो भुजाएँ, दोनों हाथों में कमल, सात घोड़ों का रथ।',
  'કમળનું આસન, બે ભુજા, બંને હાથમાં કમળ, સાત ઘોડાનો રથ.'
], [
  'Moon',
  '94.2',
  'White, in white cloth, two arms: a mace and the boon-giving hand; a chariot with white horses.',
  'गौर वर्ण, सफ़ेद वस्त्र, दो भुजाएँ: गदा और वर देता हाथ; सफ़ेद घोड़ों का रथ।',
  'ગૌર વર્ણ, સફેદ વસ્ત્ર, બે ભુજા: ગદા અને વર આપતો હાથ; સફેદ ઘોડાનો રથ.'
], [
  'Mars',
  '94.3',
  'Red garland and cloth, four arms: spear, trident, mace and the boon-giving hand.',
  'लाल माला और वस्त्र, चार भुजाएँ: शक्ति, त्रिशूल, गदा और वर देता हाथ।',
  'લાલ માળા અને વસ્ત્ર, ચાર ભુજા: શક્તિ, ત્રિશૂળ, ગદા અને વર આપતો હાથ.'
], [
  'Mercury',
  '94.4',
  'Yellow garland and cloth, four arms: sword, shield, mace and the boon-giving hand; he rides a lion.',
  'पीली माला और वस्त्र, चार भुजाएँ: तलवार, ढाल, गदा और वर देता हाथ; सिंह की सवारी।',
  'પીળી માળા અને વસ્ત્ર, ચાર ભુજા: તલવાર, ઢાલ, ગદા અને વર આપતો હાથ; સિંહની સવારી.'
], [
  'Jupiter',
  '94.5',
  'Guru of the devas: yellow, four arms: staff, rosary, water pot and the boon-giving hand.',
  'देवों के गुरु: पीला वर्ण, चार भुजाएँ: दण्ड, रुद्राक्ष-माला, कमण्डलु और वर देता हाथ।',
  'દેવોના ગુરુ: પીળો વર્ણ, ચાર ભુજા: દંડ, રુદ્રાક્ષની માળા, કમંડળ અને વર આપતો હાથ.'
], [
  'Venus',
  '94.5',
  'Guru of the daityas: white, four arms: staff, rosary, water pot and the boon-giving hand.',
  'दैत्यों के गुरु: सफ़ेद वर्ण, चार भुजाएँ: दण्ड, रुद्राक्ष-माला, कमण्डलु और वर देता हाथ।',
  'દૈત્યોના ગુરુ: સફેદ વર્ણ, ચાર ભુજા: દંડ, રુદ્રાક્ષની માળા, કમંડળ અને વર આપતો હાથ.'
], [
  'Saturn',
  '94.6',
  'Dark blue like a sapphire, he rides a vulture; bow, arrow, trident and the boon-giving hand.',
  'नीलम जैसी कान्ति, गीध की सवारी; धनुष, बाण, त्रिशूल और वर देता हाथ।',
  'નીલમ જેવી કાંતિ, ગીધની સવારી; ધનુષ, બાણ, ત્રિશૂળ અને વર આપતો હાથ.'
], [
  'Rahu',
  '94.7',
  'A fierce face; sword, shield, trident and the boon-giving hand; on a blue lion-throne.',
  'भयंकर मुख; तलवार, ढाल, त्रिशूल और वर देता हाथ; नीला सिंहासन।',
  'ભયંકર મુખ; તલવાર, ઢાલ, ત્રિશૂળ અને વર આપતો હાથ; નીલું સિંહાસન.'
], [
  'Ketu',
  '94.8',
  'Smoke-coloured, a distorted face, two arms: a mace and the boon-giving hand; on a vulture.',
  'धुएँ जैसा वर्ण, विकृत मुख, दो भुजाएँ: गदा और वर देता हाथ; गीध का आसन।',
  'ધુમાડા જેવો વર્ણ, વિકૃત મુખ, બે ભુજા: ગદા અને વર આપતો હાથ; ગીધનું આસન.'
]].forEach(([p, n, e, h, g]) => {
  GX[p].v = L3(e, h, g);
  GX[p].vn = n;
});

/* groups one can light up on the wheel */
const GROUPS = [{
  t: L3('What it is made of', 'तत्व', 'તત્ત્વ'),
  src: L3(
    'BPHS 4.6–24; for Simha, Kanya, Tula and Vrishchika by tradition from the trines',
    'बृहत् पाराशर 4.6–24; सिंह, कन्या, तुला, वृश्चिक में त्रिकोण की परंपरा से',
    'બૃહત્ પારાશર 4.6–24; સિંહ, કન્યા, તુલા, વૃશ્ચિકમાં ત્રિકોણની પરંપરાથી'
  ),

  o: [0, 1, 2, 3].map(i => ({
    n: TV[i],
    f: s => EL(s) === i,
    d: [
      L3('Flames rise in the panel.', 'पट्टी में लपटें उठती हैं।', 'પટ્ટીમાં જ્વાળાઓ ઊઠે છે.'),
      L3('Layers of land, almost still.', 'ज़मीन की परतें, लगभग ठहरी हुई।', 'જમીનનાં પડ, લગભગ સ્થિર.'),
      L3('Streams of wind run through.', 'हवा की धाराएँ दौड़ती हैं।', 'હવાની ધારાઓ દોડે છે.'),
      L3('Ripples of water.', 'पानी की लहरें।', 'પાણીની લહેરો.')
    ][i]
  }))
}, {
  t: L3('How it moves', 'चाल', 'ચાલ'),
  src: L3('Brihat Jataka 1.11', 'बृहज्जातक 1.11', 'બૃહજ્જાતક 1.11'),
  o: [0, 1, 2].map(i => ({
    n: MOV[i],
    f: s => MV(s) === i,
    d: [L3(
      'The pattern moves on and the figure walks.',
      'लहर आगे चलती है और आकृति कदम रखती है।',
      'લહેર આગળ ચાલે છે અને આકૃતિ ડગલાં ભરે છે.'
    ), L3('It stays in its place.', 'अपनी जगह टिकी रहती है।', 'પોતાની જગ્યાએ ટકી રહે છે.'), L3('It sways to and fro.', 'इधर-उधर झूलती है।', 'આમતેમ ઝૂલે છે.')][i]
  }))
}, {
  t: L3('Kind of body', 'शरीर', 'શરીર'),
  src: L3('Phaladeepika 1.7', 'फलदीपिका 1.7', 'ફલદીપિકા 1.7'),
  o: ['jal', 'dwi', 'chatu', 'keet'].map(k => ({
    n: KN[k],
    f: s => RX[s].k.includes(k),
    d: {
      jal: L3('Karka, Meena and the second half of Makara.', 'कर्क, मीन और मकर का दूसरा आधा।', 'કર્ક, મીન અને મકરનો બીજો અડધો ભાગ.'),
      dwi: L3('Human forms; of Dhanu the front half.', 'मनुष्य-रूप; धनु का आगे का आधा।', 'મનુષ્યરૂપ; ધનનો આગળનો અડધો ભાગ.'),
      chatu: L3(
        'Four-footed; of Dhanu the hind half, of Makara the first.',
        'चार पैर वाली; धनु का पीछे का और मकर का पहला आधा।',
        'ચાર પગવાળી; ધનનો પાછળનો અને મકરનો પહેલો અડધો ભાગ.'
      ),

      keet: L3('Only Vrishchika.', 'केवल वृश्चिक।', 'ફક્ત વૃશ્ચિક.')
    }[k]
  }))
}, {
  t: L3('When it is strong', 'बल', 'બળ'),
  src: L3('Brihat Jataka 1.10', 'बृहज्जातक 1.10', 'બૃહજ્જાતક 1.10'),
  o: [{
    n: L3('by day', 'दिन में', 'દિવસે'),
    f: s => !isNight(s),
    d: L3('Strong by day.', 'दिन में बली।', 'દિવસે બળવાન.')
  }, {
    n: L3('by night', 'रात में', 'રાત્રે'),
    f: isNight,
    d: L3('Strong by night.', 'रात में बली।', 'રાત્રે બળવાન.')
  }]
}, {
  t: L3('Houses', 'भाव', 'ભાવ'),
  src: L3('Phaladeepika 1.17–18', 'फलदीपिका 1.17–18', 'ફલદીપિકા 1.17–18'),
  o: [{
    n: L3('kendra', 'केन्द्र', 'કેન્દ્ર'),
    h: [1, 4, 7, 10],
    d: L3('1, 4, 7, 10: the pillars of the chart.', '1, 4, 7, 10: कुंडली के खंभे।', '1, 4, 7, 10: કુંડળીના થાંભલા.')
  }, {
    n: L3('trikona', 'त्रिकोण', 'ત્રિકોણ'),
    h: [1, 5, 9],
    d: L3(
      '5 and 9 (with the lagna): the auspicious triangle.',
      '5 और 9 (लग्न के साथ): शुभ त्रिकोण।',
      '5 અને 9 (લગ્ન સાથે): શુભ ત્રિકોણ.'
    )
  }, {
    n: L3('upachaya', 'उपचय', 'ઉપચય'),
    h: [3, 6, 10, 11],
    d: L3('3, 6, 10, 11: they grow with time.', '3, 6, 10, 11: समय के साथ बढ़ने वाले।', '3, 6, 10, 11: સમય સાથે વધનારા.')
  }, {
    n: L3('dusthana', 'दुःस्थान', 'દુઃસ્થાન'),
    h: [6, 8, 12],
    d: L3('6, 8, 12: the difficult houses.', '6, 8, 12: कठिन भाव।', '6, 8, 12: કઠિન ભાવ.')
  }]
}, /* q: chooses among the 27 nakshatras instead of the signs */
{
  t: L3('Nakshatras: nature', 'नक्षत्र: स्वभाव', 'નક્ષત્ર: સ્વભાવ'),
  src: L3('Muhurta Chintamani 2.2–8', 'मुहूर्त चिन्तामणि 2.2–8', 'મુહૂર્ત ચિંતામણિ 2.2–8'),
  o: NKV.map((v, i) => ({
    n: v.n,
    q: n => NKD[n].v === i,
    d: L3(`${v.e.en}: ${v.w.en}. ${v.m.en}`, `${v.e.hi}: ${v.w.hi}। ${v.m.hi}`, `${v.e.gu}: ${v.w.gu}. ${v.m.gu}`)
  }))
}, {
  t: L3('Nakshatras: gana', 'नक्षत्र: गण', 'નક્ષત્ર: ગણ'),
  src: L3(
    'Muhurta Chintamani, ch. 2, table of nakshatras',
    'मुहूर्त चिन्तामणि, अध्याय 2, नक्षत्र-चक्र',
    'મુહૂર્ત ચિંતામણિ, અધ્યાય 2, નક્ષત્ર-ચક્ર'
  ),

  o: NKG.map((g, i) => ({
    n: g,
    q: n => NKD[n].g === i,
    d: L3('Nine nakshatras belong to it.', 'इसमें नौ नक्षत्र हैं।', 'એમાં નવ નક્ષત્ર છે.')
  }))
}];
