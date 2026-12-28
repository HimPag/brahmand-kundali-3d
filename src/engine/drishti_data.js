/* ═══════════════════════════════════════════════════════════════
   Drishti data: what the books say, and our own short wording of it.

   DR_ASP  full drishti            Brihat Parashara Hora Shastra 26.2–5
   DR_F    good / bad grahas for each lagna           BPHS 34.2–44
   DR_G    [good, bad] results counted for the full drishti of each
           graha on each house: Bharatiya Jyotish (Nemichandra
           Shastri), ch. 3, pp. 246–250 (Ketu = same as Rahu)
           Counted: virtue, learning, respect, money, comfort, livelihood
           = good; illness, loss, sorrow, enmity, bad conduct = bad.
           Not counted: travel, fondness, complexion, marks, number of
           brothers, sisters or children, change of faith.
   DR_TXT  one line per graha and house: the gist of those pages in
           our own words
   DR_PH, DR_DO  the phrases for a transit: our own reading
   ═══════════════════════════════════════════════════════════════ */
'use strict';
const DR_ASP = {
  Sun: [7],
  Moon: [7],
  Mars: [4, 7, 8],
  Mercury: [7],
  Jupiter: [5, 7, 9],
  Venus: [7],
  Saturn: [3, 7, 10],
  Rahu: [5, 7, 9],
  Ketu: [5, 7, 9]
};

/* role of each planet for the rising sign: +1 good … −1 bad */
const DR_F = [null, /* Mesha */
{ Sun: 1, Moon: 0, Mars: .5, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1 }, /* Vrishabha */
{ Sun: 1, Moon: -1, Mars: -1, Mercury: .5, Jupiter: -1, Venus: -1, Saturn: 1 }, /* Mithuna */
{ Sun: -1, Moon: -.5, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: .5 }, /* Karka */
{ Sun: -.5, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1 }, /* Simha */
{ Sun: 1, Moon: -.5, Mars: 1, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1 }, /* Kanya */
{ Sun: 0, Moon: -1, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: 0 }, /* Tula */
{ Sun: -1, Moon: 1, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 0, Saturn: 1 }, /* Vrishchika */
{ Sun: 1, Moon: 1, Mars: 0, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1 }, /* Dhanu */
{ Sun: 1, Moon: 0, Mars: 1, Mercury: 1, Jupiter: 0, Venus: -1, Saturn: -.5 }, /* Makara */
{ Sun: 0, Moon: -1, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: .5 }, /* Kumbha */
{ Sun: -.5, Moon: -1, Mars: -1, Mercury: 0, Jupiter: -1, Venus: 1, Saturn: 1 }, /* Meena */
{ Sun: -1, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1 }];

/* houses 1 … 12 */
const DR_G = {
  Sun: [[7, 1], [4, 2], [6, 1], [3, 1], [3, 2], [0, 5], [2, 4], [0, 5], [1, 1], [2, 1], [6, 1], [1, 2]],
  Moon: [[2, 1], [1, 4], [4, 0], [4, 0], [4, 0], [1, 5], [5, 1], [0, 4], [3, 1], [1, 2], [3, 0], [2, 2]],
  Mars: [[2, 2], [1, 4], [2, 2], [1, 4], [2, 3], [2, 2], [0, 4], [1, 4], [3, 1], [3, 1], [1, 2], [1, 4]],
  Mercury: [[6, 0], [2, 3], [4, 0], [4, 0], [5, 0], [1, 3], [6, 0], [0, 2], [4, 1], [5, 0], [4, 0], [0, 5]],
  Jupiter: [[5, 0], [4, 1], [4, 0], [5, 0], [6, 0], [0, 4], [4, 0], [0, 4], [8, 0], [5, 0], [6, 0], [0, 3]],
  Venus: [[3, 1], [3, 0], [2, 1], [6, 0], [4, 0], [2, 4], [2, 3], [1, 5], [6, 0], [4, 0], [4, 1], [1, 4]],
  Saturn: [[0, 4], [0, 4], [1, 4], [3, 1], [0, 4], [1, 5], [0, 4], [0, 4], [2, 4], [3, 2], [3, 0], [2, 2]],
  Rahu: [[0, 6], [0, 4], [2, 1], [1, 2], [4, 0], [4, 3], [1, 3], [0, 6], [3, 1], [2, 2], [0, 3], [1, 3]]
};

DR_G.Ketu = DR_G.Rahu;

