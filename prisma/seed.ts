// Наполнение базы демо-данными. Запуск: npm run db:seed
// Скрипт полностью очищает базу и создаёт её заново — запускать только на демо-данных.
import { PrismaClient, DiscountScope, DiscountType, OrderStatus, PaymentStatus, PaymentMethod, DeliveryMethod, LoyaltyEntryType, UserRole } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { LEGAL_PAGES, INFO_PAGES } from "./content/pages";
import { CATEGORY_I18N, PAGE_TITLE_I18N, toTranslations } from "./content/i18n";

const prisma = new PrismaClient();

// ───────────── Дерево категорий (по структуре krasko.uz) ─────────────

type CatNode = { slug: string; name: string; icon?: string; tr?: Record<string, string>; children?: CatNode[] };

const CATEGORIES: CatNode[] = [
  {
    slug: "interior", name: "Краски для внутренних работ", icon: "PaintRoller",
    tr: { zh: "室内涂料", es: "Pinturas de interior", fr: "Peintures intérieures", pl: "Farby wewnętrzne", it: "Pitture per interni", ja: "室内用塗料", ko: "실내용 페인트", kk: "Ішкі жұмыстарға арналған бояулар", th: "สีสำหรับงานภายใน" },
    children: [
      { slug: "walls-ceilings", name: "Краски для стен и потолков", children: [
        { slug: "kitchen-bath", name: "Для кухни и ванной" },
        { slug: "bedroom", name: "Для спальни" },
        { slug: "kids-room", name: "Для детской" },
        { slug: "living-room", name: "Для гостиной и коридора" },
      ] },
      { slug: "decorative-plaster", name: "Декоративные штукатурки", children: [
        { slug: "sand-effect", name: "Песочный эффект" },
        { slug: "silk-effect", name: "Шёлковый эффект" },
        { slug: "concrete-effect", name: "Бетонный эффект" },
      ] },
      { slug: "color-paints", name: "Цветные интерьерные краски", children: [
        { slug: "acrylic-color", name: "Акриловые" },
        { slug: "oil-color", name: "Масляные" },
      ] },
      { slug: "tints", name: "Колеры" },
      { slug: "decorative-paints", name: "Декоративные краски" },
      { slug: "epoxy", name: "Эпоксидные смолы" },
      { slug: "floor-paints", name: "Краски для пола" },
    ],
  },
  {
    slug: "facade", name: "Краски для фасадных работ", icon: "Building2",
    tr: { zh: "外墙涂料", es: "Pinturas de fachada", fr: "Peintures de façade", pl: "Farby elewacyjne", it: "Pitture per facciate", ja: "外壁用塗料", ko: "외벽용 페인트", kk: "Қасбет бояулары", th: "สีทาภายนอก" },
    children: [
      { slug: "facade-paints", name: "Фасадные краски" },
      { slug: "facade-plaster", name: "Декоративные штукатурки для фасада" },
      { slug: "varnish-impregnation", name: "Лаки и пропитки" },
      { slug: "road-paints", name: "Дорожные краски" },
      { slug: "metal-paints", name: "Краски для металла" },
    ],
  },
  {
    slug: "painting-tools", name: "Инструменты для покраски", icon: "Brush",
    tr: { zh: "涂装工具", es: "Herramientas de pintura", fr: "Outils de peinture", pl: "Narzędzia malarskie", it: "Attrezzi per pittura", ja: "塗装用具", ko: "도장 공구", kk: "Бояу құралдары", th: "อุปกรณ์ทาสี" },
    children: [
      { slug: "brushes", name: "Малярные кисти", children: [
        { slug: "universal-brushes", name: "Универсальные" },
        { slug: "maklovitsy", name: "Макловицы" },
        { slug: "brush-sets", name: "Наборы кистей" },
      ] },
      { slug: "rollers", name: "Валики", children: [
        { slug: "paint-rollers", name: "Малярные" },
        { slug: "texture-rollers", name: "Фактурные" },
        { slug: "special-rollers", name: "Специальные" },
        { slug: "roller-accessories", name: "Аксессуары для валиков" },
      ] },
      { slug: "paint-trays", name: "Ёмкости для краски" },
      { slug: "spatulas", name: "Малярные шпатели", children: [
        { slug: "facade-spatulas", name: "Фасадные" },
        { slug: "trowels", name: "Кельмы" },
        { slug: "special-spatulas", name: "Специальные" },
      ] },
      { slug: "decorative-tools", name: "Декоративные инструменты" },
      { slug: "tool-kits", name: "Наборы в комплекте" },
    ],
  },
  {
    slug: "enamels", name: "Эмали", icon: "Droplet",
    tr: { zh: "瓷漆", es: "Esmaltes", fr: "Émaux", pl: "Emalie", it: "Smalti", ja: "エナメル", ko: "에나멜", kk: "Эмальдар", th: "สีเคลือบ" },
    children: [
      { slug: "metal-enamel", name: "Эмали по металлу" },
      { slug: "rust-enamel", name: "Эмали по ржавчине" },
      { slug: "wood-enamel", name: "Эмали для дерева" },
    ],
  },
  {
    slug: "wood", name: "Покрытия для дерева", icon: "TreePine",
    tr: { zh: "木材涂层", es: "Recubrimientos para madera", fr: "Revêtements pour bois", pl: "Powłoki do drewna", it: "Finiture per legno", ja: "木材用塗料", ko: "목재용 코팅", kk: "Ағашқа арналған жабындар", th: "สารเคลือบไม้" },
    children: [
      { slug: "wood-impregnation", name: "Пропитки для дерева" },
      { slug: "wood-putty", name: "Шпатлёвки для дерева" },
      { slug: "wood-varnish", name: "Лаки для дерева" },
    ],
  },
  {
    slug: "foams-sealants", name: "Пены, герметики и уплотнители", icon: "SprayCan",
    tr: { zh: "泡沫与密封胶", es: "Espumas y selladores", fr: "Mousses et mastics", pl: "Pianki i uszczelniacze", it: "Schiume e sigillanti", ja: "フォーム・シーラント", ko: "폼 및 실란트", kk: "Көбіктер мен герметиктер", th: "โฟมและซีลแลนท์" },
    children: [
      { slug: "mounting-foam", name: "Пена монтажная", children: [
        { slug: "hand-foam", name: "Ручные монтажные пены" },
        { slug: "gun-foam", name: "Пены под пистолет" },
        { slug: "foam-cleaners", name: "Очистители пены" },
      ] },
      { slug: "sealants", name: "Герметики", children: [
        { slug: "universal-sealants", name: "Универсальные" },
        { slug: "acrylic-sealants", name: "Акриловые" },
        { slug: "silicone-sealants", name: "Силиконовые" },
        { slug: "bath-sealants", name: "Для ванной" },
        { slug: "roof-sealants", name: "Для кровли и фасада" },
        { slug: "heat-sealants", name: "Термостойкие" },
      ] },
      { slug: "sealant-guns", name: "Пистолеты для герметика и пены" },
      { slug: "seals", name: "Уплотнители" },
    ],
  },
  {
    slug: "adhesives", name: "Клеи", icon: "Pipette",
    tr: { zh: "胶粘剂", es: "Adhesivos", fr: "Colles", pl: "Kleje", it: "Adesivi", ja: "接着剤", ko: "접착제", kk: "Желімдер", th: "กาว" },
    children: [
      { slug: "liquid-nails", name: "Жидкие гвозди" },
      { slug: "universal-glue", name: "Универсальные клеи" },
      { slug: "floor-glue", name: "Клеи для напольных покрытий" },
      { slug: "wallpaper-glue", name: "Клеи для обоев" },
    ],
  },
  {
    slug: "tapes", name: "Малярные ленты и укрытие", icon: "Scroll",
    tr: { zh: "美纹纸与保护膜", es: "Cintas y protección", fr: "Rubans et protection", pl: "Taśmy i osłony", it: "Nastri e protezioni", ja: "マスキングテープ・養生", ko: "마스킹 테이프 및 보호재", kk: "Бояу таспалары", th: "เทปและวัสดุป้องกัน" },
    children: [
      { slug: "masking-tape", name: "Малярная лента" },
      { slug: "delicate-tape", name: "Деликатная лента" },
      { slug: "protective-film", name: "Защитная плёнка с лентой" },
      { slug: "sandpaper", name: "Наждачная бумага" },
    ],
  },
  {
    slug: "surface-prep", name: "Подготовка поверхности", icon: "Layers",
    tr: { zh: "表面处理", es: "Preparación de superficies", fr: "Préparation des surfaces", pl: "Przygotowanie powierzchni", it: "Preparazione superfici", ja: "下地処理", ko: "표면 준비", kk: "Бетті дайындау", th: "การเตรียมพื้นผิว" },
    children: [
      { slug: "primers", name: "Грунтовки" },
      { slug: "solvents", name: "Растворители и очистители", children: [
        { slug: "thinners", name: "Растворители красок" },
        { slug: "degreasers", name: "Обезжириватели" },
      ] },
      { slug: "putty", name: "Шпатлёвки" },
      { slug: "waterproofing", name: "Гидроизоляция" },
      { slug: "mesh", name: "Армирующие сетки" },
    ],
  },
  {
    slug: "equipment", name: "Окрасочное оборудование", icon: "Wrench",
    tr: { zh: "喷涂设备", es: "Equipos de pintura", fr: "Équipement de peinture", pl: "Sprzęt malarski", it: "Attrezzature per verniciatura", ja: "塗装機器", ko: "도장 장비", kk: "Бояу жабдықтары", th: "เครื่องพ่นสี" },
    children: [
      { slug: "spray-machines", name: "Окрасочные аппараты" },
      { slug: "spray-guns", name: "Краскопульты" },
      { slug: "sanding-tools", name: "Шлифовальный инструмент" },
      { slug: "measuring-tools", name: "Измерительный инструмент" },
      { slug: "inspection-lamps", name: "Проявочные лампы" },
      { slug: "power-tools", name: "Электроинструменты" },
    ],
  },
];

