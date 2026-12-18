import type {
  DeliverySlots,
  Order,
  Recipe,
  RecipeSummary,
  RestockSuggestion,
  Promotion,
  TodoItem,
  Basket,
  BasketLine,
  Product,
  ProductDetail,
  ProductListSummary,
} from "../src/types";

type Shape = "bottle" | "box" | "round" | "jar" | "loaf";

const SHAPES: Record<Shape, string> = {
  bottle:
    '<rect x="84" y="28" width="32" height="26" rx="4"/><path d="M76 70c0-10 8-16 8-16h32s8 6 8 16v92a10 10 0 0 1-10 10H86a10 10 0 0 1-10-10z"/>',
  box: '<rect x="52" y="44" width="96" height="124" rx="8"/><rect x="52" y="44" width="96" height="30" rx="8" opacity=".55"/>',
  round:
    '<circle cx="100" cy="108" r="58"/><path d="M100 50c4-14 14-20 24-20-2 12-10 20-24 20z" opacity=".6"/>',
  jar: '<rect x="66" y="36" width="68" height="20" rx="5" opacity=".6"/><rect x="58" y="56" width="84" height="116" rx="16"/>',
  loaf: '<path d="M36 112c0-34 28-52 64-52s64 18 64 52v36a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z"/>',
};