const DR_TXT = {
  Sun: [{
    hi: 'मान, सेवा-भाव और ज्ञान की ओर झुकाव देता है; आँखों का ध्यान रखें।',
    en: 'Gives respect, a serving nature and a pull towards knowledge; take care of the eyes.',
    gu: 'માન, સેવાભાવ અને જ્ઞાન તરફ ઝુકાવ આપે છે; આંખોનું ધ્યાન રાખો.'
  }, {
    hi: 'मेहनत से धन और परिवार का सामान्य सुख देता है; जमा-पूँजी घटने न दें।',
    en: 'Gives money through effort and moderate family comfort; do not let savings drain away.',
    gu: 'મહેનતથી ધન અને પરિવારનું સામાન્ય સુખ આપે છે; બચત ઘટવા ન દો.'
  }, {
    hi: 'साहस, उद्यम और नेतृत्व देता है; बड़े भाई का साथ कम मिल सकता है।',
    en: 'Gives courage, enterprise and leadership; an elder brother’s support may be less.',
    gu: 'સાહસ, ઉદ્યમ અને નેતૃત્વ આપે છે; મોટા ભાઈનો સાથ ઓછો મળી શકે.'
  }, {
    hi: 'माता का सामान्य सुख देता है; वाहन आदि का सुख 22 वर्ष के बाद लिखा है; स्वाभिमान मज़बूत रहता है।',
    en: 'Gives ordinary happiness from the mother; the comfort of vehicles is written after 22; self-respect stays strong.',
    gu: 'માતાનું સામાન્ય સુખ આપે છે; વાહન વગેરેનું સુખ 22 વર્ષ પછી લખ્યું છે; સ્વાભિમાન મજબૂત રહે છે.'
  }, {
    hi: 'विद्या और मंत्र-शास्त्र में रुचि देता है; संतान को लेकर शुरू में चिंता रह सकती है।',
    en: 'Gives learning and an interest in mantra; there can be early worry about children.',
    gu: 'વિદ્યા અને મંત્રશાસ્ત્રમાં રુચિ આપે છે; સંતાન વિશે શરૂઆતમાં ચિંતા રહી શકે.'
  }, {
    hi: 'विरोध, ऋण और आँखों की परेशानी से सावधान करता है; सेहत और हिसाब नियमित रखें।',
    en: 'Warns of opposition, debt and eye trouble; keep health and accounts in order.',
    gu: 'વિરોધ, ઋણ અને આંખોની તકલીફથી સાવધ કરે છે; તબિયત અને હિસાબ નિયમિત રાખો.'
  }, {
    hi: 'व्यापार की क्षमता देता है, पर विवाह और साझेदारी में उग्रता से बचें; सुख जीवन के दूसरे भाग में बढ़ता है।',
    en: 'Gives ability for trade, but avoid a hot temper in marriage and partnership; happiness grows later in life.',
    gu: 'વેપારની ક્ષમતા આપે છે, પણ લગ્ન અને ભાગીદારીમાં ઉગ્રતા ટાળો; સુખ જીવનના બીજા ભાગમાં વધે છે.'
  }, {
    hi: 'सेहत, सच्चाई और आचरण में ढिलाई से सावधान करता है।',
    en: 'Warns against carelessness in health, truthfulness and conduct.',
    gu: 'તબિયત, સચ્ચાઈ અને આચરણમાં ઢીલાશથી સાવધ કરે છે.'
  }, {
    hi: 'धर्म की मर्यादा मानने वाला मन देता है; बड़े भाई का सुख कम हो सकता है।',
    en: 'Gives a mind that respects dharma; happiness from an elder brother may be less.',
    gu: 'ધર્મની મર્યાદા માનનારું મન આપે છે; મોટા ભાઈનું સુખ ઓછું હોઈ શકે.'
  }, {
    hi: 'काम में मान और धन देता है; माता की सेहत का ध्यान रखें।',
    en: 'Gives respect and money through work; look after your mother’s health.',
    gu: 'કામમાં માન અને ધન આપે છે; માતાની તબિયતનું ધ્યાન રાખો.'
  }, {
    hi: 'धन-लाभ, व्यापार में नाम और विद्या देता है; पहली संतान के विषय में सावधानी लिखी है।',
    en: 'Gives gains, a name in trade and learning; the book notes care around the first child.',
    gu: 'ધનલાભ, વેપારમાં નામ અને વિદ્યા આપે છે; પહેલા સંતાન વિશે સાવધાની લખી છે.'
  }, {
    hi: 'यात्रा और शुभ कामों में खर्च कराता है; आँखों का ध्यान रखें।',
    en: 'Brings travel and spending on good causes; take care of the eyes.',
    gu: 'પ્રવાસ અને શુભ કામોમાં ખર્ચ કરાવે છે; આંખોનું ધ્યાન રાખો.'
  }],

  Moon: [{
    hi: 'भाग्य, काम-धंधा और घूमने का शौक देता है; कंजूसी से बचें।',
    en: 'Gives luck, a livelihood and a love of travel; avoid being tight-fisted.',
    gu: 'ભાગ્ય, કામધંધો અને ફરવાનો શોખ આપે છે; કંજૂસીથી બચો.'
  }, {
    hi: 'सामान्य सुख देता है; धन-हानि, पानी और चोट से सावधानी लिखी है।',
    en: 'Gives ordinary happiness; the book advises care over loss of money, water and injuries.',
    gu: 'સામાન્ય સુખ આપે છે; ધનહાનિ, પાણી અને ઈજાથી સાવધાની લખી છે.'
  }, {
    hi: 'धार्मिक, मिलनसार और अच्छी संगति वाला बनाता है; पराक्रम 24 वर्ष के बाद खुलता है।',
    en: 'Makes one devout, friendly and fond of good company; courage opens up after 24.',
    gu: 'ધાર્મિક, મિલનસાર અને સારી સંગતવાળા બનાવે છે; પરાક્રમ 24 વર્ષ પછી ખૂલે છે.'
  }, {
    hi: 'वाहन, मान और माता की सेवा का सुख देता है, ख़ासकर 24 वर्ष के बाद।',
    en: 'Gives vehicles, respect and the joy of serving one’s mother, mostly after 24.',
    gu: 'વાહન, માન અને માતાની સેવાનું સુખ આપે છે, ખાસ કરીને 24 વર્ષ પછી.'
  }, {
    hi: 'व्यवहार-कुशल बुद्धि, कला-प्रेम और संतान का सुख देता है।',
    en: 'Gives practical intelligence, love of art and joy from children.',
    gu: 'વ્યવહારકુશળ બુદ્ધિ, કલાપ્રેમ અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'स्वभाव शांत रखता है, पर रोग, विरोध और ज़्यादा खर्च से सावधान करता है।',
    en: 'Keeps the temperament calm, but warns of illness, opposition and overspending.',
    gu: 'સ્વભાવ શાંત રાખે છે, પણ રોગ, વિરોધ અને વધુ ખર્ચથી સાવધ કરે છે.'
  }, {
    hi: 'सुखी विवाह, सच्चाई और व्यापार से बचत देता है; कंजूसी से बचें।',
    en: 'Gives a happy marriage, truthfulness and savings from trade; avoid miserliness.',
    gu: 'સુખી લગ્ન, સચ્ચાઈ અને વેપારમાંથી બચત આપે છે; કંજૂસીથી બચો.'
  }, {
    hi: 'पैतृक धन, परिवार के मतभेद और आँखों के विषय में सावधानी माँगता है।',
    en: 'Asks for care with inherited money, family differences and the eyes.',
    gu: 'પૈતૃક ધન, પરિવારના મતભેદ અને આંખો વિશે સાવધાની માગે છે.'
  }, {
    hi: 'धर्म, भाग्य और बुद्धि देता है; भाई का साथ कम मिल सकता है।',
    en: 'Gives dharma, fortune and intelligence; a brother’s company may be less.',
    gu: 'ધર્મ, ભાગ્ય અને બુદ્ધિ આપે છે; ભાઈનો સાથ ઓછો મળી શકે.'
  }, {
    hi: 'काम-धंधा देता है, पर चिड़चिड़ापन और पिता से मतभेद की ओर इशारा है।',
    en: 'Gives a livelihood, but points to irritability and differences with the father.',
    gu: 'કામધંધો આપે છે, પણ ચીડિયાપણું અને પિતા સાથે મતભેદ તરફ ઇશારો છે.'
  }, {
    hi: 'लाभ, व्यापार-कुशलता और मित्रों का प्रेम देता है।',
    en: 'Gives gains, business skill and the affection of friends.',
    gu: 'લાભ, વેપારકુશળતા અને મિત્રોનો પ્રેમ આપે છે.'
  }, {
    hi: 'विरोधियों के कारण खर्च और चिंता दिखाता है; मान बना रहता है और अंतिम वर्षों में सुख है।',
    en: 'Shows expense and worry through opponents; respect remains and the later years are happy.',
    gu: 'વિરોધીઓને કારણે ખર્ચ અને ચિંતા બતાવે છે; માન જળવાઈ રહે છે અને છેલ્લાં વર્ષોમાં સુખ છે.'
  }],

  Mars: [{
    hi: 'भूमि से धन और मान देता है; स्वभाव की तेज़ी विवाह पर न उतरने दें।',
    en: 'Gives money from land and respect; do not let a hot temper fall on the marriage.',
    gu: 'જમીનથી ધન અને માન આપે છે; સ્વભાવની તીવ્રતા લગ્નજીવન પર ન ઊતરવા દો.'
  }, {
    hi: 'मेहनती बनाता है, पर धन कम टिकना और परिवार से दूरी लिखी है।',
    en: 'Makes one hardworking, but the book writes thin savings and distance from family.',
    gu: 'મહેનતુ બનાવે છે, પણ ધન ઓછું ટકે અને પરિવારથી અંતર રહે એમ લખ્યું છે.'
  }, {
    hi: 'साहस और भाग्य देता है; भाई-बहन के सुख में कमी हो सकती है।',
    en: 'Gives courage and luck; happiness from siblings may be less.',
    gu: 'સાહસ અને ભાગ્ય આપે છે; ભાઈ-બહેનના સુખમાં કમી હોઈ શકે.'
  }, {
    hi: 'माता-पिता के सुख में कमी और 28 वर्ष तक कठिनाई, फिर सुख लिखा है; मेहनत से जी न चुराएँ।',
    en: 'The book writes less comfort from parents and difficulty until 28, then happiness; do not shirk effort.',
    gu: 'માતા-પિતાના સુખમાં કમી અને 28 વર્ષ સુધી મુશ્કેલી, પછી સુખ લખ્યું છે; મહેનતથી દૂર ન ભાગો.'
  }, {
    hi: 'कई भाषाएँ और विद्या देता है; संतान, सेहत और संयम में सावधानी रखें।',
    en: 'Gives languages and learning; take care over children, health and self-restraint.',
    gu: 'અનેક ભાષાઓ અને વિદ્યા આપે છે; સંતાન, તબિયત અને સંયમમાં સાવધાની રાખો.'
  }, {
    hi: 'विरोधियों पर जीत और यश देता है; रक्त के रोग और मामा-पक्ष का ध्यान रखें।',
    en: 'Gives victory over opponents and fame; watch blood-related health and maternal relatives.',
    gu: 'વિરોધીઓ પર જીત અને યશ આપે છે; લોહીના રોગ અને મોસાળનું ધ્યાન રાખો.'
  }, {
    hi: 'विवाह में संयम और वफ़ादारी की परीक्षा लेता है; नशे से दूर रहें।',
    en: 'Tests restraint and loyalty in marriage; stay away from intoxicants.',
    gu: 'લગ્નમાં સંયમ અને વફાદારીની કસોટી કરે છે; નશાથી દૂર રહો.'
  }, {
    hi: 'ऋण और धन-परिवार की हानि से सावधान करता है; मेहनत से ही रास्ता निकलता है।',
    en: 'Warns of debt and loss of money and family support; hard work is the way through.',
    gu: 'ઋણ અને ધન-પરિવારની હાનિથી સાવધ કરે છે; મહેનતથી જ રસ્તો નીકળે છે.'
  }, {
    hi: 'बुद्धि, धन और पराक्रम देता है; धर्म-कर्म में मन कम लग सकता है।',
    en: 'Gives intelligence, money and courage; interest in religious practice may dip.',
    gu: 'બુદ્ધિ, ધન અને પરાક્રમ આપે છે; ધર્મકર્મમાં મન ઓછું લાગી શકે.'
  }, {
    hi: 'राज्य या बड़े काम से सुख और भाग्य देता है; माता-पिता की सेहत का ध्यान रखें।',
    en: 'Gives comfort and luck through state or large-scale work; mind your parents’ health.',
    gu: 'રાજ્ય અથવા મોટા કામથી સુખ અને ભાગ્ય આપે છે; માતા-પિતાની તબિયતનું ધ્યાન રાખો.'
  }, {
    hi: 'धन देता है; साथ में संतान और परिवार की चिंता लिखी है।',
    en: 'Gives money; worry about children and family is written alongside.',
    gu: 'ધન આપે છે; સાથે સંતાન અને પરિવારની ચિંતા લખી છે.'
  }, {
    hi: 'विरोधियों को दबाता है, पर ग़लत रास्ते, ग़ुस्से और बवासीर जैसे रोग से सावधान करता है।',
    en: 'Puts down opponents, but warns of wrong turns, anger and ailments such as piles.',
    gu: 'વિરોધીઓને દબાવે છે, પણ ખોટા રસ્તા, ગુસ્સા અને હરસ જેવા રોગથી સાવધ કરે છે.'
  }],

  Mercury: [{
    hi: 'गणित, व्यापार और मेलजोल में कुशल बनाता है; प्रतिष्ठा देता है।',
    en: 'Makes one skilled in numbers, trade and dealing with people; gives a good name.',
    gu: 'ગણિત, વેપાર અને મેળમિલાપમાં કુશળ બનાવે છે; પ્રતિષ્ઠા આપે છે.'
  }, {
    hi: 'व्यापार से धन और स्वतंत्र सोच देता है; हठ और परिवार से मतभेद से बचें।',
    en: 'Gives money from trade and independent thinking; avoid stubbornness and family differences.',
    gu: 'વેપારથી ધન અને સ્વતંત્ર વિચાર આપે છે; હઠ અને પરિવાર સાથેના મતભેદથી બચો.'
  }, {
    hi: 'भाग्य, भाई-बहन का सुख और अच्छी संगति देता है।',
    en: 'Gives luck, happiness from siblings and good company.',
    gu: 'ભાગ્ય, ભાઈ-બહેનનું સુખ અને સારી સંગત આપે છે.'
  }, {
    hi: 'भूमि, वाहन, उत्तम बुद्धि और राज्य से लाभ देता है।',
    en: 'Gives land, vehicles, fine intelligence and gains from the state.',
    gu: 'જમીન, વાહન, ઉત્તમ બુદ્ધિ અને રાજ્યથી લાભ આપે છે.'
  }, {
    hi: 'विद्या, हुनर, धन और संतान का सुख देता है।',
    en: 'Gives learning, craft, money and joy from children.',
    gu: 'વિદ્યા, હુન્નર, ધન અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'वात-रोग, विरोध और बेकार खर्च से सावधान करता है; बचत जीवन के अंतिम भाग में बनती है।',
    en: 'Warns of vata ailments, opposition and wasteful spending; savings build up late in life.',
    gu: 'વાતરોગ, વિરોધ અને નકામા ખર્ચથી સાવધ કરે છે; બચત જીવનના છેલ્લા ભાગમાં બને છે.'
  }, {
    hi: 'सुशील जीवनसाथी, चतुराई और व्यापार में दक्षता देता है।',
    en: 'Gives a well-mannered spouse, cleverness and skill in business.',
    gu: 'સુશીલ જીવનસાથી, ચતુરાઈ અને વેપારમાં દક્ષતા આપે છે.'
  }, {
    hi: 'यात्राएँ, मन का दुख और परिवार से मतभेद दिखाता है।',
    en: 'Shows travel, some sorrow and differences in the family.',
    gu: 'પ્રવાસ, મનનું દુઃખ અને પરિવાર સાથે મતભેદ બતાવે છે.'
  }, {
    hi: 'हँसमुख स्वभाव, कमाई और बड़े लोगों से मेल देता है; भाई से मनमुटाव से बचें।',
    en: 'Gives cheerfulness, earnings and contact with the influential; avoid ill-will with a brother.',
    gu: 'હસમુખો સ્વભાવ, કમાણી અને મોટા લોકો સાથે મેળ આપે છે; ભાઈ સાથે મનદુઃખથી બચો.'
  }, {
    hi: 'मान, यश और सुख देता है; काम से कुल का नाम बढ़ता है।',
    en: 'Gives respect, fame and happiness; work raises the family’s name.',
    gu: 'માન, યશ અને સુખ આપે છે; કામથી કુળનું નામ વધે છે.'
  }, {
    hi: 'कमाई, विद्या, कला और संतान का सुख देता है।',
    en: 'Gives earnings, learning, art and joy from children.',
    gu: 'કમાણી, વિદ્યા, કલા અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'झूठ, नशे और बुरी आदतों से दूर रहने की चेतावनी देता है।',
    en: 'Warns to stay away from falsehood, intoxicants and bad habits.',
    gu: 'જૂઠ, નશા અને ખરાબ આદતોથી દૂર રહેવાની ચેતવણી આપે છે.'
  }],

  Jupiter: [{
    hi: 'धर्म, विद्या, यश और अच्छे चरित्र वाला जीवनसाथी देता है।',
    en: 'Gives dharma, learning, fame and a spouse of good character.',
    gu: 'ધર્મ, વિદ્યા, યશ અને સારા ચારિત્ર્યવાળા જીવનસાથી આપે છે.'
  }, {
    hi: 'कमाई, परिवार का सुख और मित्रों में मान देता है; पैतृक धन सँभालकर रखें।',
    en: 'Gives earnings, family life and standing among friends; handle inherited money with care.',
    gu: 'કમાણી, પરિવારનું સુખ અને મિત્રોમાં માન આપે છે; પૈતૃક ધન સાચવીને રાખો.'
  }, {
    hi: 'भाग्य, पराक्रम, भाई-बहन का सुख और अच्छा आचरण देता है।',
    en: 'Gives luck, courage, happiness from siblings and good conduct.',
    gu: 'ભાગ્ય, પરાક્રમ, ભાઈ-બહેનનું સુખ અને સારું આચરણ આપે છે.'
  }, {
    hi: 'विद्या, भूमि, वाहन और माता-पिता का पूरा सुख देता है।',
    en: 'Gives learning, land, vehicles and full happiness from parents.',
    gu: 'વિદ્યા, જમીન, વાહન અને માતા-પિતાનું પૂરું સુખ આપે છે.'
  }, {
    hi: 'विद्या, वाणी, कला, धन और संतान का सुख देता है।',
    en: 'Gives learning, eloquence, art, wealth and joy from children.',
    gu: 'વિદ્યા, વાણી, કલા, ધન અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'रोग, धन-हानि और क्रोध से सावधान करता है; व्यवहार सीधा रखें।',
    en: 'Warns of illness, loss of money and anger; keep your dealings straight.',
    gu: 'રોગ, ધનહાનિ અને ક્રોધથી સાવધ કરે છે; વ્યવહાર સીધો રાખો.'
  }, {
    hi: 'धन, यश, भाग्य और आकर्षक व्यक्तित्व देता है।',
    en: 'Gives wealth, fame, luck and an attractive personality.',
    gu: 'ધન, યશ, ભાગ્ય અને આકર્ષક વ્યક્તિત્વ આપે છે.'
  }, {
    hi: 'राज-भय, चिंता और कष्ट की सावधानी लिखी है; नियम-क़ानून से चलें।',
    en: 'The book writes caution about authorities, worry and hardship; stay within the rules.',
    gu: 'રાજભય, ચિંતા અને કષ્ટની સાવધાની લખી છે; નિયમ-કાયદાથી ચાલો.'
  }, {
    hi: 'भाग्य, शास्त्र-ज्ञान, दान, व्रत और संतान देता है; यहाँ सब फल शुभ लिखे हैं।',
    en: 'Gives luck, knowledge of scripture, charity, vows and children; every result written here is good.',
    gu: 'ભાગ્ય, શાસ્ત્રજ્ઞાન, દાન, વ્રત અને સંતાન આપે છે; અહીં બધાં ફળ શુભ લખ્યાં છે.'
  }, {
    hi: 'मान, सुख, भूमि, संतान और वैभव देता है।',
    en: 'Gives respect, happiness, land, children and prosperity.',
    gu: 'માન, સુખ, જમીન, સંતાન અને વૈભવ આપે છે.'
  }, {
    hi: 'बुद्धि, विद्या, कला, स्नेह और लंबी आयु देता है।',
    en: 'Gives intelligence, learning, art, affection and long life.',
    gu: 'બુદ્ધિ, વિદ્યા, કલા, સ્નેહ અને લાંબું આયુષ્ય આપે છે.'
  }, {
    hi: 'खर्च और मन के दुख से सावधान करता है; पैसे के फ़ैसले सोचकर लें।',
    en: 'Warns of expense and low spirits; think money decisions through.',
    gu: 'ખર્ચ અને મનના દુઃખથી સાવધ કરે છે; પૈસાના નિર્ણય વિચારીને લો.'
  }],

  Venus: [{
    hi: 'सुंदरता, भाग्य और चतुराई देता है; रिश्तों में मर्यादा रखें।',
    en: 'Gives beauty, luck and cleverness; keep propriety in relationships.',
    gu: 'સુંદરતા, ભાગ્ય અને ચતુરાઈ આપે છે; સંબંધોમાં મર્યાદા રાખો.'
  }, {
    hi: 'धन, परिवार का सुख और मेहनत की कमाई देता है।',
    en: 'Gives money, family happiness and earnings by effort.',
    gu: 'ધન, પરિવારનું સુખ અને મહેનતની કમાણી આપે છે.'
  }, {
    hi: 'अधिकार देता है और 25 वर्ष के आसपास भाग्योदय लिखा है; शरीर की शक्ति सँभालें।',
    en: 'Gives authority, with a rise in fortune written around 25; protect your vitality.',
    gu: 'અધિકાર આપે છે અને 25 વર્ષની આસપાસ ભાગ્યોદય લખ્યો છે; શરીરની શક્તિ સાચવો.'
  }, {
    hi: 'सुख, भाग्य, समाज-सेवा और राज्य से जुड़ा काम देता है।',
    en: 'Gives happiness, luck, service to society and work linked to the state.',
    gu: 'સુખ, ભાગ્ય, સમાજસેવા અને રાજ્ય સાથે જોડાયેલું કામ આપે છે.'
  }, {
    hi: 'विद्या, धन, प्रेम और संतान का सुख देता है।',
    en: 'Gives learning, money, love and joy from children.',
    gu: 'વિદ્યા, ધન, પ્રેમ અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'विरोधियों पर जीत देता है; गुप्त रोग, त्वचा और ज़्यादा बोलने से सावधान करता है।',
    en: 'Gives victory over opponents; warns about private ailments, skin and talking too much.',
    gu: 'વિરોધીઓ પર જીત આપે છે; ગુપ્ત રોગ, ત્વચા અને વધુ બોલવાથી સાવધ કરે છે.'
  }, {
    hi: 'सुंदर जीवनसाथी और 25 के बाद स्वतंत्र जीवन देता है; भोग में संयम रखें।',
    en: 'Gives a beautiful spouse and an independent life after 25; be moderate in pleasures.',
    gu: 'સુંદર જીવનસાથી અને 25 પછી સ્વતંત્ર જીવન આપે છે; ભોગમાં સંયમ રાખો.'
  }, {
    hi: 'रोग, धन की तंगी और अकेलेपन से सावधान करता है; साधु-सेवा में मन लगता है।',
    en: 'Warns of illness, tight money and loneliness; the heart turns to serving the saintly.',
    gu: 'રોગ, ધનની તંગી અને એકલતાથી સાવધ કરે છે; સાધુસેવામાં મન લાગે છે.'
  }, {
    hi: 'धर्म, यश, जीत और कुल का नाम देता है।',
    en: 'Gives dharma, fame, victory and honour to the family.',
    gu: 'ધર્મ, યશ, જીત અને કુળનું નામ આપે છે.'
  }, {
    hi: 'भाग्य, धन, भूमि और राज्य से जुड़ा काम देता है।',
    en: 'Gives luck, money, land and work linked to the state.',
    gu: 'ભાગ્ય, ધન, જમીન અને રાજ્ય સાથે જોડાયેલું કામ આપે છે.'
  }, {
    hi: 'कई तरह से लाभ, नेतृत्व और कविता-कला देता है; रिश्तों में मर्यादा रखें।',
    en: 'Gives gains from many sides, leadership and poetic talent; keep propriety in relationships.',
    gu: 'અનેક રીતે લાભ, નેતૃત્વ અને કવિતા-કલા આપે છે; સંબંધોમાં મર્યાદા રાખો.'
  }, {
    hi: 'विवाह जैसे कामों में खर्च, चिंता और विरोध दिखाता है; सेहत सँभालें।',
    en: 'Shows spending on weddings and the like, worry and opposition; look after your health.',
    gu: 'લગ્ન જેવાં કામોમાં ખર્ચ, ચિંતા અને વિરોધ બતાવે છે; તબિયત સાચવો.'
  }],

  Saturn: [{
    hi: 'आचरण और दाम्पत्य में सावधानी माँगता है; संयम और अच्छी संगति रखें।',
    en: 'Asks for care in conduct and married life; keep restraint and good company.',
    gu: 'આચરણ અને દાંપત્યમાં સાવધાની માગે છે; સંયમ અને સારી સંગત રાખો.'
  }, {
    hi: '36 वर्ष तक धन टिकने में कठिनाई और परिवार से मतभेद लिखे हैं; बचत और सेहत का नियम बनाएँ।',
    en: 'Until 36 the book writes difficulty in holding money and family differences; build habits of saving and health.',
    gu: '36 વર્ષ સુધી ધન ટકવામાં મુશ્કેલી અને પરિવાર સાથે મતભેદ લખ્યા છે; બચત અને તબિયતનો નિયમ બનાવો.'
  }, {
    hi: 'पराक्रम देता है, पर भाइयों का सुख कम; ग़लत संगति से बचें।',
    en: 'Gives courage but less happiness from brothers; avoid bad company.',
    gu: 'પરાક્રમ આપે છે, પણ ભાઈઓનું સુખ ઓછું; ખોટી સંગતથી બચો.'
  }, {
    hi: 'मान और प्रतिष्ठा देता है; 35–36 वर्ष के आसपास पद-अधिकार बढ़ना लिखा है।',
    en: 'Gives respect and standing; a rise in position is written around 35–36.',
    gu: 'માન અને પ્રતિષ્ઠા આપે છે; 35–36 વર્ષની આસપાસ પદ-અધિકાર વધે એમ લખ્યું છે.'
  }, {
    hi: 'संतान, पढ़ाई और संगति के विषय में सावधानी माँगता है।',
    en: 'Asks for care over children, studies and company.',
    gu: 'સંતાન, અભ્યાસ અને સંગત વિશે સાવધાની માગે છે.'
  }, {
    hi: 'विरोधियों को हराता है; आँखों और मूत्र-रोग का ध्यान रखें, धर्म न छोड़ें।',
    en: 'Defeats opponents; watch the eyes and urinary health, and do not drop dharma.',
    gu: 'વિરોધીઓને હરાવે છે; આંખો અને મૂત્રરોગનું ધ્યાન રાખો, ધર્મ ન છોડો.'
  }, {
    hi: 'साथी से कलह, धन-हानि और 36 के आसपास कष्ट से सावधान करता है; धीरज रखें।',
    en: 'Warns of quarrels with a partner, loss of money and hardship around 36; be patient.',
    gu: 'સાથી સાથે કલહ, ધનહાનિ અને 36 ની આસપાસ કષ્ટથી સાવધ કરે છે; ધીરજ રાખો.'
  }, {
    hi: 'परिवार, पद, पैतृक धन और सेहत में सावधानी लिखी है, ख़ासकर 36 वर्ष तक।',
    en: 'The book advises care with family, position, inherited money and health, mostly until 36.',
    gu: 'પરિવાર, પદ, પૈતૃક ધન અને તબિયતમાં સાવધાની લખી છે, ખાસ કરીને 36 વર્ષ સુધી.'
  }, {
    hi: 'यात्रा, धन और पराक्रम देता है; भाइयों से विरोध और निंदा की आदत से बचें।',
    en: 'Gives travel, money and courage; avoid quarrels with brothers and fault-finding.',
    gu: 'પ્રવાસ, ધન અને પરાક્રમ આપે છે; ભાઈઓ સાથે વિરોધ અને નિંદાની આદતથી બચો.'
  }, {
    hi: 'भूमि, मान और सुख देता है; माता-पिता के सुख का ध्यान रखें।',
    en: 'Gives land, respect and comfort; look after your parents’ happiness.',
    gu: 'જમીન, માન અને સુખ આપે છે; માતા-પિતાના સુખનું ધ્યાન રાખો.'
  }, {
    hi: 'कई भाषाएँ, व्यापार में सामान्य लाभ और बुढ़ापे में संतान का सुख देता है।',
    en: 'Gives many languages, modest gains in trade and joy from children in old age.',
    gu: 'અનેક ભાષાઓ, વેપારમાં સામાન્ય લાભ અને ઘડપણમાં સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'विरोधियों को दबाता है और सामान्य लाभ देता है; ग़लत कामों में खर्च से बचें।',
    en: 'Subdues opponents and gives modest gains; avoid spending on wrong things.',
    gu: 'વિરોધીઓને દબાવે છે અને સામાન્ય લાભ આપે છે; ખોટાં કામોમાં ખર્ચથી બચો.'
  }],

  Rahu: [{
    hi: 'वात-रोग, उग्रता और मन की खिन्नता से सावधान करता है; मेहनत और नियम न छोड़ें।',
    en: 'Warns of vata trouble, a sharp temper and low spirits; do not give up effort and routine.',
    gu: 'વાતરોગ, ઉગ્રતા અને મનની ખિન્નતાથી સાવધ કરે છે; મહેનત અને નિયમ ન છોડો.'
  }, {
    hi: 'धन और परिवार के सुख में कमी, चंचल मन और चोट से सावधानी लिखी है।',
    en: 'The book writes less comfort from money and family, a restless mind and care against injury.',
    gu: 'ધન અને પરિવારના સુખમાં કમી, ચંચળ મન અને ઈજાથી સાવધાની લખી છે.'
  }, {
    hi: 'पराक्रम और पुरुषार्थ देता है; संतान के विषय में सावधानी लिखी है।',
    en: 'Gives courage and drive; caution is written regarding children.',
    gu: 'પરાક્રમ અને પુરુષાર્થ આપે છે; સંતાન વિશે સાવધાની લખી છે.'
  }, {
    hi: 'सामान्य सुख देता है; पेट के रोग और मन की उदासी से बचें।',
    en: 'Gives ordinary comfort; guard against stomach trouble and a clouded mind.',
    gu: 'સામાન્ય સુખ આપે છે; પેટના રોગ અને મનની ઉદાસીથી બચો.'
  }, {
    hi: 'भाग्य, धन, व्यवहार-कुशलता और संतान का सुख देता है।',
    en: 'Gives luck, money, tact and joy from children.',
    gu: 'ભાગ્ય, ધન, વ્યવહારકુશળતા અને સંતાનનું સુખ આપે છે.'
  }, {
    hi: 'बल और विरोधियों पर जीत देता है; खर्च, फोड़े-फुंसी और आँख की चोट से बचें।',
    en: 'Gives strength and victory over opponents; watch spending, boils and eye injury.',
    gu: 'બળ અને વિરોધીઓ પર જીત આપે છે; ખર્ચ, ગૂમડાં અને આંખની ઈજાથી બચો.'
  }, {
    hi: 'धन देता है, पर भोग और ग़लत संगति से विवाह में सावधानी माँगता है।',
    en: 'Gives money, but asks for care in marriage over indulgence and bad company.',
    gu: 'ધન આપે છે, પણ ભોગ અને ખોટી સંગતને લીધે લગ્નમાં સાવધાની માગે છે.'
  }, {
    hi: 'पराधीनता, धन-हानि और गले के रोग से सावधान करता है; धर्म और परिवार से जुड़े रहें।',
    en: 'Warns of dependence, loss of money and throat trouble; stay close to dharma and family.',
    gu: 'પરાધીનતા, ધનહાનિ અને ગળાના રોગથી સાવધ કરે છે; ધર્મ અને પરિવાર સાથે જોડાયેલા રહો.'
  }, {
    hi: 'वैभव, पराक्रम और संतान देता है; बड़े भाई का सुख कम हो सकता है।',
    en: 'Gives prosperity, courage and children; happiness from an elder brother may be less.',
    gu: 'વૈભવ, પરાક્રમ અને સંતાન આપે છે; મોટા ભાઈનું સુખ ઓછું હોઈ શકે.'
  }, {
    hi: 'मान और उद्यम देता है; माता-पिता के सुख का ध्यान रखें।',
    en: 'Gives respect and enterprise; look after your parents’ happiness.',
    gu: 'માન અને ઉદ્યમ આપે છે; માતા-પિતાના સુખનું ધ્યાન રાખો.'
  }, {
    hi: 'लाभ कम और संतान की चिंता लिखी है; कमाई का रास्ता साफ़ रखें।',
    en: 'Small gains and worry about children are written; keep the way you earn clean.',
    gu: 'લાભ ઓછો અને સંતાનની ચિંતા લખી છે; કમાણીનો રસ્તો ચોખ્ખો રાખો.'
  }, {
    hi: 'विरोधियों को दबाता है; गुप्त रोग और ग़लत रास्ते के खर्च से सावधान करता है।',
    en: 'Subdues opponents; warns of hidden ailments and spending on wrong paths.',
    gu: 'વિરોધીઓને દબાવે છે; ગુપ્ત રોગ અને ખોટા રસ્તાના ખર્ચથી સાવધ કરે છે.'
  }]
};