// ───────────── Бренды ─────────────

const BRANDS = [
  ["Marshall", "Турция"], ["Polisan", "Турция"], ["Dulux", "Великобритания"], ["Alina Paint", "Узбекистан"],
  ["Alpina", "Германия"], ["Tikkurila", "Финляндия"], ["Danogips", "Россия"], ["Knauf", "Германия"],
  ["Akfix", "Турция"], ["Bostik", "Франция"], ["Storch", "Германия"], ["Graco", "США"],
  ["Color Expert", "Россия"], ["Mirka", "Финляндия"], ["Lossew", "Китай"], ["Decor", "Россия"],
] as const;

// ───────────── Товары ─────────────

type V = [label: string, amount: number, unit: string, price: number, stock?: number];
type P = {
  name: string; brand: string; cat: string; color?: string; colorName?: string; finish?: string;
  coverage?: string; drying?: string; type: string; variants: V[];
  isNew?: boolean; featured?: boolean; tint?: boolean; day?: boolean; desc?: string; extra?: Record<string, string>;
};

const PRODUCTS: P[] = [
  // Интерьерные краски
  { name: "Marshall Export Mat", brand: "Marshall", cat: "walls-ceilings", color: "#F4F1EA", colorName: "Белый", finish: "Матовая", coverage: "10–12 м²/л", drying: "1–2 часа", type: "Водоэмульсионная краска", tint: true, featured: true, day: true,
    variants: [["1 кг", 1, "кг", 63700], ["3 кг", 3, "кг", 171000], ["5 кг", 5, "кг", 268000], ["10 кг", 10, "кг", 498000], ["20 кг", 20, "кг", 935000]],
    desc: "Водоэмульсионная матовая краска для внутренних стен без едкого запаха. Влагостойкая, отлично подходит для колеровки в яркие, тёмные и пастельные оттенки." },
  { name: "Marshall Siliconed Matt", brand: "Marshall", cat: "kitchen-bath", color: "#F2EFE8", colorName: "Белый", finish: "Матовая", coverage: "12–14 м²/л", drying: "2 часа", type: "Силиконовая краска", tint: true, isNew: true,
    variants: [["2,5 л", 2.5, "л", 189000], ["7,5 л", 7.5, "л", 512000], ["15 л", 15, "л", 968000]] },
  { name: "Dulux Diamond Matt", brand: "Dulux", cat: "living-room", color: "#EFEBE3", colorName: "Белый", finish: "Матовая", coverage: "14–16 м²/л", drying: "2–4 часа", type: "Износостойкая интерьерная краска", tint: true, featured: true,
    variants: [["2,5 л", 2.5, "л", 416000], ["10 л", 10, "л", 1118000]],
    desc: "Сверхпрочная матовая краска с технологией Diamond Technology: в 10 раз устойчивее к истиранию, легко моется. Для коридоров, гостиных и помещений с высокой нагрузкой." },
  { name: "Dulux Diamond Eggshell", brand: "Dulux", cat: "kitchen-bath", color: "#EDE9E0", colorName: "Белый", finish: "Полуглянцевая", coverage: "14–16 м²/л", drying: "2–4 часа", type: "Износостойкая интерьерная краска", tint: true,
    variants: [["2,5 л", 2.5, "л", 416000], ["5 л", 5, "л", 780000]] },
  { name: "Dulux Trade Vinyl Silk", brand: "Dulux", cat: "living-room", color: "#ECE6DA", colorName: "Белый", finish: "Шелковисто-матовая", coverage: "16 м²/л", drying: "2 часа", type: "Виниловая интерьерная краска", tint: true,
    variants: [["2,5 л", 2.5, "л", 364000], ["5 л", 5, "л", 690000]] },
  { name: "Polisan Q1 Lux Plastik", brand: "Polisan", cat: "bedroom", color: "#F3EFE6", colorName: "Белый", finish: "Матовая", coverage: "10–12 м²/л", drying: "1 час", type: "Акриловая краска", tint: true,
    variants: [["2,5 л", 2.5, "л", 117000], ["7,5 л", 7.5, "л", 318000], ["15 л", 15, "л", 598000]] },
  { name: "Polisan Perla Silikonlu Mat", brand: "Polisan", cat: "kids-room", color: "#F5F2EC", colorName: "Белый", finish: "Глубокоматовая", coverage: "12 м²/л", drying: "1–2 часа", type: "Силиконовая краска", tint: true, isNew: true, featured: true,
    variants: [["2,5 л", 2.5, "л", 156000], ["7,5 л", 7.5, "л", 432000]],
    desc: "Экологичная силиконовая краска без запаха. Подходит для детских и спален: паропроницаемая, устойчива к влажной уборке." },
  { name: "Alina Paint UNI", brand: "Alina Paint", cat: "walls-ceilings", color: "#F6F4EE", colorName: "Белый", finish: "Матовая", coverage: "8–10 м²/кг", drying: "1 час", type: "Акриловая краска", tint: true,
    variants: [["4 кг", 4, "кг", 37500], ["10 кг", 10, "кг", 86000], ["25 кг", 25, "кг", 198000]] },
  { name: "Alpina Expert Ceiling", brand: "Alpina", cat: "walls-ceilings", color: "#FAFAF7", colorName: "Белоснежный", finish: "Глубокоматовая", coverage: "7 м²/л", drying: "4 часа", type: "Краска для потолков",
    variants: [["2,5 л", 2.5, "л", 142000], ["10 л", 10, "л", 486000]] },
  { name: "Tikkurila Harmony", brand: "Tikkurila", cat: "bedroom", color: "#E9E2D6", colorName: "Белый", finish: "Глубокоматовая", coverage: "8–10 м²/л", drying: "1 час", type: "Интерьерная краска", tint: true, featured: true, isNew: true,
    variants: [["0,9 л", 0.9, "л", 132000], ["2,7 л", 2.7, "л", 356000], ["9 л", 9, "л", 1085000]] },
  { name: "Dulux Bindo 7", brand: "Dulux", cat: "walls-ceilings", color: "#F1EEE7", colorName: "Белый", finish: "Матовая", coverage: "10 м²/л", drying: "1 час", type: "Моющаяся интерьерная краска", tint: true,
    variants: [["2,5 л", 2.5, "л", 298000], ["9 л", 9, "л", 948000]] },
  // Цветные, декоративные
  { name: "Marshall Akrikor Color", brand: "Marshall", cat: "acrylic-color", color: "#C46A4A", colorName: "Терракота", finish: "Полуматовая", coverage: "10 м²/л", drying: "2 часа", type: "Цветная акриловая краска",
    variants: [["0,75 л", 0.75, "л", 58000], ["2,5 л", 2.5, "л", 164000]] },
  { name: "Polisan Elegans Oil", brand: "Polisan", cat: "oil-color", color: "#2F5D62", colorName: "Морская волна", finish: "Глянцевая", coverage: "12 м²/л", drying: "8 часов", type: "Масляная краска",
    variants: [["0,75 л", 0.75, "л", 72000], ["2,5 л", 2.5, "л", 214000]] },
  { name: "Color Expert Колер универсальный", brand: "Color Expert", cat: "tints", color: "#1F4E79", colorName: "Синий", type: "Колеровочная паста",
    variants: [["100 мл", 100, "мл", 18000], ["500 мл", 500, "мл", 72000]] },
  { name: "Marshall Velour Silk", brand: "Marshall", cat: "silk-effect", color: "#C9B79C", colorName: "Шампань", finish: "Перламутровая", coverage: "6–8 м²/кг", drying: "6 часов", type: "Декоративная штукатурка «Шёлк»", isNew: true, featured: true,
    variants: [["1 кг", 1, "кг", 168000], ["5 кг", 5, "кг", 795000]],
    desc: "Декоративное покрытие с эффектом мокрого шёлка. Мягкий перламутровый перелив меняется в зависимости от освещения." },
  { name: "Polisan Travertino Sand", brand: "Polisan", cat: "sand-effect", color: "#D8CBB3", colorName: "Песочный", finish: "Матовая", coverage: "1–1,5 кг/м²", drying: "24 часа", type: "Декоративная штукатурка «Песок»",
    variants: [["15 кг", 15, "кг", 465000], ["25 кг", 25, "кг", 742000]] },
  { name: "AURA Beton Loft", brand: "Decor", cat: "concrete-effect", color: "#9A9A94", colorName: "Серый бетон", finish: "Матовая", coverage: "1 кг/м²", drying: "12 часов", type: "Декоративная штукатурка «Бетон»", featured: true,
    variants: [["5 кг", 5, "кг", 285000], ["15 кг", 15, "кг", 798000]] },
  { name: "Polisan Epoxy Clear 2K", brand: "Polisan", cat: "epoxy", color: "#E8EEF0", colorName: "Прозрачный", finish: "Глянцевая", drying: "24 часа", type: "Двухкомпонентная эпоксидная смола",
    variants: [["1,5 кг", 1.5, "кг", 245000], ["7 кг", 7, "кг", 1050000]] },
  { name: "Marshall Floor Paint", brand: "Marshall", cat: "floor-paints", color: "#7A5A43", colorName: "Коричневый", finish: "Полуглянцевая", coverage: "8 м²/л", drying: "6 часов", type: "Краска для пола",
    variants: [["2,5 л", 2.5, "л", 198000], ["10 л", 10, "л", 742000]] },
  // Фасад
  { name: "Marshall Akrikor Akrilik 4 сезона", brand: "Marshall", cat: "facade-paints", color: "#F0ECE2", colorName: "Белый", finish: "Полуматовая", coverage: "10–12 м²/л", drying: "2 часа", type: "Фасадная акриловая краска", tint: true, featured: true,
    variants: [["2,5 л", 2.5, "л", 98000], ["7,5 л", 7.5, "л", 268000], ["15 л", 15, "л", 351000]] },
  { name: "Alpina Fassadenweiss", brand: "Alpina", cat: "facade-paints", color: "#F7F6F1", colorName: "Белый", finish: "Матовая", coverage: "6 м²/л", drying: "4 часа", type: "Фасадная краска", tint: true,
    variants: [["10 л", 10, "л", 612000]] },
  { name: "Polisan Facade Granit", brand: "Polisan", cat: "facade-plaster", color: "#BFB6A6", colorName: "Гранит", finish: "Матовая", coverage: "2,5 кг/м²", drying: "24 часа", type: "Фасадная декоративная штукатурка",
    variants: [["25 кг", 25, "кг", 386000]] },
  { name: "Tikkurila Valtti Color", brand: "Tikkurila", cat: "varnish-impregnation", color: "#8B5A2B", colorName: "Тик", finish: "Полуматовая", coverage: "8–12 м²/л", drying: "12 часов", type: "Лессирующий антисептик", tint: true,
    variants: [["0,9 л", 0.9, "л", 168000], ["2,7 л", 2.7, "л", 452000]] },
  { name: "Marshall Road Line", brand: "Marshall", cat: "road-paints", color: "#F2C230", colorName: "Жёлтый", finish: "Матовая", coverage: "3–4 м²/кг", drying: "30 минут", type: "Краска для дорожной разметки",
    variants: [["25 кг", 25, "кг", 615000]] },
  // Эмали
  { name: "Polisan Perla Gri грунт-эмаль по металлу", brand: "Polisan", cat: "metal-enamel", color: "#8E9196", colorName: "Серый", finish: "Матовая", coverage: "10 м²/л", drying: "4 часа", type: "Грунт-эмаль",
    variants: [["0,75 л", 0.75, "л", 96000], ["2,5 л", 2.5, "л", 299000]] },
  { name: "Tikkurila Miranol", brand: "Tikkurila", cat: "metal-enamel", color: "#1C1C1C", colorName: "Чёрный", finish: "Глянцевая", coverage: "12 м²/л", drying: "8 часов", type: "Алкидная эмаль",
    variants: [["0,9 л", 0.9, "л", 138000], ["2,7 л", 2.7, "л", 378000]] },
  { name: "Marshall Rust 3в1", brand: "Marshall", cat: "rust-enamel", color: "#3A5A40", colorName: "Зелёный", finish: "Полуглянцевая", coverage: "9 м²/л", drying: "6 часов", type: "Эмаль по ржавчине 3 в 1", isNew: true,
    variants: [["0,75 л", 0.75, "л", 112000], ["2,5 л", 2.5, "л", 336000]] },
  { name: "Dulux Wood Enamel", brand: "Dulux", cat: "wood-enamel", color: "#FFFFFF", colorName: "Белый", finish: "Глянцевая", coverage: "14 м²/л", drying: "6 часов", type: "Эмаль для дерева",
    variants: [["0,75 л", 0.75, "л", 124000]] },
  // Дерево
  { name: "Tikkurila Pinjasto", brand: "Tikkurila", cat: "wood-impregnation", color: "#B98A5E", colorName: "Сосна", finish: "Матовая", coverage: "6–10 м²/л", drying: "4 часа", type: "Пропитка для дерева",
    variants: [["2,7 л", 2.7, "л", 286000], ["9 л", 9, "л", 862000]] },
  { name: "Polisan Wood Filler", brand: "Polisan", cat: "wood-putty", color: "#C8A27A", colorName: "Бук", type: "Шпатлёвка по дереву",
    variants: [["250 г", 250, "г", 34000], ["1 кг", 1, "кг", 98000]] },
  { name: "Marshall Parke Vernik", brand: "Marshall", cat: "wood-varnish", color: "#EEDCB8", colorName: "Бесцветный", finish: "Полуглянцевая", coverage: "10 м²/л", drying: "6 часов", type: "Паркетный лак",
    variants: [["0,75 л", 0.75, "л", 118000], ["2,5 л", 2.5, "л", 352000]] },
  // Пены и герметики
  { name: "Akfix 805 Pro", brand: "Akfix", cat: "gun-foam", color: "#F0E2A8", type: "Монтажная пена под пистолет", variants: [["750 мл", 750, "мл", 62000, 120]] },
  { name: "Akfix 805 ручная", brand: "Akfix", cat: "hand-foam", color: "#F0E2A8", type: "Монтажная пена", variants: [["500 мл", 500, "мл", 42000, 90]] },
  { name: "Akfix Foam Cleaner", brand: "Akfix", cat: "foam-cleaners", color: "#DDE6EE", type: "Очиститель монтажной пены", variants: [["500 мл", 500, "мл", 36000]] },
  { name: "Bostik Silicone Sanitary", brand: "Bostik", cat: "bath-sealants", color: "#FFFFFF", colorName: "Белый", type: "Санитарный силиконовый герметик", variants: [["280 мл", 280, "мл", 54000, 200]] },
  { name: "Akfix 100E Universal", brand: "Akfix", cat: "silicone-sealants", color: "#F2F2F2", colorName: "Прозрачный", type: "Силиконовый герметик", variants: [["310 мл", 310, "мл", 38000, 150]] },
  { name: "Bostik Acrylic Seal", brand: "Bostik", cat: "acrylic-sealants", color: "#FAFAFA", colorName: "Белый", type: "Акриловый герметик", variants: [["310 мл", 310, "мл", 32000]] },
  { name: "Akfix Fire Sealant 1500°C", brand: "Akfix", cat: "heat-sealants", color: "#3B3B3B", colorName: "Чёрный", type: "Термостойкий герметик", variants: [["310 мл", 310, "мл", 68000]] },
  { name: "Storch Пистолет для пены Profi", brand: "Storch", cat: "sealant-guns", color: "#2E3A46", type: "Пистолет для монтажной пены", variants: [["1 шт", 1, "шт", 186000]] },
  // Клеи
  { name: "Akfix Liquid Nails", brand: "Akfix", cat: "liquid-nails", color: "#EFE7D4", type: "Жидкие гвозди", variants: [["310 мл", 310, "мл", 46000]] },
  { name: "Bostik Universal Glue", brand: "Bostik", cat: "universal-glue", color: "#F4D35E", type: "Универсальный клей", variants: [["125 мл", 125, "мл", 39000]] },
  { name: "Knauf Флизен", brand: "Knauf", cat: "wallpaper-glue", color: "#E6EEF4", type: "Клей для флизелиновых обоев", variants: [["500 г", 500, "г", 72000]] },
  // Ленты
  { name: "Storch Малярная лента 48 мм", brand: "Storch", cat: "masking-tape", color: "#E8D9A8", type: "Малярная лента", variants: [["48 мм × 50 м", 50, "м", 32000, 300]] },
  { name: "Storch Деликатная лента Washi", brand: "Storch", cat: "delicate-tape", color: "#9BC3D6", type: "Деликатная малярная лента", variants: [["30 мм × 50 м", 50, "м", 58000]] },
  { name: "Color Expert Плёнка с лентой", brand: "Color Expert", cat: "protective-film", color: "#E9EEF0", type: "Защитная плёнка с малярной лентой", variants: [["550 мм × 20 м", 20, "м", 28000], ["2700 мм × 20 м", 20, "м", 54000]] },
  { name: "Mirka Abranet P120", brand: "Mirka", cat: "sandpaper", color: "#D6D0C4", type: "Шлифовальная сетка", variants: [["1 шт", 1, "шт", 12000], ["Упаковка 50 шт", 50, "шт", 480000]] },
  // Подготовка
  { name: "Marshall Universal Astar", brand: "Marshall", cat: "primers", color: "#EDEAE3", type: "Грунт-краска универсальная", featured: true,
    variants: [["2,5 л", 2.5, "л", 96000], ["7,5 л", 7.5, "л", 248000], ["15 л", 15, "л", 325000]] },
  { name: "Danogips FirstCoat", brand: "Danogips", cat: "primers", color: "#F1EFEA", type: "Укрывающая грунт-краска", variants: [["15 кг", 15, "кг", 765000]] },
  { name: "Polisan Polizolan Astar", brand: "Polisan", cat: "primers", color: "#F6F6F2", type: "Изолирующая грунтовка", isNew: true, variants: [["2,5 л", 2.5, "л", 99970]] },
  { name: "Polisan Tiner 2000", brand: "Polisan", cat: "thinners", color: "#DCE9EF", type: "Растворитель", variants: [["1 л", 1, "л", 42000], ["5 л", 5, "л", 168000]] },
  { name: "Knauf Rotband Finish", brand: "Knauf", cat: "putty", color: "#F2F0EC", type: "Финишная гипсовая шпатлёвка", variants: [["5 кг", 5, "кг", 68000], ["25 кг", 25, "кг", 198000]] },
  { name: "Danogips Dano Top 4", brand: "Danogips", cat: "putty", color: "#F4F3EF", type: "Готовая финишная шпатлёвка", variants: [["16,5 кг", 16.5, "кг", 312000], ["28 кг", 28, "кг", 498000]] },
  { name: "Knauf Флехендихт", brand: "Knauf", cat: "waterproofing", color: "#5D7A8C", type: "Гидроизоляционная мастика", variants: [["5 кг", 5, "кг", 348000]] },
  { name: "Storch Стеклосетка 5×5", brand: "Storch", cat: "mesh", color: "#E9E3C9", type: "Армирующая сетка", variants: [["1 × 50 м", 50, "м", 168000]] },
  // Инструменты
  { name: "Color Expert Кисть плоская 50 мм", brand: "Color Expert", cat: "universal-brushes", color: "#B48A60", type: "Малярная кисть", variants: [["25 мм", 25, "мм", 15000], ["50 мм", 50, "мм", 25000], ["75 мм", 75, "мм", 34000]] },
  { name: "Storch Макловица Profi", brand: "Storch", cat: "maklovitsy", color: "#C8A27A", type: "Макловица", variants: [["30×100 мм", 1, "шт", 76000]] },
  { name: "Storch Набор кистей Allround", brand: "Storch", cat: "brush-sets", color: "#9C7A54", type: "Набор кистей (5 шт)", variants: [["5 шт", 5, "шт", 145000]] },
  { name: "Decor Бархатный валик", brand: "Decor", cat: "paint-rollers", color: "#7B8FA1", type: "Малярный валик", variants: [["18 см", 18, "см", 48000], ["25 см", 25, "см", 65000]] },
  { name: "Storch Валик Microfaser", brand: "Storch", cat: "paint-rollers", color: "#5E7487", type: "Малярный валик из микрофибры", featured: true, variants: [["25 см", 25, "см", 128000]] },
  { name: "Decor Фактурный валик «Кора»", brand: "Decor", cat: "texture-rollers", color: "#8A6F55", type: "Фактурный валик", variants: [["18 см", 18, "см", 92000]] },
  { name: "Storch Игольчатый валик", brand: "Storch", cat: "special-rollers", color: "#6D6D6D", type: "Игольчатый валик для наливных полов", variants: [["50 см", 50, "см", 214000]] },
  { name: "Storch Телескопическая ручка", brand: "Storch", cat: "roller-accessories", color: "#3D4A57", type: "Удлинитель для валика", variants: [["1–2 м", 2, "м", 118000], ["2–4 м", 4, "м", 196000]] },
  { name: "Color Expert Кювета малярная", brand: "Color Expert", cat: "paint-trays", color: "#2E6E8E", type: "Ёмкость для краски", variants: [["Для валика 25 см", 1, "шт", 22000]] },
  { name: "Storch Шпатель нержавеющий", brand: "Storch", cat: "facade-spatulas", color: "#A9B4BE", type: "Фасадный шпатель", variants: [["60 см", 60, "см", 676000], ["80 см", 80, "см", 812000], ["100 см", 100, "см", 968000]] },
  { name: "Storch Кельма венецианская", brand: "Storch", cat: "trowels", color: "#9BA6B0", type: "Кельма для декоративных штукатурок", variants: [["200 мм", 200, "мм", 186000], ["240 мм", 240, "мм", 214000]] },
  { name: "Шпатель для внутренних углов регулируемый", brand: "Storch", cat: "special-spatulas", color: "#8F9BA5", type: "Угловой шпатель", variants: [["1 шт", 1, "шт", 570000]] },
  { name: "Decor Набор для венецианской штукатурки", brand: "Decor", cat: "decorative-tools", color: "#B79C7E", type: "Набор декоративных инструментов", variants: [["Набор", 1, "шт", 324000]] },
  { name: "Color Expert Набор маляра", brand: "Color Expert", cat: "tool-kits", color: "#4F6D7A", type: "Набор: валик, кювета, кисти, лента", isNew: true, variants: [["Набор", 1, "шт", 118000]] },
  // Оборудование
  { name: "Graco Ultra Max II 695", brand: "Graco", cat: "spray-machines", color: "#C8102E", type: "Безвоздушный окрасочный аппарат", featured: true, variants: [["1 шт", 1, "шт", 48500000, 2]],
    desc: "Профессиональный безвоздушный окрасочный аппарат для фасадных и интерьерных работ большого объёма. Производительность до 2,8 л/мин." },
  { name: "Graco SG3 пистолет", brand: "Graco", cat: "spray-guns", color: "#2B2B2B", type: "Пистолет для безвоздушного аппарата", variants: [["1 шт", 1, "шт", 2450000, 4]] },
  { name: "Graco RAC X сопла", brand: "Graco", cat: "spray-guns", color: "#2F6FB3", type: "Сопло безвоздушного распыления", variants: [["517", 517, "", 715000], ["619", 619, "", 715000]] },
  { name: "Mirka DEROS 650CV", brand: "Mirka", cat: "sanding-tools", color: "#F5B800", type: "Эксцентриковая шлифмашина", variants: [["1 шт", 1, "шт", 9850000, 3]] },
  { name: "Storch Лазерный уровень", brand: "Storch", cat: "measuring-tools", color: "#E35205", type: "Лазерный нивелир", variants: [["1 шт", 1, "шт", 1450000]] },
  { name: "Lossew Lamp P2 Ultra Pro", brand: "Lossew", cat: "inspection-lamps", color: "#222831", type: "Проявочная лампа маляра", isNew: true, variants: [["1 шт", 1, "шт", 876000, 6]] },
  { name: "Storch Миксер строительный", brand: "Storch", cat: "power-tools", color: "#2D3E50", type: "Строительный миксер 1400 Вт", variants: [["1 шт", 1, "шт", 2180000, 5]] },
];

