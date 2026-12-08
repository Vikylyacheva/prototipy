const WB = "https://www.wildberries.ru/catalog/";
const source = sku => WB + sku + "/detail.aspx";

const standard = [
  ["XS", 42, "82–86", "62–66", "90–94"],
  ["S", 44, "86–90", "66–70", "94–98"],
  ["M", 46, "90–94", "70–74", "98–102"],
  ["L", 48, "94–98", "74–78", "102–106"],
  ["XL", 50, "98–102", "78–82", "106–110"],
];
const products = [
  {
    id: "winter-w", audience: "women", category: "Верхняя одежда", name: "Зимняя стёганая куртка",
    description: "Куртка прямого кроя со съёмным капюшоном. В карточке на Wildberries указан температурный режим от −5 до −25 °C.",
    composition: "В карточке указаны полиэстер и синтепух.",
    care: "Стирка при температуре до 30 °C, деликатный отжим и дополнительное полоскание.",
    sizes: standard, variants: [
      { sku: 257974062, color: "Бежевый", price: 6176, image: "jacket-sand", swatch: "#ccb798", ground: "#e8d8c1" },
    ],
  },
  {
    id: "winter-m", audience: "men", category: "Верхняя одежда", name: "Мужская зимняя куртка",
    description: "Куртка прямого кроя на молнии, со съёмным капюшоном и утяжкой по низу.",
    composition: "Верх, подкладка и утеплитель — полиэстер.",
    care: "Стирка при температуре до 30 °C, деликатный отжим и дополнительное полоскание.",
    sizes: [
      ["XS", 42, "82–86", "70–74", "88–92"], ["S", 44, "86–90", "74–78", "92–96"],
      ["M", 46, "90–94", "78–82", "96–100"], ["L", 48, "94–98", "82–86", "100–104"],
      ["XL", 50, "98–102", "86–90", "104–108"], ["XXL", 52, "102–106", "90–94", "108–112"],
    ],
    variants: [{ sku: 500184697, color: "Чёрный", price: 5134, image: "jacket-dark", swatch: "#32322f", ground: "#dddcd4" }],
  },
  {
    id: "longsleeve", audience: "women", category: "Лонгсливы", name: "Облегающий базовый лонгслив",
    description: "Лонгслив с круглым вырезом и длинными рукавами.",
    composition: "83% вискозы, 11% полиэстера и 6% эластана.",
    care: "Стирка при температуре до 40 °C. Глажение при температуре до 150 °C. Без отбеливания.",
    sizes: standard,
    variants: [
      { sku: 1288851945, color: "Коричневый с белым", price: 1109, image: "longsleeve-brown", swatch: "#916455", ground: "#ead9cb" },
      { sku: 1288851948, color: "Жёлтый с белым", price: 1124, image: "longsleeve-yellow", swatch: "#d8ae5b", ground: "#efe2c4" },
    ],
  },
  {
    id: "trousers", audience: "women", category: "Брюки", name: "Утеплённые спортивные брюки",
    description: "Брюки с начёсом и средней посадкой. Боковые карманы и резинка с фиксатором по низу.",
    composition: "55% хлопка и 45% полиэстера.",
    care: "Стирка при температуре до 40 °C. Глажение при температуре до 150 °C. Без отбеливания.",
    sizes: [
      ["XS", 42, "", "62–66", "90–94"], ["S", 44, "", "66–70", "94–98"],
      ["M", 46, "", "70–74", "98–102"], ["L", 48, "", "82–86", "100–104"],
      ["XL", 50, "", "86–90", "104–108"],
    ],
    variants: [
      { sku: 1288846979, color: "Коричневый", price: 2465, image: "trousers-brown", swatch: "#715145", ground: "#e4d7cc" },
      { sku: 1288846982, color: "Бордовый", price: 2183, image: "trousers-wine", swatch: "#6d343d", ground: "#ead7d7" },
      { sku: 1288846977, color: "Чёрный", price: 2182, image: "trousers-dark", swatch: "#363431", ground: "#dddad3" },
    ],
  },
  {
    id: "parka", audience: "men", category: "Верхняя одежда", name: "Удлинённая зимняя куртка",
    description: "Удлинённая модель с несъёмным капюшоном и накладными карманами. В карточке указаны ветрозащита и мембранная ткань.",
    composition: "Верх, подкладка и утеплитель — полиэстер.",
    care: "Стирка при температуре до 30 °C, деликатный отжим и дополнительное полоскание.",
    sizes: [["XXS", 40, "78–82", "66–70", "84–88"], ...standard, ["XXL", 52, "102–106", "82–86", "110–114"]],
    variants: [{ sku: 175958816, color: "Чёрный", price: 6691, image: "parka-dark", swatch: "#373733", ground: "#e4ddd0" }],
  },
  {
    id: "tee-basic", audience: "women", category: "Футболки и топы", name: "Базовая футболка",
    description: "Коричневая футболка из хлопка с добавлением эластана.",
    composition: "95% хлопка, 5% эластана.",
    sizes: [...standard, ["XXL", 52, "102–106", "82–86", "110–114"]],
    variants: [{ sku: 1402814399, color: "Коричневый", price: 557, image: "tee", swatch: "#865f49", ground: "#ebddd2" }],
  },
  {
    id: "cardigan", audience: "women", category: "Джемперы и кардиганы", name: "Кардиган в рубчик",
    description: "Кардиган с отложным воротником.",
    composition: "80% вискозы, 20% полиэстера.",
    sizes: standard,
    variants: [{ sku: 1223858104, color: "Чёрный", price: 1479, image: "cardigan", swatch: "#3d3833", ground: "#e5ded4" }],
  },
  {
    id: "pajamas", audience: "women", category: "Бельё и одежда для дома", name: "Пижама в клетку",
    description: "Комплект с брюками и рубашкой на пуговицах.",
    composition: "100% хлопка.",
    sizes: [["XXS"], ["XS"]],
    variants: [{ sku: 382282, color: "Красный", price: null, image: "pajamas", swatch: "#8d404a", ground: "#ead9d7",
      url: "https://richfamily.ru/catalog/odezda-i-obuv/zhenskaya-odezda/bele-i-odezda-dla-doma/domasnaa-odezda/382282/", seller: "Rich Family" }],
  },
  {
    id: "suede-boots", audience: "women", category: "Ботинки и ботильоны", name: "Зимние замшевые ботинки",
    description: "Коричневые ботинки на подошве высотой 4 см.",
    composition: "Верх из натуральной замши. В карточке стелька и подкладка указаны как шерсть.",
    shoe: true,
    sizes: [["36", "22,5–23"], ["37", "23–23,5"], ["38", "24–24,5"], ["39", "24,5–25"], ["40", "25–25,5"], ["41", "26–26,5"]],
    variants: [{ sku: 986741071, color: "Коричневый", price: 4870, image: "boots-sand", swatch: "#8c5f47", ground: "#e9dbcc" }],
  },
  {
    id: "sneakers", audience: "men", category: "Кеды", name: "Кеды на шнурках",
    description: "Чёрные кеды с текстильной подкладкой.",
    composition: "Искусственная кожа и текстиль. Подошва из ЭВА.",
    shoe: true,
    sizes: [["41", "26–26,5"], ["42", "26,5–27"], ["43", "27–27,5"]],
    variants: [{ sku: 341396976, color: "Чёрный", price: 1537, image: "sneaker", swatch: "#333130", ground: "#e0e0d9" }],
  },
  {
    id: "high-boots", audience: "men", category: "Ботинки и ботильоны", name: "Высокие зимние ботинки",
    description: "Высокие чёрно-серые ботинки с шерстяной подкладкой.",
    composition: "Натуральная кожа и текстиль. Стелька из шерсти.",
    shoe: true,
    sizes: [["40", "25–25,5"], ["41", "26–26,5"], ["42", "26,5–27"], ["43", "27–27,5"], ["44", "28–28,5"], ["45", "28,5–29"]],
    variants: [{ sku: 518132517, color: "Чёрный с серым", price: 4547, image: "boots-dark", swatch: "#454443", ground: "#dedbd4" }],
  },
  {
    id: "ushanka", audience: "women", category: "Ушанки", name: "Ушанка с завязками",
    description: "Молочная ушанка KEANU, модель 26006W27KU.",
    sizes: [["56–58"]],
    variants: [{ sku: 517101, color: "Молочный", price: 1290, image: "ushanka", swatch: "#e5d7bd", ground: "#e6dac7",
      url: "https://tomsk.richfamily.ru/catalog/odezda-i-obuv/golovnye-ubory-sarfy-pecatki-varezki/golovnye-ubory/517101/", seller: "Rich Family" }],
  },
  {
    id: "backpack", audience: "women", category: "Рюкзаки", name: "Рюкзак с клапаном",
    description: "Бежевый рюкзак G-26108 с молнией и клапаном на защёлке.",
    sizes: [],
    variants: [{ sku: 491965, color: "Бежевый", price: 1790, image: "backpack", swatch: "#a18768", ground: "#e6dbca",
      url: "https://richfamily.ru/catalog/odezda-i-obuv/aksessuary/sumki/491965/", seller: "Rich Family" }],
  },
  {
    id: "hair-claw", audience: "women", category: "Крабы", name: "Краб для волос «Цветок»",
    description: "Молочная заколка диаметром 9,5 см по названию модели.",
    composition: "Полимерные материалы.",
    sizes: [],
    variants: [{ sku: 472110, color: "Молочный", price: 90, image: "hair-claw", swatch: "#e6d5aa", ground: "#e8d9bd",
      url: "https://richfamily.ru/catalog/odezda-i-obuv/aksessuary/ukrasenia-dla-volos/472110/", seller: "Rich Family" }],
  },
  {
    id: "hair-bow", audience: "women", category: "Банты и заколки", name: "Атласный бант на заколке",
    description: "Большой чёрный бант для волос.",
    composition: "Атлас.",
    sizes: [],
    variants: [{ sku: 863245122, color: "Чёрный", price: null, image: "bow", swatch: "#343130", ground: "#e1dbd3",
      url: "https://www.wildberries.am/catalog/863245122/detail.aspx" }],
  },
  {
    id: "cuff", audience: "women", category: "Браслеты", name: "Широкий браслет",
    description: "Серебристый браслет без замка. Ширина 3,2 см.",
    composition: "Металл и бижутерный сплав.",
    sizes: [],
    variants: [{ sku: 892353695, color: "Серебристый", price: 391, image: "bracelet", swatch: "#bababa", ground: "#deddd8" }],
  },
  {
    id: "spa-band", audience: "women", category: "Косметические повязки", name: "Повязка для умывания с нарукавниками",
    description: "Белая повязка с ушками и нарукавниками.",
    composition: "Текстиль.",
    sizes: [["56–58"]],
    variants: [{ sku: 506391, color: "Белый", price: 250, image: "spa-band", swatch: "#ede7df", ground: "#e6d9d4",
      url: "https://richfamily.ru/catalog/odezda-i-obuv/aksessuary/ukrasenia-dla-volos/506391/", seller: "Rich Family" }],
  },
  {
    id: "sweatshirt-pink", audience: "women", category: "Худи и свитшоты", name: "Утеплённый свитшот",
    description: "Розовый свитшот свободного кроя с начёсом и утяжкой по низу.",
    composition: "55% хлопка, 45% полиэстера.",
    care: "Стирка до 40 °C. Без отбеливания. Глажение до 150 °C.",
    sizes: standard,
    variants: [{ sku: 1290721924, color: "Розовый", price: 1538, image: "sweatshirt", swatch: "#bc7d89", ground: "#ecdcdf" }],
  },
  {
    id: "chelsea", audience: "women", category: "Ботинки и ботильоны", name: "Зимние ботинки челси",
    description: "Женские утеплённые челси. В карточке указана средняя полнота.",
    composition: "Материал подошвы — термопластичная резина.",
    sizes: [["36"], ["37"], ["38"], ["39"], ["40"], ["41"]],
    variants: [{ sku: 4526567257, color: "Чёрный нюд", price: 3218, image: "chelsea", swatch: "#333130", ground: "#e5ded4",
      url: "https://www.ozon.ru/product/botinki-chelsi-keanu-zhenskie-zimnie-uteplennye-4526567257/", seller: "Ozon" }],
  },

];

