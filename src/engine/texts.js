/* ═══════════════════════════════════════════════════════════════
   Short texts of the panels, in our own words.
   rashi: b = part of the body, d = nature · bhava: k = what the house
   stands for, d = how to read it · graha: d = what it does
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const REF = {
  rashi: [{
    'b': { 'en': 'head', 'hi': 'सिर', 'gu': 'માથું' },
    'd': {
      'en': 'Pioneering, direct, quick to start; needs patience to finish.',
      'hi': 'अग्रणी, सीधा, तुरंत आरंभ करने वाला; पूरा करने के लिए धैर्य चाहिए।',
      'gu': 'અગ્રણી, સીધો, તરત શરૂ કરનાર; પૂરું કરવા માટે ધીરજ જોઈએ.'
    }
  }, {
    'b': { 'en': 'face, throat', 'hi': 'मुख, कंठ', 'gu': 'મુખ, કંઠ' },
    'd': {
      'en': 'Steady, sensual, loyal, builds wealth slowly; can be stubborn.',
      'hi': 'स्थिर, सौंदर्य-प्रिय, निष्ठावान, धीरे-धीरे धन बनाने वाला; कभी हठी।',
      'gu': 'સ્થિર, સૌંદર્યપ્રિય, નિષ્ઠાવાન, ધીમે ધીમે ધન બનાવનાર; ક્યારેક હઠીલો.'
    }
  }, {
    'b': { 'en': 'shoulders, arms, lungs', 'hi': 'कंधे, भुजाएँ, फेफड़े', 'gu': 'ખભા, હાથ, ફેફસાં' },
    'd': {
      'en': 'Curious, communicative, versatile; mind runs in two directions.',
      'hi': 'जिज्ञासु, संवाद-कुशल, बहुमुखी; मन दो दिशाओं में चलता है।',
      'gu': 'જિજ્ઞાસુ, વાતચીતમાં કુશળ, બહુમુખી; મન બે દિશામાં ચાલે છે.'
    }
  }, {
    'b': { 'en': 'chest, heart, breasts', 'hi': 'छाती, हृदय, स्तन', 'gu': 'છાતી, હૃદય' },
    'd': {
      'en': 'Caring, protective, emotional, attached to home and mother.',
      'hi': 'देखभाल करने वाला, रक्षक, भावुक, घर व माता से जुड़ा।',
      'gu': 'સંભાળ રાખનાર, રક્ષક, ભાવુક, ઘર અને માતા સાથે જોડાયેલો.'
    }
  }, {
    'b': { 'en': 'stomach, upper back', 'hi': 'उदर, पीठ', 'gu': 'ઉદર, પીઠ' },
    'd': {
      'en': 'Dignified, generous, likes to lead and be seen; proud.',
      'hi': 'गरिमामय, उदार, नेतृत्व व मान पसंद; स्वाभिमानी।',
      'gu': 'ગરિમામય, ઉદાર, નેતૃત્વ અને માન પસંદ; સ્વાભિમાની.'
    }
  }, {
    'b': { 'en': 'intestines, waist', 'hi': 'आँतें, कमर', 'gu': 'આંતરડાં, કમર' },
    'd': {
      'en': 'Analytical, precise, service-minded; worries about details.',
      'hi': 'विश्लेषक, सटीक, सेवा-भावी; छोटी बातों की चिंता।',
      'gu': 'વિશ્લેષક, ચોક્કસ, સેવાભાવી; નાની વાતોની ચિંતા.'
    }
  }, {
    'b': { 'en': 'lower abdomen, kidneys', 'hi': 'पेड़ू, गुर्दे', 'gu': 'પેડુ, કિડની' },
    'd': {
      'en': 'Balanced, fair, social, seeks partnership and harmony.',
      'hi': 'संतुलित, न्यायप्रिय, सामाजिक, साझेदारी व सामंजस्य चाहने वाला।',
      'gu': 'સંતુલિત, ન્યાયપ્રિય, સામાજિક, ભાગીદારી અને સંવાદિતા ઇચ્છનાર.'
    }
  }, {
    'b': { 'en': 'reproductive organs', 'hi': 'गुप्तांग', 'gu': 'ગુપ્તાંગ' },
    'd': {
      'en': 'Intense, private, deep, transformative; loyal and hard to read.',
      'hi': 'तीव्र, गोपनीय, गहरा, रूपांतरकारी; निष्ठावान व रहस्यमय।',
      'gu': 'તીવ્ર, ગુપ્ત, ઊંડો, રૂપાંતર કરનાર; નિષ્ઠાવાન અને રહસ્યમય.'
    }
  }, {
    'b': { 'en': 'hips, thighs', 'hi': 'कूल्हे, जाँघें', 'gu': 'કૂલા, જાંઘ' },
    'd': {
      'en': 'Principled, optimistic, religious, loves teaching and travel.',
      'hi': 'सिद्धांतवादी, आशावादी, धार्मिक, शिक्षण व यात्रा-प्रिय।',
      'gu': 'સિદ્ધાંતવાદી, આશાવાદી, ધાર્મિક, શિક્ષણ અને પ્રવાસનો શોખીન.'
    }
  }, {
    'b': { 'en': 'knees', 'hi': 'घुटने', 'gu': 'ઘૂંટણ' },
    'd': {
      'en': 'Practical, ambitious, disciplined, builds structures that last.',
      'hi': 'व्यावहारिक, महत्त्वाकांक्षी, अनुशासित, टिकाऊ ढाँचे बनाने वाला।',
      'gu': 'વ્યવહારુ, મહત્ત્વાકાંક્ષી, શિસ્તબદ્ધ, ટકાઉ માળખું બનાવનાર.'
    }
  }, {
    'b': { 'en': 'calves, ankles', 'hi': 'पिंडली, टखने', 'gu': 'પિંડી, ઘૂંટી' },
    'd': {
      'en': 'Humanitarian, original, detached, works for the group.',
      'hi': 'मानवतावादी, मौलिक, निर्लिप्त, समूह के लिए काम करने वाला।',
      'gu': 'માનવતાવાદી, મૌલિક, નિર્લિપ્ત, સમૂહ માટે કામ કરનાર.'
    }
  }, {
    'b': { 'en': 'feet', 'hi': 'पैर', 'gu': 'પગ' },
    'd': {
      'en': 'Compassionate, intuitive, devotional, imaginative; easily influenced.',
      'hi': 'करुणामय, अंतर्ज्ञानी, भक्तिमय, कल्पनाशील; शीघ्र प्रभावित होने वाला।',
      'gu': 'કરુણામય, અંતઃપ્રેરણાવાળો, ભક્તિમય, કલ્પનાશીલ; જલદી પ્રભાવિત થનાર.'
    }
  }],

  bhava: [{
    'k': {
      'en': 'Body, health, personality, appearance, the head, overall direction of life',
      'hi': 'शरीर, स्वास्थ्य, व्यक्तित्व, रूप, सिर, जीवन की समग्र दिशा',
      'gu': 'શરીર, સ્વાસ્થ્ય, વ્યક્તિત્વ, રૂપ, માથું, જીવનની સમગ્ર દિશા'
    },

    'd': {
      'en': 'The lagna is the self. Read its sign, its lord\'s placement and any planets in it first — everything else in the chart is experienced through this lens.',
      'hi': 'लग्न = स्वयं। सबसे पहले इसकी राशि, स्वामी की स्थिति और इसमें बैठे ग्रह पढ़ें — कुंडली की हर बात इसी दृष्टि से अनुभव होती है।',
      'gu': 'લગ્ન એટલે પોતે. સૌથી પહેલાં તેની રાશિ, સ્વામીની સ્થિતિ અને તેમાં બેઠેલા ગ્રહ વાંચો; કુંડળીની દરેક વાત આ જ દૃષ્ટિથી અનુભવાય છે.'
    }
  }, {
    'k': {
      'en': 'Wealth and savings, family, speech, food, face and right eye, early schooling',
      'hi': 'धन व बचत, कुटुम्ब, वाणी, भोजन, मुख व दाहिनी आँख, प्रारंभिक शिक्षा',
      'gu': 'ધન અને બચત, કુટુંબ, વાણી, ભોજન, મુખ અને જમણી આંખ, શરૂઆતનું શિક્ષણ'
    },

    'd': {
      'en': 'What you accumulate and how you speak. Benefics here sweeten speech and grow savings; it is also a maraka house.',
      'hi': 'आप क्या संचित करते हैं और कैसे बोलते हैं। शुभ ग्रह यहाँ वाणी मधुर व बचत बढ़ाते हैं; यह मारक भाव भी है।',
      'gu': 'તમે શું એકઠું કરો છો અને કેવી રીતે બોલો છો. શુભ ગ્રહ અહીં વાણી મીઠી કરે છે અને બચત વધારે છે; આ મારક ભાવ પણ છે.'
    }
  }, {
    'k': {
      'en': 'Courage, effort, younger siblings, skills with the hands, writing and media, short journeys',
      'hi': 'साहस, प्रयास, छोटे भाई-बहन, हस्त-कौशल, लेखन व माध्यम, छोटी यात्राएँ',
      'gu': 'સાહસ, પ્રયત્ન, નાનાં ભાઈ-બહેન, હાથની આવડત, લેખન અને માધ્યમ, ટૂંકા પ્રવાસ'
    },

    'd': {
      'en': 'Your own initiative. An upachaya — it grows with practice; malefics here give grit.',
      'hi': 'आपकी अपनी पहल। उपचय भाव — अभ्यास से बढ़ता है; पाप-ग्रह यहाँ जुझारूपन देते हैं।',
      'gu': 'તમારી પોતાની પહેલ. ઉપચય ભાવ, અભ્યાસથી વધે છે; પાપ ગ્રહ અહીં લડવાની તાકાત આપે છે.'
    }
  }, {
    'k': {
      'en': 'Mother, home, land and vehicles, inner peace, schooling, the heart and chest',
      'hi': 'माता, घर, भूमि व वाहन, मन की शांति, शिक्षा, हृदय व छाती',
      'gu': 'માતા, ઘર, જમીન અને વાહન, મનની શાંતિ, શિક્ષણ, હૃદય અને છાતી'
    },

    'd': {
      'en': 'The root of happiness (sukha). A strong 4th means a settled mind and a home you can return to.',
      'hi': 'सुख का मूल। बलवान चौथा भाव = स्थिर मन और लौटने योग्य घर।',
      'gu': 'સુખનું મૂળ. બળવાન ચોથો ભાવ એટલે સ્થિર મન અને પાછા ફરવા જેવું ઘર.'
    }
  }, {
    'k': {
      'en': 'Intelligence, children, devotion and mantra, creativity, love, past merit (purva punya), speculation',
      'hi': 'बुद्धि, संतान, भक्ति व मंत्र, सृजन, प्रेम, पूर्व-पुण्य, सट्टा',
      'gu': 'બુદ્ધિ, સંતાન, ભક્તિ અને મંત્ર, સર્જન, પ્રેમ, પૂર્વપુણ્ય, સટ્ટો'
    },

    'd': {
      'en': 'A trikona: what you earned in past lives returns here as talent, children and devotion.',
      'hi': 'त्रिकोण: पूर्व-जन्मों का अर्जित पुण्य यहाँ प्रतिभा, संतान व भक्ति के रूप में लौटता है।',
      'gu': 'ત્રિકોણ: પૂર્વજન્મોમાં કમાયેલું પુણ્ય અહીં પ્રતિભા, સંતાન અને ભક્તિ રૂપે પાછું આવે છે.'
    }
  }, {
    'k': {
      'en': 'Illness, debts, enemies and competition, litigation, service, daily work, pets',
      'hi': 'रोग, ऋण, शत्रु व प्रतिस्पर्धा, मुकदमे, सेवा, दैनिक कार्य, पालतू पशु',
      'gu': 'રોગ, ઋણ, શત્રુ અને સ્પર્ધા, મુકદ્દમા, સેવા, રોજનું કામ, પાળેલાં પશુ'
    },

    'd': {
      'en': 'The house of obstacles — and of overcoming them. Malefics here defeat enemies; it rewards disciplined routine and service.',
      'hi': 'बाधाओं का भाव — और उन पर विजय का। पाप-ग्रह यहाँ शत्रुओं को हराते हैं; यह नियमित दिनचर्या व सेवा का फल देता है।',
      'gu': 'અવરોધોનો ભાવ, અને તેમના પર વિજયનો. પાપ ગ્રહ અહીં શત્રુઓને હરાવે છે; નિયમિત દિનચર્યા અને સેવાનું ફળ મળે છે.'
    }
  }, {
    'k': {
      'en': 'Spouse and marriage, business partners, contracts, the public, travel abroad, the lower abdomen',
      'hi': 'जीवनसाथी व विवाह, व्यापारिक साझेदार, अनुबंध, जनता, विदेश-यात्रा, पेड़ू',
      'gu': 'જીવનસાથી અને લગ્ન, વેપારી ભાગીદાર, કરાર, જનતા, વિદેશપ્રવાસ, પેડુ'
    },

    'd': {
      'en': 'The other person. Its sign, lord and occupants describe the spouse and how you meet the world one-to-one.',
      'hi': '"दूसरा" व्यक्ति। इसकी राशि, स्वामी व ग्रह जीवनसाथी और संसार से आमने-सामने मिलने का ढंग बताते हैं।',
      'gu': 'સામેની વ્યક્તિ. તેની રાશિ, સ્વામી અને ગ્રહ જીવનસાથી વિશે અને દુનિયાને સામસામે મળવાની તમારી રીત વિશે કહે છે.'
    }
  }, {
    'k': {
      'en': 'Longevity, sudden events, secrets, research and occult, inheritance and insurance, transformation, chronic illness',
      'hi': 'आयु, अचानक घटनाएँ, रहस्य, शोध व गूढ़ विद्या, विरासत व बीमा, रूपांतरण, दीर्घ रोग',
      'gu': 'આયુષ્ય, અચાનક ઘટનાઓ, રહસ્ય, સંશોધન અને ગૂઢ વિદ્યા, વારસો અને વીમો, રૂપાંતર, લાંબા રોગ'
    },

    'd': {
      'en': 'The hidden depths. Difficult for comfort but excellent for research, investigation and spiritual depth.',
      'hi': 'छिपी गहराइयाँ। सुख के लिए कठिन पर शोध, जाँच व आध्यात्मिक गहराई के लिए उत्तम।',
      'gu': 'છુપાયેલાં ઊંડાણ. સુખ માટે અઘરો, પણ સંશોધન, તપાસ અને આધ્યાત્મિક ઊંડાણ માટે ઉત્તમ.'
    }
  }, {
    'k': {
      'en': 'Fortune, dharma, the guru, the father, pilgrimage, higher learning, long journeys',
      'hi': 'भाग्य, धर्म, गुरु, पिता, तीर्थ, उच्च शिक्षा, लंबी यात्राएँ',
      'gu': 'ભાગ્ય, ધર્મ, ગુરુ, પિતા, તીર્થ, ઉચ્ચ શિક્ષણ, લાંબા પ્રવાસ'
    },

    'd': {
      'en': 'The strongest trikona — grace. Its lord is the most auspicious planet for the chart.',
      'hi': 'सबसे बलवान त्रिकोण — कृपा। इसका स्वामी कुंडली का सबसे शुभ ग्रह।',
      'gu': 'સૌથી બળવાન ત્રિકોણ એટલે કૃપા. તેનો સ્વામી કુંડળીનો સૌથી શુભ ગ્રહ.'
    }
  }, {
    'k': {
      'en': 'Career and work, status, authority, reputation, government, the knees',
      'hi': 'करियर व कार्य, पद, अधिकार, प्रतिष्ठा, शासन, घुटने',
      'gu': 'કારકિર્દી અને કામ, પદ, અધિકાર, પ્રતિષ્ઠા, શાસન, ઘૂંટણ'
    },

    'd': {
      'en': 'What you do in the world. The strongest kendra; planets here shape the profession.',
      'hi': 'संसार में आपका कर्म। सबसे बलवान केंद्र; यहाँ के ग्रह व्यवसाय गढ़ते हैं।',
      'gu': 'દુનિયામાં તમારું કર્મ. સૌથી બળવાન કેન્દ્ર; અહીંના ગ્રહ વ્યવસાય ઘડે છે.'
    }
  }, {
    'k': {
      'en': 'Income and gains, elder siblings, friends and networks, fulfilment of wishes',
      'hi': 'आय व लाभ, बड़े भाई-बहन, मित्र व संपर्क, इच्छापूर्ति',
      'gu': 'આવક અને લાભ, મોટાં ભાઈ-બહેન, મિત્રો અને સંપર્ક, ઇચ્છાપૂર્તિ'
    },

    'd': {
      'en': 'The house of gains: nearly every planet does well here.',
      'hi': 'लाभ का भाव: लगभग हर ग्रह यहाँ अच्छा फल देता है।',
      'gu': 'લાભનો ભાવ: લગભગ દરેક ગ્રહ અહીં સારું ફળ આપે છે.'
    }
  }, {
    'k': {
      'en': 'Expenses and losses, foreign lands, sleep and bed comforts, hospitals, charity, moksha',
      'hi': 'व्यय व हानि, विदेश, नींद व शय्या-सुख, अस्पताल, दान, मोक्ष',
      'gu': 'ખર્ચ અને હાનિ, વિદેશ, ઊંઘ અને શય્યાસુખ, હોસ્પિટલ, દાન, મોક્ષ'
    },

    'd': {
      'en': 'Letting go. Expenses and distance from home, but also charity, retreat and liberation — and a common signature of a life lived abroad.',
      'hi': 'छोड़ना। व्यय व घर से दूरी, पर दान, एकांत व मोक्ष भी — और विदेश में बसे जीवन की सामान्य पहचान।',
      'gu': 'છોડવું. ખર્ચ અને ઘરથી અંતર, પણ દાન, એકાંત અને મોક્ષ પણ; વિદેશમાં વસેલા જીવનની સામાન્ય ઓળખ.'
    }
  }],

  graha: {
    Sun: {
      'd': {
        'en': 'Where the Sun sits, a person seeks recognition and must learn humility. A strong Sun gives confidence and standing; a weak one makes self-worth depend on others\' approval.',
        'hi': 'सूर्य जहाँ बैठता है, वहाँ व्यक्ति मान चाहता है और विनम्रता सीखनी होती है। बलवान सूर्य आत्मविश्वास व प्रतिष्ठा देता है; निर्बल सूर्य आत्म-मूल्य को दूसरों की स्वीकृति पर निर्भर करता है।',
        'gu': 'સૂર્ય જ્યાં બેસે છે, ત્યાં વ્યક્તિ માન ઇચ્છે છે અને નમ્રતા શીખવાની હોય છે. બળવાન સૂર્ય આત્મવિશ્વાસ અને પ્રતિષ્ઠા આપે છે; નિર્બળ સૂર્ય પોતાનું મૂલ્ય બીજાની સ્વીકૃતિ પર આધારિત કરે છે.'
      }
    },

    Moon: {
      'd': {
        'en': 'The Moon is the most personal planet: its sign and nakshatra are how you feel, sleep and recover. A strong, well-placed Moon is emotional resilience; dashas and transits are all counted from it.',
        'hi': 'चन्द्र सबसे निजी ग्रह है: इसकी राशि व नक्षत्र बताते हैं कि आप कैसे महसूस करते, सोते व सँभलते हैं। बलवान चन्द्र = भावनात्मक सहनशक्ति; दशा व गोचर इसी से गिने जाते हैं।',
        'gu': 'ચંદ્ર સૌથી અંગત ગ્રહ છે: તેની રાશિ અને નક્ષત્ર બતાવે છે કે તમે કેવું અનુભવો છો, કેવી ઊંઘ લો છો અને કેવી રીતે સ્વસ્થ થાઓ છો. બળવાન ચંદ્ર એટલે લાગણીની સહનશક્તિ; દશા અને ગોચર તેનાથી જ ગણાય છે.'
      }
    },

    Mars: {
      'd': {
        'en': 'Mars is the engine. Well used it is protection, courage and the will to finish; unchecked it becomes haste and quarrel. Its house shows where you fight and where you must build discipline.',
        'hi': 'मंगल इंजन है। सही उपयोग में रक्षा, साहस और काम पूरा करने की इच्छा-शक्ति; अनियंत्रित हो तो जल्दबाज़ी और कलह। इसका भाव बताता है आप कहाँ संघर्ष करते हैं और कहाँ अनुशासन बनाना है।',
        'gu': 'મંગળ એન્જિન છે. સાચા ઉપયોગમાં રક્ષા, સાહસ અને કામ પૂરું કરવાની ઇચ્છાશક્તિ; કાબૂ ન રહે તો ઉતાવળ અને કલહ. તેનો ભાવ બતાવે છે કે તમે ક્યાં લડો છો અને ક્યાં શિસ્ત કેળવવાની છે.'
      }
    },

    Mercury: {
      'd': {
        'en': 'Mercury is how you think and talk. A strong Mercury gives quick learning, humour and business sense; it is also the planet of adaptability — it becomes what its company makes it.',
        'hi': 'बुध बताता है आप कैसे सोचते-बोलते हैं। बलवान बुध शीघ्र सीखना, विनोद और व्यापार-बुद्धि देता है; यह अनुकूलन का ग्रह है — संगति जैसी, वैसा बुध।',
        'gu': 'બુધ બતાવે છે કે તમે કેવું વિચારો અને બોલો છો. બળવાન બુધ ઝડપથી શીખવું, વિનોદ અને વેપારબુદ્ધિ આપે છે; તે અનુકૂળ થનારો ગ્રહ છે: જેવી સંગત, તેવો બુધ.'
      }
    },

    Jupiter: {
      'd': {
        'en': 'Jupiter protects what it touches: its aspect is the most valued in a chart. Its house shows where grace and good counsel come from; a weak Jupiter asks for a living guru and study.',
        'hi': 'गुरु जिसे छूता है उसकी रक्षा करता है: उसकी दृष्टि कुंडली में सबसे मूल्यवान है। उसका भाव बताता है कृपा व सत्परामर्श कहाँ से आते हैं; निर्बल गुरु जीवित गुरु व स्वाध्याय माँगता है।',
        'gu': 'ગુરુ જેને સ્પર્શે છે તેની રક્ષા કરે છે: તેની દૃષ્ટિ કુંડળીમાં સૌથી મૂલ્યવાન છે. તેનો ભાવ બતાવે છે કે કૃપા અને સારી સલાહ ક્યાંથી આવે છે; નિર્બળ ગુરુ જીવંત ગુરુ અને સ્વાધ્યાય માગે છે.'
      }
    },

    Venus: {
      'd': {
        'en': 'Venus is the art of enjoying life rightly. A strong Venus gives grace, harmony in marriage and good taste; in Pushtimarg its finest use is shringar and raag seva — beauty offered to Thakorji.',
        'hi': 'शुक्र जीवन को सही ढंग से भोगने की कला है। बलवान शुक्र सौम्यता, दाम्पत्य-सामंजस्य व सुरुचि देता है; पुष्टिमार्ग में इसका श्रेष्ठ उपयोग शृंगार व राग-सेवा है — ठाकुरजी को सौंदर्य अर्पण।',
        'gu': 'શુક્ર જીવનને સાચી રીતે માણવાની કળા છે. બળવાન શુક્ર સૌમ્યતા, દાંપત્યમાં મેળ અને સુરુચિ આપે છે; પુષ્ટિમાર્ગમાં તેનો શ્રેષ્ઠ ઉપયોગ શૃંગાર અને રાગસેવા છે, ઠાકોરજીને સૌંદર્યનું અર્પણ.'
      }
    },

    Saturn: {
      'd': {
        'en': 'Saturn gives slowly and permanently. Its house is where results come late but last; it rewards honesty, routine and service to the humble, and punishes shortcuts.',
        'hi': 'शनि धीरे देता है पर स्थायी देता है। उसका भाव वह क्षेत्र है जहाँ फल देर से पर टिकाऊ आते हैं; वह ईमानदारी, नियमितता और विनम्र-जनों की सेवा का फल देता है, शॉर्टकट का दंड।',
        'gu': 'શનિ ધીમે આપે છે પણ કાયમી આપે છે. તેનો ભાવ એ ક્ષેત્ર છે જ્યાં ફળ મોડાં પણ ટકાઉ આવે છે; તે પ્રામાણિકતા, નિયમિતતા અને નાના માણસોની સેવાનું ફળ આપે છે, ટૂંકા રસ્તાનો દંડ.'
      }
    },

    Rahu: {
      'd': {
        'en': 'Rahu magnifies the house it sits in — hunger that pushes you forward, often abroad or into new technology. Grounded by routine and a guru it gives extraordinary rise; ungrounded it scatters.',
        'hi': 'राहु जिस भाव में बैठे उसे बढ़ा-चढ़ाकर दिखाता है — वह भूख जो आगे धकेलती है, प्रायः विदेश या नई तकनीक में। नियम व गुरु से स्थिर हो तो असाधारण उन्नति; अस्थिर हो तो बिखराव।',
        'gu': 'રાહુ જે ભાવમાં બેસે તેને મોટો કરીને બતાવે છે: એ ભૂખ જે આગળ ધકેલે છે, ઘણી વાર વિદેશ કે નવી ટેક્નોલોજીમાં. નિયમ અને ગુરુથી સ્થિર હોય તો અસાધારણ ઉન્નતિ; અસ્થિર હોય તો વિખેરાવ.'
      }
    },

    Ketu: {
      'd': {
        'en': 'Ketu sits where you already know enough from before — so you feel little hunger there. It gives skill without attachment, and turns the mind towards moksha.',
        'hi': 'केतु वहाँ बैठता है जहाँ आप पहले से पर्याप्त जानते हैं — इसलिए वहाँ भूख कम लगती है। यह आसक्ति-रहित कौशल देता है और मन को मोक्ष की ओर मोड़ता है।',
        'gu': 'કેતુ ત્યાં બેસે છે જ્યાં તમે પહેલેથી પૂરતું જાણો છો, એટલે ત્યાં ભૂખ ઓછી લાગે છે. તે આસક્તિ વિનાની આવડત આપે છે અને મનને મોક્ષ તરફ વાળે છે.'
      }
    }
  }
};