DR_TXT.Ketu = DR_TXT.Rahu;

/* short house names that also read well before "के मामलों में" */
const DR_H = [
  null,
  L3('health and temperament', 'सेहत और स्वभाव', 'સ્વાસ્થ્ય અને સ્વભાવ'),
  L3('money and family', 'धन और परिवार', 'ધન અને પરિવાર'),
  L3('courage and siblings', 'पराक्रम और भाई-बहन', 'પરાક્રમ અને ભાઈ-બહેન'),
  L3('home and mother', 'घर और माता', 'ઘર અને માતા'),
  L3('studies and children', 'पढ़ाई और संतान', 'અભ્યાસ અને સંતાન'),
  L3('illness, debt and opposition', 'रोग, ऋण और विरोध', 'રોગ, ઋણ અને વિરોધ'),
  L3('marriage and partnership', 'विवाह और साझेदारी', 'લગ્ન અને ભાગીદારી'),
  L3('longevity and change', 'आयु और बदलाव', 'આયુ અને પરિવર્તન'),
  L3('luck and dharma', 'भाग्य और धर्म', 'ભાગ્ય અને ધર્મ'),
  L3('work and position', 'काम और पद', 'કામ અને પદ'),
  L3('gains and friendship', 'लाभ और मित्रता', 'લાભ અને મિત્રતા'),
  L3('expenses and foreign lands', 'खर्च और विदेश', 'ખર્ચ અને વિદેશ')
];

