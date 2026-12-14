// Выборка товаров для витрины: фильтры, сортировка, пагинация, фасеты.
// Базовые условия (категория, бренд, поиск, статус) — в SQL; цены со скидками считаются в памяти,
// поэтому фильтр по цене и сортировки по цене/скидке выполняются после расчёта.
// Для демо-каталога (сотни товаров) это быстро; для десятков тысяч позиций цену со скидкой стоит хранить в БД.
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getAncestorMap } from "./catalog";
import { priceVariant, type DiscountRule, type PriceInfo } from "./pricing";
import { getCurrentUser } from "./session";
import { getNumberSetting } from "./settings";
import { localized } from "@/i18n";
import type { Locale } from "@/i18n/config";

// ───────────── Активные акции ─────────────

export const getActiveRules = cache(async (): Promise<DiscountRule[]> => {
  const now = new Date();
  const rows = await prisma.discount.findMany({
    where: { code: null, isActive: true, scope: { not: "ORDER" }, startsAt: { lte: now }, OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
  });
  return rows.map((r) => ({ id: r.id, name: localized(r, "name", "ru"), type: r.type, scope: r.scope, value: r.value, maxDiscount: r.maxDiscount, productId: r.productId, categoryId: r.categoryId, brandId: r.brandId, badge: r.badge, endsAt: r.endsAt }));
});

/** id «виртуальной» акции оптовой скидки — её нет в таблице Discount */
export const WHOLESALE_RULE_ID = "wholesale";

/**
 * Правила цены для текущего посетителя: автоматические акции + оптовая скидка для оптовиков.
 * Оптовая скидка не суммируется с акциями — как и они, участвует в выборе лучшей цены.
 */
export const getPricingRules = cache(async (): Promise<DiscountRule[]> => {
  const [rules, user] = await Promise.all([getActiveRules(), getCurrentUser()]);
  if (!user?.isWholesale) return rules;
  const percent = await getNumberSetting("wholesale.discountPercent");
  if (percent <= 0) return rules;
  return [...rules, { id: WHOLESALE_RULE_ID, name: `Оптовая скидка ${percent}%`, type: "PERCENT", scope: "ALL", value: percent, maxDiscount: null, productId: null, categoryId: null, brandId: null, badge: null, endsAt: null }];
});

// ───────────── Карточка товара для списков ─────────────

export const cardInclude = {
  brand: true,
  variants: { orderBy: { sortOrder: "asc" } },
  attributes: { where: { code: { in: ["swatch", "color", "finish", "country"] } } },
} satisfies Prisma.ProductInclude;

type ProductWithCard = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  type: string;
  brand: { name: string; slug: string };
  swatch: string;
  unit: string | null;
  isNew: boolean;
  isTintable: boolean;
  inStock: boolean;
  variantsCount: number;
  defaultVariantId: string;
  price: PriceInfo; // цена самого дешёвого варианта
  rating: number;
  ratingCount: number;
  createdAt: number;
  sortOrder: number;
  isFeatured: boolean;
  attrs: Record<string, string>; // color, finish, country — для фильтров
};

export async function toCards(products: ProductWithCard[], lang: Locale): Promise<ProductCardData[]> {
  const [rules, ancestors] = await Promise.all([getPricingRules(), getAncestorMap()]);
  return products
    .filter((p) => p.variants.length > 0)
    .map((p) => {
      const ctx = { id: p.id, brandId: p.brandId, categoryChain: ancestors.get(p.categoryId) ?? [p.categoryId] };
      // Цена «от» — по самому дешёвому варианту после скидки
      const priced = p.variants.map((v) => ({ v, price: priceVariant(v, ctx, rules) })).sort((a, b) => a.price.final - b.price.final);
      const cheapest = priced[0];
      const attrs = Object.fromEntries(p.attributes.map((a) => [a.code, a.value]));
      return {
        id: p.id,
        slug: p.slug,
        name: localized(p, "name", lang),
        type: localized(p, "shortDescription", lang),
        brand: { name: p.brand.name, slug: p.brand.slug },
        swatch: attrs.swatch ?? "#D8CFC4",
        unit: cheapest.v.unit,
        isNew: p.isNew,
        isTintable: p.isTintable,
        inStock: p.variants.some((v) => v.stock > 0),
        variantsCount: p.variants.length,
        defaultVariantId: (p.variants.find((v) => v.isDefault) ?? cheapest.v).id,
        price: cheapest.price,
        rating: p.ratingAvg,
        ratingCount: p.ratingCount,
        createdAt: p.createdAt.getTime(),
        sortOrder: p.sortOrder,
        isFeatured: p.isFeatured,
        attrs,
      };
    });
}

// ───────────── Список с фильтрами ─────────────

export const SORTS = ["popular", "price_asc", "price_desc", "new", "name", "discount"] as const;
export type SortKey = (typeof SORTS)[number];
export const PER_PAGE = [12, 24, 48] as const;

export type ListingFilters = {
  brands: string[]; // slug брендов
  colors: string[];
  finishes: string[];
  countries: string[];
  min?: number;
  max?: number;
  inStock: boolean;
  sale: boolean;
  isNew: boolean;
  sort: SortKey;
  page: number;
  perPage: number;
};