// ───────────── Вспомогательные функции ─────────────

function slugify(s: string) {
  const map: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
  return s.toLowerCase().split("").map((c) => map[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);
const daysAhead = (n: number) => new Date(Date.now() + n * 86_400_000);

async function createCategories(nodes: CatNode[], parentId: string | null, map: Map<string, string>) {
  for (const [i, node] of nodes.entries()) {
    // Корневые разделы — переводы из node.tr, подкатегории — из content/i18n.ts
    const translations = node.tr
      ? Object.fromEntries(Object.entries(node.tr).map(([l, name]) => [l, { name }]))
      : toTranslations(CATEGORY_I18N[node.slug], "name");
    const cat = await prisma.category.create({
      data: {
        slug: node.slug, name: node.name, icon: node.icon, sortOrder: i, parentId, translations,
        description: parentId ? null : `${node.name} в магазине AURA: подбор по назначению, бренду и бюджету, доставка по Ташкенту и Узбекистану.`,
      },
    });
    map.set(node.slug, cat.id);
    if (node.children) await createCategories(node.children, cat.id, map);
  }
}

// ───────────── Основной сценарий ─────────────

async function main() {
  // Очистка в порядке зависимостей
  await prisma.$transaction([
    prisma.adminLog.deleteMany(), prisma.orderStatusLog.deleteMany(), prisma.orderDiscount.deleteMany(),
    prisma.orderItem.deleteMany(), prisma.order.deleteMany(), prisma.cartItem.deleteMany(), prisma.cart.deleteMany(),
    prisma.loyaltyEntry.deleteMany(), prisma.favorite.deleteMany(), prisma.review.deleteMany(),
    prisma.productRelation.deleteMany(), prisma.priceHistory.deleteMany(), prisma.discount.deleteMany(),
    prisma.productAttribute.deleteMany(), prisma.productImage.deleteMany(), prisma.productVariant.deleteMany(),
    prisma.product.deleteMany(), prisma.category.deleteMany(), prisma.brand.deleteMany(),
    prisma.session.deleteMany(), prisma.address.deleteMany(), prisma.user.deleteMany(), prisma.loyaltyLevel.deleteMany(),
    prisma.page.deleteMany(), prisma.newsPost.deleteMany(), prisma.callbackRequest.deleteMany(),
    prisma.subscriber.deleteMany(), prisma.setting.deleteMany(),
  ]);

  // Настройки магазина
  const settings: Record<string, string> = {
    "store.name": "AURA",
    "store.phone": "+998 (71) 200-00-00",
    "store.email": "hello@aura-demo.uz",
    "store.address": "г. Ташкент, Яшнабадский район (демо-адрес)",
    "store.hours": "Пн–Вс: 9:00–18:00",
    "delivery.courier": "45000",
    "delivery.express": "80000",
    "delivery.region": "100000",
    "delivery.freeFrom": "500000",
    "loyalty.maxSpendPercent": "30",
    "loyalty.expireDays": "365",
    "loyalty.welcomeBonus": "20000",
    "wholesale.discountPercent": "7",
  };
  await prisma.setting.createMany({ data: Object.entries(settings).map(([key, value]) => ({ key, value })) });

  // Уровни лояльности
  const levels = await Promise.all([
    { code: "START", name: "Старт", minSpend: 0, cashbackPercent: 1, color: "#9CA3AF", tr: ["起步", "Inicio", "Départ", "Start", "Base", "スタート", "스타트", "Бастау", "เริ่มต้น"] },
    { code: "SILVER", name: "Серебро", minSpend: 2_000_000, cashbackPercent: 2, color: "#94A3B8", tr: ["白银", "Plata", "Argent", "Srebro", "Argento", "シルバー", "실버", "Күміс", "ซิลเวอร์"] },
    { code: "GOLD", name: "Золото", minSpend: 7_000_000, cashbackPercent: 3, color: "#C9A227", tr: ["黄金", "Oro", "Or", "Złoto", "Oro", "ゴールド", "골드", "Алтын", "โกลด์"] },
    { code: "PLATINUM", name: "Платина", minSpend: 20_000_000, cashbackPercent: 5, color: "#5B6B7A", tr: ["铂金", "Platino", "Platine", "Platyna", "Platino", "プラチナ", "플래티넘", "Платина", "แพลทินัม"] },
  ].map((l, i) => {
    const langs = ["zh", "es", "fr", "pl", "it", "ja", "ko", "kk", "th"];
    const translations = Object.fromEntries(langs.map((lang, j) => [lang, { name: l.tr[j] }]));
    return prisma.loyaltyLevel.create({ data: { code: l.code, name: l.name, minSpend: l.minSpend, cashbackPercent: l.cashbackPercent, color: l.color, sortOrder: i, translations } });
  }));
  const levelByCode = Object.fromEntries(levels.map((l) => [l.code, l]));

  // Бренды и категории
  const brandIds = new Map<string, string>();
  for (const [name, country] of BRANDS) {
    const b = await prisma.brand.create({ data: { name, slug: slugify(name), country, description: `${name} — производитель лакокрасочных материалов и инструмента (${country}).` } });
    brandIds.set(name, b.id);
  }
  const catIds = new Map<string, string>();
  await createCategories(CATEGORIES, null, catIds);

  // Товары
  const productIds: string[] = [];
  for (const [i, p] of PRODUCTS.entries()) {
    const slug = slugify(p.name);
    const sku = `AU-${String(i + 1).padStart(4, "0")}`;
    const attrs: { code: string; name: string; value: string; isFilterable: boolean }[] = [
      { code: "type", name: "Тип продукта", value: p.type, isFilterable: false },
    ];
    if (p.colorName) attrs.push({ code: "color", name: "Цвет", value: p.colorName, isFilterable: true });
    if (p.finish) attrs.push({ code: "finish", name: "Степень блеска", value: p.finish, isFilterable: true });
    if (p.coverage) attrs.push({ code: "coverage", name: "Расход", value: p.coverage, isFilterable: false });
    if (p.drying) attrs.push({ code: "drying", name: "Время высыхания", value: p.drying, isFilterable: false });
    attrs.push({ code: "country", name: "Страна производства", value: BRANDS.find((b) => b[0] === p.brand)?.[1] ?? "—", isFilterable: true });
    if (p.color) attrs.push({ code: "swatch", name: "Образец цвета", value: p.color, isFilterable: false });

    const product = await prisma.product.create({
      data: {
        name: p.name, slug, sku, status: "ACTIVE",
        shortDescription: p.type,
        description: p.desc ?? `${p.type} ${p.brand}. Надёжный выбор для профессионального и домашнего ремонта: стабильное качество, удобное нанесение и предсказуемый результат.`,
        usage: p.coverage ? "Наносите на чистую, сухую, загрунтованную поверхность валиком, кистью или краскопультом в 2 слоя. Интервал между слоями — по инструкции производителя." : null,
        country: BRANDS.find((b) => b[0] === p.brand)?.[1],
        isNew: !!p.isNew, isFeatured: !!p.featured, isTintable: !!p.tint, isProductOfDay: !!p.day, sortOrder: i,
        brandId: brandIds.get(p.brand)!, categoryId: catIds.get(p.cat)!,
        seoTitle: `${p.name} — купить в Ташкенте | AURA`,
        seoDescription: `${p.type} ${p.name}: цена, характеристики, доставка по Ташкенту.`,
        variants: { create: p.variants.map(([label, amount, unit, price, stock], vi) => ({ sku: `${sku}-${vi + 1}`, label, amount, unit, price, stock: stock ?? 10 + ((i * 7 + vi * 3) % 40), isDefault: vi === 0, sortOrder: vi })) },
        attributes: { create: attrs.map((a, ai) => ({ ...a, sortOrder: ai })) },
      },
    });
    productIds.push(product.id);
  }
  const productBySlug = async (name: string) => (await prisma.product.findUniqueOrThrow({ where: { slug: slugify(name) } })).id;

  // Сопутствующие товары: краски → валики, кисти, лента, грунт
  const accessories = await Promise.all(["Decor Бархатный валик", "Color Expert Кисть плоская 50 мм", "Storch Малярная лента 48 мм", "Marshall Universal Astar", "Color Expert Кювета малярная"].map(productBySlug));
  const paintCats = ["walls-ceilings", "kitchen-bath", "bedroom", "kids-room", "living-room", "facade-paints"].map((s) => catIds.get(s)!);
  const paints = await prisma.product.findMany({ where: { categoryId: { in: paintCats } } });
  for (const paint of paints) {
    await prisma.productRelation.createMany({ data: accessories.filter((a) => a !== paint.id).map((toId, sortOrder) => ({ fromId: paint.id, toId, sortOrder })) });
  }

  // Акции (автоматические) и промокоды
  await prisma.discount.createMany({
    data: [
      { name: "Скидка 10% на Dulux", type: DiscountType.PERCENT, scope: DiscountScope.BRAND, value: 10, brandId: brandIds.get("Dulux"), startsAt: daysAgo(10), endsAt: daysAhead(20), badge: "−10% на Dulux" },
      { name: "−8% на Marshall", type: DiscountType.PERCENT, scope: DiscountScope.BRAND, value: 8, brandId: brandIds.get("Marshall"), startsAt: daysAgo(5), endsAt: daysAhead(25) },
      { name: "Товар дня", type: DiscountType.PERCENT, scope: DiscountScope.PRODUCT, value: 10, productId: await productBySlug("Marshall Export Mat"), startsAt: daysAgo(1), endsAt: daysAhead(1), badge: "Товар дня" },
      { name: "Распродажа инструмента", type: DiscountType.PERCENT, scope: DiscountScope.CATEGORY, value: 20, categoryId: catIds.get("spatulas"), startsAt: daysAgo(3), endsAt: daysAhead(14), badge: "Акция ограничена!" },
      { name: "Проявочная лампа −20%", type: DiscountType.PERCENT, scope: DiscountScope.PRODUCT, value: 20, productId: await productBySlug("Lossew Lamp P2 Ultra Pro"), startsAt: daysAgo(2), endsAt: daysAhead(10), badge: "Акция ограничена!" },
      { name: "Polisan Q1: цена недели", type: DiscountType.FIXED, scope: DiscountScope.PRODUCT, value: 39000, productId: await productBySlug("Polisan Q1 Lux Plastik"), startsAt: daysAgo(2), endsAt: daysAhead(5) },
      // Промокоды
      { name: "Скидка на первый заказ", code: "WELCOME10", type: DiscountType.PERCENT, scope: DiscountScope.ORDER, value: 10, maxDiscount: 150000, firstOrderOnly: true, perUserLimit: 1, startsAt: daysAgo(30), description: "10% на первый заказ, но не более 150 000 сум" },
      { name: "50 000 сум от 700 000", code: "AURA50", type: DiscountType.FIXED, scope: DiscountScope.ORDER, value: 50000, minOrderAmount: 700000, usageLimit: 500, startsAt: daysAgo(7), endsAt: daysAhead(60), description: "Скидка 50 000 сум при заказе от 700 000 сум" },
      { name: "Для мастеров", code: "MASTER15", type: DiscountType.PERCENT, scope: DiscountScope.ORDER, value: 15, minOrderAmount: 2000000, wholesaleOnly: true, startsAt: daysAgo(30), description: "15% для оптовых клиентов от 2 000 000 сум" },
      { name: "Истёкший промокод (для теста)", code: "SUMMER25", type: DiscountType.PERCENT, scope: DiscountScope.ORDER, value: 25, startsAt: daysAgo(200), endsAt: daysAgo(100) },
    ],
  });

  // Пользователи. Пароли демо — показываются на странице входа в админку.
  const admin = await prisma.user.create({ data: { phone: "+998900000001", name: "Администратор", passwordHash: hashPassword("admin123"), role: UserRole.ADMIN, loyaltyLevelId: levelByCode.START.id, consentAt: new Date(), consentVersion: "1.0" } });
  await prisma.user.create({ data: { phone: "+998900000002", name: "Менеджер Дилноза", passwordHash: hashPassword("manager123"), role: UserRole.MANAGER, loyaltyLevelId: levelByCode.START.id, consentAt: new Date(), consentVersion: "1.0" } });
  const customer = await prisma.user.create({ data: { phone: "+998901234567", name: "Азиз Каримов", email: "aziz@example.com", passwordHash: hashPassword("demo123"), loyaltyLevelId: levelByCode.GOLD.id, consentAt: daysAgo(120), consentVersion: "1.0",
    addresses: { create: [{ title: "Дом", street: "ул. Мустакиллик, 15", apartment: "кв. 42", isDefault: true }, { title: "Объект", street: "Чиланзар, 9-й квартал, 3" }] } } });
  const pro = await prisma.user.create({ data: { phone: "+998935556677", name: "ООО «СтройМастер»", passwordHash: hashPassword("demo123"), isWholesale: true, loyaltyLevelId: levelByCode.PLATINUM.id, consentAt: daysAgo(300), consentVersion: "1.0" } });

  // Заказы демо-клиента с историей баллов
  const variants = await prisma.productVariant.findMany({ include: { product: true }, take: 40, orderBy: { sku: "asc" } });
  const statuses: OrderStatus[] = ["COMPLETED", "COMPLETED", "COMPLETED", "DELIVERING", "CONFIRMED", "NEW", "CANCELLED"];
  let orderNo = 1000;
  let balance = 0;
  let spend = 0;
  for (const [i, status] of statuses.entries()) {
    const user = i === 2 ? pro : customer;
    const picks = [variants[(i * 5) % variants.length], variants[(i * 5 + 3) % variants.length]];
    const items = picks.map((v, k) => ({ v, qty: k + 1 + (i % 2) }));
    const subtotal = items.reduce((s, it) => s + it.v.price * it.qty, 0);
    const discountTotal = Math.round(subtotal * 0.05);
    const deliveryCost = subtotal - discountTotal >= 500000 ? 0 : 45000;
    const total = subtotal - discountTotal + deliveryCost;
    const earned = status === "COMPLETED" ? Math.floor(total * 0.03) : 0;
    const created = daysAgo(90 - i * 12);
    const order = await prisma.order.create({
      data: {
        number: `AU-${++orderNo}`, userId: user.id, status, paymentStatus: status === "COMPLETED" || status === "DELIVERING" ? PaymentStatus.PAID : PaymentStatus.PENDING,
        paymentMethod: [PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.CLICK, PaymentMethod.BANK_TRANSFER][i % 4],
        deliveryMethod: deliveryCost ? DeliveryMethod.COURIER : DeliveryMethod.PICKUP,
        customerName: user.name, customerPhone: user.phone, customerEmail: user.email, city: "Ташкент", address: deliveryCost ? "ул. Мустакиллик, 15, кв. 42" : null,
        subtotal, discountTotal, deliveryCost, total, bonusEarned: earned, createdAt: created,
        items: { create: items.map(({ v, qty }) => ({ productId: v.productId, variantId: v.id, name: v.product.name, variantLabel: v.label, sku: v.sku, basePrice: v.price, price: Math.round(v.price * 0.95), quantity: qty, total: Math.round(v.price * 0.95) * qty })) },
        statusHistory: { create: [{ status: "NEW", createdAt: created }, ...(status !== "NEW" ? [{ status, createdAt: daysAgo(88 - i * 12), changedBy: admin.id }] : [])] },
      },
    });
    if (earned && user.id === customer.id) {
      balance += earned; spend += total;
      await prisma.loyaltyEntry.create({ data: { userId: customer.id, type: LoyaltyEntryType.EARNED, amount: earned, description: `Начислено за заказ ${order.number}`, orderId: order.id, expiresAt: daysAhead(365 - (90 - i * 12)), createdAt: created } });
    }
  }
  await prisma.loyaltyEntry.create({ data: { userId: customer.id, type: LoyaltyEntryType.ADJUSTMENT, amount: 20000, description: "Приветственный бонус за регистрацию", createdAt: daysAgo(120), expiresAt: daysAhead(245) } });
  balance += 20000;
  // Сумма покупок демо-клиента условно увеличена, чтобы показать уровень «Золото»
  await prisma.user.update({ where: { id: customer.id }, data: { loyaltyBalance: balance, lifetimeSpend: spend + 7_200_000 } });
  await prisma.user.update({ where: { id: pro.id }, data: { lifetimeSpend: 24_500_000, loyaltyBalance: 186000 } });

  // Отзывы
  const reviewTargets = await Promise.all(["Marshall Export Mat", "Dulux Diamond Matt", "Tikkurila Harmony", "Storch Валик Microfaser"].map(productBySlug));
  const reviewTexts = [
    ["Азиз", 5, "Отлично ложится в два слоя, без разводов. Запаха почти нет — красили спальню и в тот же день там спали."],
    ["Мадина", 4, "Хорошая краска, но на тёмный оттенок понадобился третий слой. Колеровку сделали быстро."],
    ["Сергей", 5, "Беру для объектов постоянно. Стабильное качество от партии к партии."],
  ] as const;
  for (const productId of reviewTargets) {
    for (const [authorName, rating, text] of reviewTexts) {
      await prisma.review.create({ data: { productId, authorName, rating, text, isApproved: true, createdAt: daysAgo(rating * 7) } });
    }
    await prisma.product.update({ where: { id: productId }, data: { ratingAvg: 4.7, ratingCount: reviewTexts.length } });
  }
  await prisma.review.create({ data: { productId: reviewTargets[0], authorName: "Гость", rating: 3, text: "Отзыв на модерации — виден только в админке.", isApproved: false } });

  // Страницы и новости
  // Заголовки страниц переведены; тексты — на русском (на других языках показывается пометка)
  for (const page of [...LEGAL_PAGES, ...INFO_PAGES]) {
    await prisma.page.create({ data: { ...page, translations: toTranslations(PAGE_TITLE_I18N[page.slug], "title") } });
  }
  await prisma.newsPost.createMany({
    data: [
      { slug: "besplatnaya-kolerovka", title: "Бесплатная колеровка в магазине", excerpt: "Подберём любой из 10 000 оттенков по каталогам NCS, RAL и Tikkurila Symphony.", content: "При покупке интерьерной или фасадной краски колеровка в магазине — бесплатно. Принесите образец, и мы подберём оттенок с точностью до тона.", publishedAt: daysAgo(20) },
      { slug: "polimernye-poly", title: "Полимерные полы под ключ", excerpt: "Эпоксидные, полиуретановые и полиуретан-цементные покрытия для складов и производств.", content: "Специалисты рассчитают стоимость проекта и подберут систему покрытия под нагрузку и условия эксплуатации. Выезд на объект для сметы — бесплатно.", publishedAt: daysAgo(45) },
      { slug: "programma-loyalnosti", title: "Запускаем программу лояльности", excerpt: "Кешбэк до 5% баллами и оплата баллами до 30% заказа.", content: "Регистрируйтесь, получайте 20 000 приветственных баллов и копите кешбэк с каждой покупки. Чем больше покупок — тем выше уровень и процент кешбэка.", publishedAt: daysAgo(5) },
    ],
  });
  await prisma.callbackRequest.createMany({ data: [{ name: "Отабек", phone: "+998977771122", topic: "Расчёт краски на фасад 300 м²" }, { name: "Нигора", phone: "+998909998877", topic: "Колеровка Dulux", status: "IN_PROGRESS" }] });

  const counts = { categories: catIds.size, brands: brandIds.size, products: productIds.length, variants: await prisma.productVariant.count(), orders: statuses.length };
  console.log("Демо-данные созданы:", counts);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
