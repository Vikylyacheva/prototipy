// Сведения из карточек Wildberries по точным артикулам KEANU.
const jacketCare = {
  country: "Китай",
  symbols: ["wash30"],
  care: "Стирка до 30 °C, деликатный отжим и дополнительное полоскание.",
};
const knitCare = {
  country: "Китай",
  symbols: ["wash40", "noBleach", "iron150"],
  care: "Стирка до 40 °C. Без отбеливания. Глажение до 150 °C.",
};
const teeCare = {
  symbols: ["wash30", "noBleach", "ironLow"],
  care: "Стирка до 30 °C. Без отбеливания. Глажение при низкой температуре.",
};
const cardiganCare = {
  symbols: ["handWash", "noBleach"],
  care: "Ручная стирка. Без отбеливания. Допускается отпаривание.",
};
const verifiedProductDetails = new Map([
  [257974062, jacketCare],
  [500184697, jacketCare],
  [175958816, jacketCare],
  [1288851945, knitCare],
  [1288851948, knitCare],
  [1288846979, knitCare],
  [1288846982, knitCare],
  [1288846977, knitCare],
  [1290721924, knitCare],
  [1402814399, { ...teeCare, country: "Узбекистан" }],
  [1223858104, { ...cardiganCare, country: "Китай" }],
  [341396976, { country: "Китай" }],
  [986741071, {
    country: "Китай",
    composition: "В карточке продавца указаны натуральная замша и натуральный мех. Подкладка и стелька — шерсть.",
  }],
  [518132517, { country: "Китай" }],
  [863245122, { country: "Китай" }],
  [892353695, { country: "Китай" }],
]);

const handWashCare = {
  symbols: ["handWash"],
  care: "Ручная стирка.",
};
const capCare = {
  symbols: ["handWash", "noBleach"],
  care: "Ручная стирка. Без отбеливателей и химчистки.",
};
const gentleWash30Care = {
  symbols: ["wash30"],
  care: "Бережная стирка при 30 °C. Деликатный отжим.",
};
const gentleWash30NoBleachCare = {
  symbols: ["wash30", "noBleach"],
  care: "Бережная стирка при 30 °C. Деликатный отжим. Без отбеливания.",
};

// Код Rich Family, карточка этого варианта на Wildberries и её правила ухода.
// Совпадения проверены по артикулу изготовителя и характеристикам модели.
const richFamilyCareFromWildberries = new Map([
  [395673, 226197976, jacketCare],
  [424624, 249628614, jacketCare],
  [424650, 263485006, jacketCare],
  [424680, 257974062, jacketCare],
  [424685, 257974748, jacketCare],
  [424761, 262323229, jacketCare],
  [424766, 262324026, jacketCare],
  [424771, 262324718, jacketCare],
  [424784, 278851233, gentleWash30NoBleachCare],
  [424788, 278856361, jacketCare],
  [445675, 348414845, jacketCare],
  [452866, 500184697, jacketCare],
  [452872, 500188225, jacketCare],
  [453060, 175958816, jacketCare],
  [483754, 732552509, teeCare],
  [483760, 732563195, teeCare],
  [483766, 732591018, teeCare],
  [483772, 732599740, teeCare],
  [483778, 732604085, teeCare],
  [483784, 732607018, teeCare],
  [483790, 732612013, teeCare],
  [490144, 852147301, capCare],
  [490145, 852147302, capCare],
  [490146, 852147303, capCare],
  [490147, 852147304, capCare],
  [490148, 852147305, capCare],
  [490149, 852147306, capCare],
  [492603, 197866814, jacketCare],
  [509499, 1194596363, jacketCare],
  [509505, 1194676155, jacketCare],
  [515573, 1288773763, cardiganCare],
  [515578, 1288773764, cardiganCare],
  [515583, 1288773765, cardiganCare],
  [515588, 1288773766, cardiganCare],
  [515593, 1288773767, cardiganCare],
  [515598, 1288773768, cardiganCare],
  [517098, 1026003898, handWashCare],
  [517099, 1026003899, handWashCare],
  [517100, 1026003900, handWashCare],
  [517101, 1026003901, handWashCare],
  [517102, 1026003902, handWashCare],
  [517103, 1026003903, handWashCare],
  [517107, 1026003904, handWashCare],
  [517108, 1026003905, handWashCare],
  [517109, 1026003906, handWashCare],
  [517125, 1025836561, handWashCare],
  [517126, 1025836562, handWashCare],
  [517129, 1025836563, handWashCare],
  [517130, 1025836564, handWashCare],
  [517131, 1025836565, handWashCare],
  [517132, 1025836566, handWashCare],
  [518791, 1101359511, handWashCare],
  [519341, 1223858103, cardiganCare],
  [519346, 1223858104, cardiganCare],
  [520578, 1288846979, knitCare],
  [520583, 1288846984, knitCare],
  [520588, 1288846985, knitCare],
  [520593, 1288846975, knitCare],
  [520926, 1290721918, knitCare],
  [520931, 1290721919, knitCare],
  [521001, 1288846980, knitCare],
  [521006, 1288846982, knitCare],
  [521011, 1288846976, knitCare],
].map(([sku, wbSku, { care, symbols }]) => [sku, { wbSku, care, symbols }]));

// Количество локальных снимков Wildberries и Ozon из галерей по артикулам.
const productPhotoCounts = new Map([
  [257974062, 4], [500184697, 4], [175958816, 4], [1402814399, 4],
  [1288851945, 4], [1288851948, 4], [1288846979, 4], [1288846982, 4], [1288846977, 4],
  [1290721924, 4], [1223858104, 4], [341396976, 4], [986741071, 4],
  [518132517, 4], [863245122, 4], [892353695, 4], [4526567257, 4],
]);

const careSymbols = {
  wash30: ["wash", "30"],
  wash40: ["wash", "40"],
  handWash: ["hand-wash"],
  noBleach: ["no-bleach"],
  ironLow: ["iron", "•"],
  iron150: ["iron", "••"],
};