/** Разбор параметров адреса (?brand=a,b&min=100&sort=price_asc&page=2) */
export function parseFilters(sp: Record<string, string | string[] | undefined>): ListingFilters {
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const list = (k: string) => get(k).split(",").map((s) => s.trim()).filter(Boolean);
  const num = (k: string) => { const n = Number(get(k)); return Number.isFinite(n) && n > 0 ? n : undefined; };
  const sort = (SORTS as readonly string[]).includes(get("sort")) ? (get("sort") as SortKey) : "popular";
  const perPage = (PER_PAGE as readonly number[]).includes(Number(get("per"))) ? Number(get("per")) : 24;
  return {
    brands: list("brand"), colors: list("color"), finishes: list("finish"), countries: list("country"),
    min: num("min"), max: num("max"),
    inStock: get("stock") === "1", sale: get("sale") === "1", isNew: get("new") === "1",
    sort, page: Math.max(1, Math.floor(num("page") ?? 1)), perPage,
  };
}

export type Facet = { value: string; label: string; count: number };
export type Facets = { brands: Facet[]; colors: Facet[]; finishes: Facet[]; countries: Facet[]; priceMin: number; priceMax: number };

export type ListingResult = { items: ProductCardData[]; total: number; pages: number; facets: Facets };

type BaseQuery = { categoryIds?: string[]; brandId?: string; q?: string; onlySale?: boolean; onlyNew?: boolean; ids?: string[] };

function countFacet(cards: ProductCardData[], pick: (c: ProductCardData) => string | undefined, label?: (v: string) => string): Facet[] {
  const counts = new Map<string, number>();
  for (const c of cards) { const v = pick(c); if (v) counts.set(v, (counts.get(v) ?? 0) + 1); }
  return [...counts.entries()].map(([value, count]) => ({ value, label: label?.(value) ?? value, count })).sort((a, b) => a.label.localeCompare(b.label));
}

export async function listProducts(base: BaseQuery, f: ListingFilters, lang: Locale): Promise<ListingResult> {
  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };
  if (base.categoryIds) where.categoryId = { in: base.categoryIds };
  if (base.brandId) where.brandId = base.brandId;
  if (base.ids) where.id = { in: base.ids };
  if (base.onlyNew) where.isNew = true;
  if (base.q) {
    // Поиск по названию, артикулу, бренду и описанию (SQLite LIKE регистронезависим для латиницы;
    // для кириллицы дополнительно ищем варианты с заглавной первой буквой)
    const q = base.q.trim();
    const variants = [...new Set([q, q.toLowerCase(), q.charAt(0).toUpperCase() + q.slice(1).toLowerCase()])];
    where.OR = variants.flatMap((v) => [
      { name: { contains: v } }, { sku: { contains: v } }, { shortDescription: { contains: v } },
      { brand: { name: { contains: v } } }, { variants: { some: { sku: { contains: v } } } },
    ]);
  }

  const rows = await prisma.product.findMany({ where, include: cardInclude });
  let cards = await toCards(rows, lang);
  if (base.onlySale) cards = cards.filter((c) => c.price.discount > 0);

  // Фасеты считаются по базовой выборке — чтобы при выборе бренда не пропадали остальные бренды
  const brandNames = new Map(cards.map((c) => [c.brand.slug, c.brand.name]));
  const prices = cards.map((c) => c.price.final);
  const facets: Facets = {
    brands: countFacet(cards, (c) => c.brand.slug, (v) => brandNames.get(v) ?? v),
    colors: countFacet(cards, (c) => c.attrs.color),
    finishes: countFacet(cards, (c) => c.attrs.finish),
    countries: countFacet(cards, (c) => c.attrs.country),
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
  };

  // Применяем фильтры пользователя
  const filtered = cards.filter((c) =>
    (!f.brands.length || f.brands.includes(c.brand.slug)) &&
    (!f.colors.length || f.colors.includes(c.attrs.color)) &&
    (!f.finishes.length || f.finishes.includes(c.attrs.finish)) &&
    (!f.countries.length || f.countries.includes(c.attrs.country)) &&
    (f.min === undefined || c.price.final >= f.min) &&
    (f.max === undefined || c.price.final <= f.max) &&
    (!f.inStock || c.inStock) && (!f.sale || c.price.discount > 0) && (!f.isNew || c.isNew),
  );

  const sorters: Record<SortKey, (a: ProductCardData, b: ProductCardData) => number> = {
    // «Популярные»: в наличии → рекомендуемые → рейтинг → ручной порядок
    popular: (a, b) => Number(b.inStock) - Number(a.inStock) || Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating || a.sortOrder - b.sortOrder,
    price_asc: (a, b) => a.price.final - b.price.final,
    price_desc: (a, b) => b.price.final - a.price.final,
    new: (a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt - a.createdAt,
    name: (a, b) => a.name.localeCompare(b.name),
    discount: (a, b) => b.price.percent - a.price.percent,
  };
  filtered.sort(sorters[f.sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / f.perPage));
  const page = Math.min(f.page, pages);
  return { items: filtered.slice((page - 1) * f.perPage, page * f.perPage), total: filtered.length, pages, facets };
}

/** Короткие подборки для главной и блоков «похожие» */
export async function pickProducts(where: Prisma.ProductWhereInput, lang: Locale, take = 8): Promise<ProductCardData[]> {
  const rows = await prisma.product.findMany({ where: { status: "ACTIVE", ...where }, include: cardInclude, take: take * 3, orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }] });
  return (await toCards(rows, lang)).slice(0, take);
}