/** A neutral, locally generated product picture as an SVG data URL. */
export function placeholderImage(shape: Shape, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#fff"/><g fill="${color}">${SHAPES[shape]}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

interface Seed {
  title: string;
  subtitle: string;
  brand: string;
  shape: Shape;
  color: string;
  price: number;
  promo?: number;
  unit?: [number, string];
  available?: boolean;
  quantity?: Product["quantity"];
  tags: string;
}

const SEEDS: Seed[] = [
  {
    title: "Halfvolle melk",
    subtitle: "1 l",
    brand: "Weidegoed",
    shape: "bottle",
    color: "#4f8fd6",
    price: 119,
    unit: [119, "l"],
    tags: "melk zuivel milk",
  },
  {
    title: "Volle melk",
    subtitle: "1 l",
    brand: "Weidegoed",
    shape: "bottle",
    color: "#2f5fa8",
    price: 129,
    promo: 99,
    unit: [99, "l"],
    tags: "melk zuivel milk",
  },
  {
    title: "Havermelk barista",
    subtitle: "1 l",
    brand: "Graanland",
    shape: "box",
    color: "#c9a26b",
    price: 229,
    unit: [229, "l"],
    tags: "melk haver plantaardig milk",
  },
  {
    title: "Karnemelk",
    subtitle: "1 l",
    brand: "Weidegoed",
    shape: "bottle",
    color: "#7fb8a4",
    price: 109,
    unit: [109, "l"],
    tags: "melk zuivel milk",
  },
  {
    title: "Chocolademelk vol",
    subtitle: "1 l",
    brand: "Cacaohuis",
    shape: "box",
    color: "#7a4a2b",
    price: 189,
    promo: 149,
    unit: [149, "l"],
    tags: "melk chocolade milk",
  },
  {
    title: "Griekse yoghurt naturel",
    subtitle: "500 g",
    brand: "Weidegoed",
    shape: "jar",
    color: "#9db7d9",
    price: 199,
    unit: [398, "kg"],
    tags: "yoghurt zuivel melk",
  },
  {
    title: "Roomboter ongezouten",
    subtitle: "250 g",
    brand: "Weidegoed",
    shape: "box",
    color: "#e3c44d",
    price: 289,
    unit: [1156, "kg"],
    tags: "boter zuivel",
  },
  {
    title: "Jong belegen kaas plakken",
    subtitle: "200 g",
    brand: "Kaasmakerij Noord",
    shape: "box",
    color: "#e8a93a",
    price: 349,
    promo: 279,
    unit: [1395, "kg"],
    tags: "kaas zuivel",
  },
  {
    title: "Scharreleieren M",
    subtitle: "10 stuks",
    brand: "Hoeve Zon",
    shape: "box",
    color: "#d9b38c",
    price: 319,
    unit: [32, "stuk"],
    tags: "eieren ei",
  },
  {
    title: "Volkoren brood heel",
    subtitle: "800 g",
    brand: "Bakkerij Korst",
    shape: "loaf",
    color: "#a8723d",
    price: 249,
    unit: [311, "kg"],
    tags: "brood volkoren",
  },
  {
    title: "Witte bolletjes",
    subtitle: "6 stuks",
    brand: "Bakkerij Korst",
    shape: "loaf",
    color: "#e0b77a",
    price: 159,
    unit: [27, "stuk"],
    tags: "brood bolletjes",
  },
  {
    title: "Bananen",
    subtitle: "per tros, ca. 1 kg",
    brand: "Vers",
    shape: "round",
    color: "#f1cf3b",
    price: 179,
    unit: [179, "kg"],
    tags: "fruit banaan bananen",
  },
  {
    title: "Elstar appels",
    subtitle: "1,5 kg",
    brand: "Vers",
    shape: "round",
    color: "#d9483b",
    price: 299,
    promo: 199,
    unit: [133, "kg"],
    tags: "fruit appel appels",
  },
  {
    title: "Sinaasappels",
    subtitle: "net 2 kg",
    brand: "Vers",
    shape: "round",
    color: "#f08a24",
    price: 349,
    unit: [175, "kg"],
    tags: "fruit sinaasappel",
  },
  {
    title: "Komkommer",
    subtitle: "per stuk",
    brand: "Vers",
    shape: "round",
    color: "#4c9a52",
    price: 89,
    unit: [89, "stuk"],
    tags: "groente komkommer",
  },
  {
    title: "Trostomaten",
    subtitle: "500 g",
    brand: "Vers",
    shape: "round",
    color: "#e0452f",
    price: 219,
    unit: [438, "kg"],
    tags: "groente tomaat tomaten",
  },
  {
    title: "Rundergehakt",
    subtitle: "per 100 g",
    brand: "Slagerij",
    shape: "box",
    color: "#b5483f",
    price: 109,
    unit: [1090, "kg"],
    quantity: { min: 3, max: 20, step: 1, default: 5 },
    tags: "vlees gehakt",
  },
  {
    title: "Kipfilet",
    subtitle: "400 g",
    brand: "Slagerij",
    shape: "box",
    color: "#e8b9a0",
    price: 549,
    unit: [1373, "kg"],
    available: false,
    tags: "vlees kip",
  },
  {
    title: "Spaghetti volkoren",
    subtitle: "500 g",
    brand: "Pastaio",
    shape: "box",
    color: "#c58f3d",
    price: 129,
    unit: [258, "kg"],
    tags: "pasta spaghetti",
  },
  {
    title: "Tomatensaus basilicum",
    subtitle: "400 g",
    brand: "Pastaio",
    shape: "jar",
    color: "#c7392b",
    price: 179,
    promo: 129,
    unit: [323, "kg"],
    tags: "pasta saus tomaat",
  },
  {
    title: "Pindakaas met stukjes",
    subtitle: "350 g",
    brand: "Notenbar",
    shape: "jar",
    color: "#b9772e",
    price: 269,
    unit: [769, "kg"],
    tags: "beleg pindakaas",
  },
  {
    title: "Hagelslag puur",
    subtitle: "400 g",
    brand: "Cacaohuis",
    shape: "box",
    color: "#4a2c1a",
    price: 199,
    unit: [498, "kg"],
    tags: "beleg hagelslag chocolade",
  },
  {
    title: "Koffiebonen medium roast",
    subtitle: "1 kg",
    brand: "Branderij Oost",
    shape: "box",
    color: "#5b3a26",
    price: 1299,
    promo: 999,
    unit: [999, "kg"],
    quantity: { min: 1, max: 4, step: 1, default: 1 },
    tags: "koffie bonen",
  },
  {
    title: "Groene thee",
    subtitle: "20 zakjes",
    brand: "Theetuin",
    shape: "box",
    color: "#6aa84f",
    price: 149,
    unit: [7, "stuk"],
    tags: "thee",
  },
  {
    title: "Sinaasappelsap vers",
    subtitle: "1 l",
    brand: "Persfruit",
    shape: "bottle",
    color: "#f39c1f",
    price: 279,
    unit: [279, "l"],
    tags: "sap fruit sinaasappel",
  },
  {
    title: "Bruiswater",
    subtitle: "6 x 1,5 l",
    brand: "Bronbel",
    shape: "bottle",
    color: "#59b7d4",
    price: 359,
    unit: [40, "l"],
    quantity: { min: 1, max: 6, step: 1, default: 1 },
    tags: "water frisdrank",
  },
  {
    title: "Afwasmiddel citroen",
    subtitle: "500 ml",
    brand: "Blink",
    shape: "bottle",
    color: "#c9d444",
    price: 159,
    unit: [318, "l"],
    tags: "huishouden afwas",
  },
  {
    title: "Toiletpapier 3-laags",
    subtitle: "12 rollen",
    brand: "Zacht",
    shape: "box",
    color: "#b9c4d6",
    price: 599,
    promo: 449,
    unit: [37, "rol"],
    tags: "huishouden papier",
  },
  {
    title: "Basmatirijst",
    subtitle: "1 kg",
    brand: "Korrel",
    shape: "box",
    color: "#d8cfa7",
    price: 289,
    unit: [289, "kg"],
    tags: "rijst",
  },
  {
    title: "Kikkererwten",
    subtitle: "400 g",
    brand: "Korrel",
    shape: "jar",
    color: "#d6b46a",
    price: 99,
    unit: [248, "kg"],
    tags: "peulvruchten kikkererwten",
  },
];

export const PRODUCTS: Product[] = SEEDS.map((seed, index) => ({
  sku: `DEMO${String(1001 + index)}`,
  title: seed.title,
  subtitle: seed.subtitle,
  brand: seed.brand,
  image: placeholderImage(seed.shape, seed.color),
  link: null,
  price: seed.price,
  promo_price: seed.promo ?? null,
  unit_price: seed.unit ? { price: seed.unit[0], unit: seed.unit[1] } : null,
  available: seed.available ?? true,
  quantity: seed.quantity ?? { min: 1, max: 99, step: 1, default: 1 },
}));

const TAGS = new Map(PRODUCTS.map((product, index) => [product.sku, SEEDS[index]?.tags ?? ""]));

export function searchProducts(query: string): Product[] {
  const needle = query.trim().toLowerCase();
  return PRODUCTS.filter((product) =>
    `${product.title} ${product.brand ?? ""} ${TAGS.get(product.sku) ?? ""}`
      .toLowerCase()
      .includes(needle),
  );
}

const SUGGESTIONS = [
  "melk",
  "melk halfvol",
  "melkchocolade",
  "havermelk",
  "brood",
  "bananen",
  "appels",
  "kaas",
  "koffie",
  "pasta",
  "pindakaas",
  "tomaten",
  "yoghurt",
  "thee",
  "rijst",
];

export function suggest(query: string): string[] {
  const needle = query.trim().toLowerCase();
  return SUGGESTIONS.filter((suggestion) => suggestion.includes(needle)).slice(0, 6);
}

export const LISTS: (ProductListSummary & { skus: string[] })[] = [
  {
    id: "list-week",
    title: "Weekboodschappen",
    product_count: 9,
    skus: [0, 5, 8, 9, 11, 14, 15, 18, 19].map((i) => `DEMO${String(1001 + i)}`),
  },
  {
    id: "list-breakfast",
    title: "Ontbijt",
    product_count: 5,
    skus: [2, 5, 10, 20, 21].map((i) => `DEMO${String(1001 + i)}`),
  },
  { id: "list-party", title: "Verjaardag", product_count: 0, skus: [] },
];

export const EARLIER_SKUS = PRODUCTS.map((product) => product.sku).filter(
  (_, index) => index % 5 !== 3,
);

const MINIMUM_ORDER = 50;

export function productBySku(sku: string): Product | undefined {
  return PRODUCTS.find((product) => product.sku === sku);
}

/** Invented details; dairy products get milk as allergen to show the allergen chips. */
export function productDetailBySku(sku: string): ProductDetail | undefined {
  const product = productBySku(sku);
  if (!product) {
    return undefined;
  }
  const dairy = /melk|kaas|yoghurt|boter/i.test(product.title);
  const index = PRODUCTS.indexOf(product);
  return {
    ...product,
    link: `https://www.jumbo.com/producten/${sku}`,
    ean: `87100000${String(10000 + index)}`,
    description: `${product.title}, lekker voor elke dag.`,
    ingredients: dairy ? ["Halfvolle MELK"] : [product.title.split(" ").at(-1) ?? product.title],
    allergens: { contains: dairy ? ["melk"] : [], may_contain: dairy ? [] : ["noten"] },
    nutri_score: "ABCDE"[index % 5] ?? null,
    storage: "Koel en droog bewaren.",
    preparation: null,
    origin: "Nederland",
    safety_warning: null,
  };
}

export function buildBasket(quantities: ReadonlyMap<string, number>): Basket {
  const lines: BasketLine[] = [];
  let itemCents = 0;
  let discountCents = 0;
  for (const [sku, quantity] of quantities) {
    const product = productBySku(sku) ?? null;
    lines.push({ id: `line-${sku}`, sku, quantity, product });
    const price = product?.price ?? 0;
    itemCents += price * quantity;
    discountCents += (price - (product?.promo_price ?? price)) * quantity;
  }
  const total = (itemCents - discountCents) / 100;
  return {
    lines,
    line_count: lines.length,
    total: total.toFixed(2),
    item_total: (itemCents / 100).toFixed(2),
    discount: (discountCents / 100).toFixed(2),
    currency: "EUR",
    minimum_order: {
      home_delivery: { reached: total >= MINIMUM_ORDER, amount: MINIMUM_ORDER.toFixed(2) },
      collection: { reached: true, amount: "0.00" },
    },
  };
}

const HOUR = 3_600_000;

function at(dayOffset: number, hour: number): Date {
  const time = new Date();
  time.setDate(time.getDate() + dayOffset);
  time.setHours(hour, 0, 0, 0);
  return time;
}

/** Invented orders around today: one on its way, one open and two delivered. */
export function demoOrders(): Order[] {
  const now = new Date();
  const today = at(0, now.getHours());
  const order = (id: string, start: Date, overrides: Partial<Order> = {}): Order => ({
    id,
    status: "open",
    stage: "open",
    delivery_type: "home_delivery",
    start: start.toISOString(),
    end: new Date(start.getTime() + HOUR).toISOString(),
    cutoff: new Date(start.getTime() - 20 * HOUR).toISOString(),
    delivery_date: start.toISOString(),
    total: "54.31",
    currency: "EUR",
    eta: null,
    missing: null,
    ...overrides,
  });
  return [
    order("9100231", today, {
      status: "ready_for_delivery",
      stage: "out_for_delivery",
      total: "87.45",
      eta: {
        state: "see_you_soon",
        stops_ahead: 3,
        start: new Date(today.getTime() + 10 * 60_000).toISOString(),
        end: new Date(today.getTime() + 40 * 60_000).toISOString(),
      },
    }),
    order("9100245", at(3, 18)),
    order("9100178", at(-6, 10), {
      status: "completed",
      stage: "collected",
      delivery_type: "collection",
      total: "42.10",
      missing: {
        missing_products: [
          { sku: "DEMO1001", title: "Halfvolle melk", quantity: 2, unit: "pieces" },
        ],
        substituted_products: [
          {
            sku: "DEMO1012",
            title: "Bananen",
            quantity: 1,
            unit: "pieces",
            substituted_by: [
              { sku: "DEMO1013", title: "Biologische bananen", quantity: 1, unit: "pieces" },
            ],
          },
        ],
      },
    }),
    order("9100102", at(-13, 19), { status: "completed", stage: "delivered", total: "63.12" }),
  ];
}

export const PROMOTIONS: Promotion[] = [
  {
    id: "demo-promo-1",
    title: "10% off your next order",
    description: "Spend 50 euros or more on groceries and get 10% off.",
    start: at(-3, 0).toISOString(),
    end: at(11, 23).toISOString(),
  },
  {
    id: "demo-promo-2",
    title: "Free delivery",
    description: "Your next home delivery is on us.",
    start: null,
    end: at(6, 23).toISOString(),
  },
  {
    id: "demo-promo-3",
    title: "Double points on fruit",
    description: null,
    start: at(0, 0).toISOString(),
    end: at(7, 23).toISOString(),
  },
];

export const SHOPPING_LIST: TodoItem[] = [
  {
    uid: "item-1",
    summary: "Bananen",
    status: "needs_action",
    description: "Aardappelen, groente en fruit",
  },
  {
    uid: "item-5",
    summary: "Komkommer",
    status: "needs_action",
    description: "Aardappelen, groente en fruit",
  },
  {
    uid: "item-4",
    summary: "Halfvolle melk",
    status: "completed",
    description: "Zuivel, boter en eieren",
  },
  {
    uid: "item-2",
    summary: "Koffiebonen medium roast",
    status: "needs_action",
    description: "Koffie en thee",
  },
  { uid: "item-3", summary: "Kitchen roll", status: "needs_action", description: null },
];

const sku = (index: number): string => `DEMO${String(1001 + index)}`;

export const RECIPES: RecipeSummary[] = [
  {
    id: "1001020",
    title: "Spaghetti bolognese",
    url: "https://www.jumbo.com/recepten/spaghetti-bolognese-1001020",
    image: placeholderImage("round", "#c0392b"),
    cooking_time: 30,
    persons: 4,
  },
  {
    id: "1001021",
    title: "Tomatensoep met gehaktballetjes",
    url: "https://www.jumbo.com/recepten/tomatensoep-1001021",
    image: placeholderImage("jar", "#e67e22"),
    cooking_time: 45,
    persons: 4,
  },
  {
    id: "1001022",
    title: "Kip met rijst en komkommersalade",
    url: "https://www.jumbo.com/recepten/kip-rijst-1001022",
    image: placeholderImage("box", "#27ae60"),
    cooking_time: 25,
    persons: 2,
  },
];

export function searchRecipes(query: string): RecipeSummary[] {
  const needle = query.trim().toLowerCase();
  return RECIPES.filter((recipe) => recipe.title.toLowerCase().includes(needle) || !needle);
}

/** An invented recipe whose product quantities scale with the portions. */
export function recipeById(id: string, portions: number): Recipe | undefined {
  const summary = RECIPES.find((recipe) => recipe.id === id);
  if (!summary) {
    return undefined;
  }
  const scale = (amount: number): number => Math.max(1, Math.round((amount * portions) / 4));
  return {
    ...summary,
    description: "Een klassieker voor doordeweeks, klaar in een half uur.",
    ingredients: [
      {
        name: "Spaghetti",
        amount: `${String(scale(400))} g`,
        quantity: scale(1),
        product: productBySku(sku(18)) ?? null,
      },
      {
        name: "Rundergehakt",
        amount: `${String(scale(300))} g`,
        quantity: scale(3),
        product: productBySku(sku(16)) ?? null,
      },
      {
        name: "Tomatensaus",
        amount: "1 pot",
        quantity: scale(1),
        product: productBySku(sku(19)) ?? null,
      },
      {
        name: "Trostomaten",
        amount: "4 stuks",
        quantity: 1,
        product: productBySku(sku(15)) ?? null,
      },
      { name: "Kipfilet", amount: "200 g", quantity: 1, product: productBySku(sku(17)) ?? null },
      { name: "Water", amount: "2 l", quantity: 1, product: null },
    ],
    instructions: [
      "Kook de spaghetti volgens de aanwijzingen op de verpakking.",
      "Bak het gehakt rul en voeg de tomatensaus en de gesneden tomaten toe.",
      "Laat 10 minuten zachtjes koken en serveer met de spaghetti.",
    ],
  };
}

const isoDate = (offset: number): string => {
  const day = new Date(Date.now() + offset * 86_400_000);
  return `${String(day.getFullYear())}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
};

export function restockSuggestions(): RestockSuggestion[] {
  return [
    [0, -1, 2],
    [9, 1, 1],
    [22, 3, 1],
    [11, 5, 1],
  ].map(([index = 0, offset = 0, quantity = 1]) => {
    const product = PRODUCTS[index];
    return {
      sku: product?.sku ?? "",
      title: product?.title ?? "",
      image: product?.image ?? null,
      last_bought: isoDate(offset - 12),
      expected: isoDate(offset),
      interval_days: 12,
      purchases: 6,
      quantity,
      confidence: "high",
      in_basket: false,
    };
  });
}

export function deliverySlots(): DeliverySlots {
  const slots = [1, 2, 3].flatMap((offset) =>
    [8, 10, 13, 17, 18, 19, 20].map((hour, index) => {
      const start = new Date(Date.now() + offset * 86_400_000);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(start.getTime() + (hour < 17 ? 2 : 1) * 3_600_000);
      const cutoff = new Date(start.getTime() - 6 * 3_600_000);
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        cutoff: cutoff.toISOString(),
        price: hour >= 17 ? 5.95 : hour === 13 ? 2.95 : 3.95,
        available: !(offset === 1 && index > 3),
        tags: [],
      };
    }),
  );
  const open = slots.filter((slot) => slot.available);
  const cheapest = open.reduce<(typeof open)[number] | null>(
    (best, slot) => (best === null || slot.price < best.price ? slot : best),
    null,
  );
  return { slots, next_available: open[0] ?? null, cheapest };
}