/* the one planet that rules a kendra and a trikona together */
const DR_YK = { 2: 'Saturn', 7: 'Saturn', 4: 'Mars', 5: 'Mars', 10: 'Venus', 11: 'Venus' };

/* what a graha brings where it looks, for a transit */
const DR_PH = {
  Sun: {
    ok: {
      hi: 'मान, अधिकार और साफ़ फ़ैसला देता है।',
      en: 'Gives respect, authority and clear decisions.',
      gu: 'માન, અધિકાર અને સ્પષ્ટ નિર્ણય આપે છે.'
    },

    warn: {
      hi: 'ज़िम्मेदारी बढ़ाता है; अहंकार बीच में न आए तो फल अच्छा है।',
      en: 'Adds responsibility; results are good if ego stays out of the way.',
      gu: 'જવાબદારી વધારે છે; અહંકાર વચ્ચે ન આવે તો ફળ સારું છે.'
    },

    risk: {
      hi: 'अहं, थकान या बड़ों से टकराव दिखाता है; नम्रता से काम लें।',
      en: 'Shows ego, tiredness or friction with elders; stay humble.',
      gu: 'અહં, થાક અથવા વડીલો સાથે ટકરાવ બતાવે છે; નમ્રતાથી કામ લો.'
    }
  },

  Moon: {
    ok: {
      hi: 'मन शांत रखता है और लोगों का साथ दिलाता है।',
      en: 'Settles the mind and brings people’s support.',
      gu: 'મન શાંત રાખે છે અને લોકોનો સાથ અપાવે છે.'
    },

    warn: {
      hi: 'मन को ऊपर-नीचे करता है; भावना में बहकर फ़ैसला न लें।',
      en: 'Makes moods go up and down; do not decide on emotion alone.',
      gu: 'મનને ઊંચું-નીચું કરે છે; લાગણીમાં વહીને નિર્ણય ન લો.'
    },

    risk: {
      hi: 'मन की बेचैनी दिखाता है; बड़े फ़ैसले शांत मन से लें।',
      en: 'Shows restlessness; take big decisions with a calm mind.',
      gu: 'મનની બેચેની બતાવે છે; મોટા નિર્ણય શાંત મનથી લો.'
    }
  },

  Mars: {
    ok: {
      hi: 'हिम्मत और काम पूरा करने की ताक़त देता है।',
      en: 'Gives courage and the strength to finish.',
      gu: 'હિંમત અને કામ પૂરું કરવાની તાકાત આપે છે.'
    },

    warn: {
      hi: 'ऊर्जा देता है और जल्दबाज़ी भी; एक काम पकड़कर पूरा करें।',
      en: 'Gives energy and haste together; take one task and finish it.',
      gu: 'ઊર્જા આપે છે અને ઉતાવળ પણ; એક કામ પકડીને પૂરું કરો.'
    },

    risk: {
      hi: 'झगड़े, चोट और जल्दबाज़ी से सावधान करता है; ग़ुस्से में फ़ैसला न लें।',
      en: 'Warns of quarrels, injury and haste; do not decide in anger.',
      gu: 'ઝઘડા, ઈજા અને ઉતાવળથી સાવધ કરે છે; ગુસ્સામાં નિર્ણય ન લો.'
    }
  },

  Mercury: {
    ok: {
      hi: 'सही जानकारी, साफ़ बातचीत और पक्का हिसाब देता है।',
      en: 'Gives right information, clear talk and sound accounts.',
      gu: 'સાચી માહિતી, સ્પષ્ટ વાતચીત અને પાકો હિસાબ આપે છે.'
    },

    warn: {
      hi: 'बातचीत और काग़ज़ी काम बढ़ाता है; हर बात दो बार जाँचें।',
      en: 'Adds talks and paperwork; check everything twice.',
      gu: 'વાતચીત અને કાગળનું કામ વધારે છે; દરેક વાત બે વાર ચકાસો.'
    },

    risk: {
      hi: 'ग़लतफ़हमी या हिसाब की चूक दिखाता है; बात लिखकर पक्की करें।',
      en: 'Shows misunderstanding or slips in accounts; confirm things in writing.',
      gu: 'ગેરસમજ અથવા હિસાબની ભૂલ બતાવે છે; વાત લખીને પાકી કરો.'
    }
  },

  Jupiter: {
    ok: {
      hi: 'सही सलाह, सहारा और राहत देता है।',
      en: 'Gives good counsel, support and relief.',
      gu: 'સાચી સલાહ, સહારો અને રાહત આપે છે.'
    },

    warn: {
      hi: 'मदद देता है, पर धीरे-धीरे; सलाह लेकर बढ़ें।',
      en: 'Gives help, but slowly; take advice as you go.',
      gu: 'મદદ આપે છે, પણ ધીમે ધીમે; સલાહ લઈને આગળ વધો.'
    },

    risk: {
      hi: 'ज़्यादा भरोसे या खर्च से सावधान करता है; वादे सोचकर करें।',
      en: 'Warns of over-trust or overspending; promise with care.',
      gu: 'વધુ પડતા ભરોસા કે ખર્ચથી સાવધ કરે છે; વચન વિચારીને આપો.'
    }
  },

  Venus: {
    ok: {
      hi: 'प्रेम, सुख और मेल-मिलाप बढ़ाता है।',
      en: 'Increases love, comfort and harmony.',
      gu: 'પ્રેમ, સુખ અને મેળમિલાપ વધારે છે.'
    },

    warn: {
      hi: 'सुख की चाह बढ़ाता है; खर्च और मन का संतुलन रखें।',
      en: 'Raises the wish for comfort; keep spending and mood in balance.',
      gu: 'સુખની ઇચ્છા વધારે છે; ખર્ચ અને મનનું સંતુલન રાખો.'
    },

    risk: {
      hi: 'भोग, खर्च या रिश्ते की खटास से सावधान करता है।',
      en: 'Warns of indulgence, expense or sourness in a relationship.',
      gu: 'ભોગ, ખર્ચ અથવા સંબંધની ખટાશથી સાવધ કરે છે.'
    }
  },

  Saturn: {
    ok: {
      hi: 'मेहनत का टिकाऊ फल देता है; नियम पर चलते रहें।',
      en: 'Gives lasting results for hard work; keep to your routine.',
      gu: 'મહેનતનું ટકાઉ ફળ આપે છે; નિયમ પર ચાલતા રહો.'
    },

    warn: {
      hi: 'ज़िम्मेदारी देता है; फल देर से आता है पर टिकता है।',
      en: 'Gives responsibility; results come late but last.',
      gu: 'જવાબદારી આપે છે; ફળ મોડું આવે છે પણ ટકે છે.'
    },

    risk: {
      hi: 'देरी, दबाव और थकान दिखाता है; धीरज और नियम से चलें।',
      en: 'Shows delay, pressure and fatigue; go with patience and routine.',
      gu: 'વિલંબ, દબાણ અને થાક બતાવે છે; ધીરજ અને નિયમથી ચાલો.'
    }
  },

  Rahu: {
    ok: {
      hi: 'अचानक मदद या नया रास्ता देता है; जाँचकर अपनाएँ।',
      en: 'Gives sudden help or a new way; check it, then take it.',
      gu: 'અચાનક મદદ અથવા નવો રસ્તો આપે છે; ચકાસીને અપનાવો.'
    },

    warn: {
      hi: 'नई चाह और उलझन साथ लाता है; साफ़ शर्तों पर चलें।',
      en: 'Brings new desire and confusion together; keep terms clear.',
      gu: 'નવી ઇચ્છા અને ગૂંચવણ સાથે લાવે છે; સ્પષ્ટ શરતો પર ચાલો.'
    },

    risk: {
      hi: 'भ्रम, लालच या अचानक उलझन दिखाता है; बिना जाँचे हाँ न कहें।',
      en: 'Shows illusion, greed or sudden tangles; do not say yes unchecked.',
      gu: 'ભ્રમ, લાલચ અથવા અચાનક ગૂંચવણ બતાવે છે; ચકાસ્યા વિના હા ન પાડો.'
    }
  },

  Ketu: {
    ok: {
      hi: 'पुरानी उलझन काटता है और भीतर की समझ बढ़ाता है।',
      en: 'Cuts an old tangle and deepens inner understanding.',
      gu: 'જૂની ગૂંચ કાપે છે અને અંદરની સમજ વધારે છે.'
    },

    warn: {
      hi: 'मन को थोड़ा हटाता है; ज़रूरी काम अधूरा न छोड़ें।',
      en: 'Draws the mind away a little; do not leave needed work half done.',
      gu: 'મનને થોડું હટાવે છે; જરૂરી કામ અધૂરું ન છોડો.'
    },

    risk: {
      hi: 'रुचि घटने या अचानक कटाव से सावधान करता है; नाम-स्मरण से मन टिकाएँ।',
      en: 'Warns of fading interest or a sudden cut; steady the mind with naam-smaran.',
      gu: 'રસ ઘટવાથી કે અચાનક અળગા થવાથી સાવધ કરે છે; નામસ્મરણથી મન સ્થિર રાખો.'
    }
  }
};