const outfits = [
  { title: "Песок и замша", audience: "women", image: "look-1", items: [
    ["winter-w", 0, 40, 35], ["longsleeve", 0, 50, 42], ["trousers", 0, 49, 67], ["suede-boots", 0, 54, 91]
  ] },
  { title: "Мягкий трикотаж", audience: "women", image: "look-2", items: [
    ["sweatshirt-pink", 0, 50, 34], ["trousers", 2, 48, 65], ["chelsea", 0, 54, 91]
  ] },
  { title: "Городской пуховик", audience: "men", image: "look-3", items: [
    ["winter-m", 0, 48, 34], ["high-boots", 0, 54, 91]
  ] },
  { title: "Длинная парка", audience: "men", image: "look-4", items: [
    ["parka", 0, 50, 40], ["sneakers", 0, 54, 91]
  ] },
];

const catalogDepartments = [
  { id: "clothing", name: "Одежда", url: "https://www.wildberries.ru/brands/keanu/odezhda", categories: [
    "Верхняя одежда", "Лонгсливы", "Футболки и топы", "Худи и свитшоты",
    "Джемперы и кардиганы", "Блузки и рубашки", "Брюки", "Джинсы", "Шорты", "Юбки",
    "Платья и сарафаны", "Пиджаки и жилеты", "Костюмы и комбинезоны", "Туники",
    "Бельё и одежда для дома",
  ] },
  { id: "shoes", name: "Обувь", url: "https://global.wildberries.ru/brands/keanu/obuv", categories: [
    "Ботинки и ботильоны", "Дутики и угги", "Кеды", "Кроссовки", "Сапоги", "Лоферы",
    "Туфли", "Босоножки и сандалии", "Шлёпанцы",
  ] },
  { id: "headwear", name: "Головные уборы", url: "https://www.wildberries.ru/brands/keanu/golovnye-ubory", categories: [
    "Шапки", "Ушанки", "Бейсболки", "Капоры", "Балаклавы",
  ] },
  { id: "accessories", name: "Аксессуары", url: "https://global.wildberries.ru/brands/keanu/aksessuary", categories: [
    "Сумки", "Рюкзаки", "Палантины и платки", "Снуды", "Перчатки и варежки", "Зонты",
  ] },
  { id: "hair", name: "Аксессуары для волос", url: "https://www.wildberries.ru/brands/keanu/aksessuary-dlya-volos", categories: [
    "Банты и заколки", "Крабы", "Резинки",
  ] },
  { id: "jewelry", name: "Бижутерия", url: "https://global.wildberries.ru/brands/keanu/bizhuteriya", categories: [
    "Браслеты", "Серьги",
  ] },
  { id: "beauty", name: "Красота", url: "https://www.wildberries.ru/brands/keanu/krasota", categories: [
    "Косметические повязки",
  ] },
];

const reviewGroups = [
  {
    productId: "winter-w", sourceUrl: source(257974062),
    entries: [
      { name: "Алина", date: "03 декабря", text: "Классная" },
      { name: "Элина", date: "02 декабря", text: "Легкая, теплая и комфортная куртка" },
    ],
  },
  {
    productId: "winter-m", sourceUrl: source(500184697),
    entries: [
      { name: "Александр", date: "05 декабря", text: "Тёплая, лёгкая, современная, четыре удобных кармана на молнии." },
      { name: "Наталья", date: "04 декабря", text: "Сыну подростку понравилась куртка" },
      { name: "Юлия", date: "06 декабря", text: "Соответствует размеру" },
    ],
  },
  {
    productId: "hair-bow", sourceUrl: "https://www.wildberries.am/catalog/863245122/detail.aspx",
    entries: [
      { name: "Галина", date: "28 ноября", text: "Очень симпатичный бант, благодарю" },
      { name: "Алина", date: "30 ноября", text: "Все целое. Красивый" },
      { name: "Нина", date: "30 ноября", text: "Хороший бантик" },
    ],
  },
];