/* what to do about it in a transit: [when good, otherwise] for houses 1 … 12 */
const DR_DO = [null, [{
  hi: 'सेहत और आत्मविश्वास सुधारने का अच्छा समय है।',
  en: 'A good time to improve health and confidence.',
  gu: 'તબિયત અને આત્મવિશ્વાસ સુધારવાનો સારો સમય છે.'
}, {
  hi: 'शरीर को आराम दें और स्वभाव नरम रखें।',
  en: 'Rest the body and keep a soft temper.',
  gu: 'શરીરને આરામ આપો અને સ્વભાવ નરમ રાખો.'
}], [{
  hi: 'बचत बढ़ाएँ और परिवार को समय दें।',
  en: 'Build savings and give time to the family.',
  gu: 'બચત વધારો અને પરિવારને સમય આપો.'
}, {
  hi: 'पैसे का बड़ा वादा न करें और वाणी पर संयम रखें।',
  en: 'Make no big money promises and watch your words.',
  gu: 'પૈસાનું મોટું વચન ન આપો અને વાણી પર સંયમ રાખો.'
}], [{
  hi: 'नया कौशल, लेखन या भाई-बहन के साथ काम आगे बढ़ाएँ।',
  en: 'Move ahead with a new skill, writing or work with siblings.',
  gu: 'નવી આવડત, લેખન અથવા ભાઈ-બહેન સાથેનું કામ આગળ વધારો.'
}, {
  hi: 'भाई-बहन से बहस और जोखिम भरी यात्रा टालें।',
  en: 'Avoid arguments with siblings and risky travel.',
  gu: 'ભાઈ-બહેન સાથે દલીલ અને જોખમી પ્રવાસ ટાળો.'
}], [{
  hi: 'घर, माता और संपत्ति के काम आगे बढ़ाएँ।',
  en: 'Move ahead with matters of home, mother and property.',
  gu: 'ઘર, માતા અને મિલકતનાં કામ આગળ વધારો.'
}, {
  hi: 'घर के फ़ैसले ठंडे मन से लें और माता का हाल पूछते रहें।',
  en: 'Take home decisions calmly and keep asking after your mother.',
  gu: 'ઘરના નિર્ણય ઠંડા મનથી લો અને માતાના ખબર-અંતર પૂછતા રહો.'
}], [{
  hi: 'पढ़ाई, संतान और सेवा-भक्ति में समय दें।',
  en: 'Give time to study, children and devotion.',
  gu: 'અભ્યાસ, સંતાન અને સેવા-ભક્તિમાં સમય આપો.'
}, {
  hi: 'सट्टे से दूर रहें और संतान की बात धीरज से सुनें।',
  en: 'Stay away from speculation and listen to children patiently.',
  gu: 'સટ્ટાથી દૂર રહો અને સંતાનની વાત ધીરજથી સાંભળો.'
}], [{
  hi: 'पुराना ऋण, इलाज या अटका काम निपटाएँ।',
  en: 'Clear old debts, treatment or stuck work.',
  gu: 'જૂનું ઋણ, સારવાર અથવા અટકેલું કામ પતાવો.'
}, {
  hi: 'सेहत की जाँच समय पर कराएँ और नया ऋण न लें।',
  en: 'Get health checks on time and take no new loans.',
  gu: 'તબિયતની તપાસ સમયસર કરાવો અને નવું ઋણ ન લો.'
}], [{
  hi: 'विवाह, साझेदारी और समझौते की बात आगे बढ़ाएँ।',
  en: 'Take talks of marriage, partnership and agreements forward.',
  gu: 'લગ્ન, ભાગીદારી અને સમજૂતીની વાત આગળ વધારો.'
}, {
  hi: 'जीवनसाथी या साझेदार से साफ़ और नरम बात रखें।',
  en: 'Speak clearly and gently with your spouse or partner.',
  gu: 'જીવનસાથી કે ભાગીદાર સાથે સ્પષ્ટ અને નરમ વાત રાખો.'
}], [{
  hi: 'शोध, बीमा और पुराने काग़ज़ सुलझाएँ।',
  en: 'Sort out research, insurance and old papers.',
  gu: 'સંશોધન, વીમો અને જૂના કાગળો ઉકેલો.'
}, {
  hi: 'जोखिम, तेज़ वाहन और छिपे सौदों से बचें।',
  en: 'Avoid risk, fast driving and hidden deals.',
  gu: 'જોખમ, ઝડપી વાહન અને છૂપા સોદાથી બચો.'
}], [{
  hi: 'गुरु, पिता और तीर्थ से जुड़ा काम आगे बढ़ाएँ।',
  en: 'Move ahead with matters of guru, father and pilgrimage.',
  gu: 'ગુરુ, પિતા અને તીર્થ સાથે જોડાયેલું કામ આગળ વધારો.'
}, {
  hi: 'बड़ों की सलाह लें और लंबी यात्रा सोचकर करें।',
  en: 'Take elders’ advice and plan long journeys with care.',
  gu: 'વડીલોની સલાહ લો અને લાંબો પ્રવાસ વિચારીને કરો.'
}], [{
  hi: 'काम में पहल करें और ज़िम्मेदारी लें।',
  en: 'Take the initiative and responsibility at work.',
  gu: 'કામમાં પહેલ કરો અને જવાબદારી લો.'
}, {
  hi: 'काम में जल्दबाज़ी और वरिष्ठ से टकराव टालें।',
  en: 'Avoid haste at work and clashes with seniors.',
  gu: 'કામમાં ઉતાવળ અને ઉપરી સાથે ટકરાવ ટાળો.'
}], [{
  hi: 'आय बढ़ाएँ और पुराने मित्रों से जुड़ें।',
  en: 'Work on income and reconnect with old friends.',
  gu: 'આવક વધારો અને જૂના મિત્રો સાથે જોડાઓ.'
}, {
  hi: 'उधार देने और जल्दी लाभ के लालच से बचें।',
  en: 'Avoid lending and the lure of quick gains.',
  gu: 'ઉધાર આપવાથી અને ઝડપી લાભની લાલચથી બચો.'
}], [{
  hi: 'विदेश, दान और एकांत-साधना के काम आगे बढ़ाएँ।',
  en: 'Move ahead with foreign matters, charity and quiet practice.',
  gu: 'વિદેશ, દાન અને એકાંત-સાધનાનાં કામ આગળ વધારો.'
}, {
  hi: 'फ़िज़ूल खर्च रोकें और नींद पूरी लें।',
  en: 'Stop needless spending and get full sleep.',
  gu: 'નકામો ખર્ચ રોકો અને ઊંઘ પૂરી લો.'
}]];
