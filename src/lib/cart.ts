// Корзина: хранится в БД и привязана к браузеру httpOnly-cookie с токеном.
// Цены всегда пересчитываются по актуальным вариантам и акциям — в корзине хранится только количество.
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";
import { getPricingRules } from "./products";
import { getAncestorMap } from "./catalog";
import { cashbackPoints, maxBonusSpend, priceVariant, type PriceInfo } from "./pricing";
import { getNumberSetting, getSettings } from "./settings";
import { getLoyaltySummary } from "./loyalty";
import type { DeliveryRates } from "./delivery";
import { checkPromo, type PromoCustomer, type PromoError } from "./promo";
import { getCurrentUser } from "./session";
import { localized } from "@/i18n";
import type { Locale } from "@/i18n/config";

export const CART_COOKIE = "aura_cart";
const CART_TTL = 60 * 60 * 24 * 60; // 60 дней

export async function readCartToken(): Promise<string | null> {
  return (await cookies()).get(CART_COOKIE)?.value ?? null;
}

/** Возвращает id корзины, создавая её при необходимости. Только для серверных действий (ставит cookie). */
export async function ensureCartId(): Promise<string> {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;
  if (token) {
    const cart = await prisma.cart.findUnique({ where: { token }, select: { id: true } });
    if (cart) return cart.id;
  }
  const newToken = randomBytes(24).toString("base64url");
  const user = await getCurrentUser();
  const cart = await prisma.cart.create({ data: { token: newToken, userId: user?.id ?? null } });
  store.set(CART_COOKIE, newToken, { httpOnly: true, sameSite: "lax", path: "/", maxAge: CART_TTL });
  return cart.id;
}

/**
 * После входа: корзина гостя привязывается к пользователю, а товары из его прошлой корзины
 * (например, с другого устройства) добавляются к ней. Если у гостя корзины не было — открываем прошлую.
 */
export async function attachCartToUser(userId: string): Promise<void> {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;
  const current = token ? await prisma.cart.findUnique({ where: { token }, include: { items: true } }) : null;
  const previous = await prisma.cart.findFirst({ where: { userId, ...(current ? { id: { not: current.id } } : {}) }, orderBy: { updatedAt: "desc" }, include: { items: true } });

  if (!current) {
    if (previous) store.set(CART_COOKIE, previous.token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: CART_TTL });
    return;
  }
  await prisma.$transaction(async (tx) => {
    await tx.cart.update({ where: { id: current.id }, data: { userId } });
    if (!previous) return;
    for (const item of previous.items) {
      const mine = current.items.find((i) => i.variantId === item.variantId);
      if (mine) await tx.cartItem.update({ where: { id: mine.id }, data: { quantity: Math.max(mine.quantity, item.quantity) } });
      else await tx.cartItem.create({ data: { cartId: current.id, variantId: item.variantId, quantity: item.quantity, tintColor: item.tintColor } });
    }
    await tx.cart.delete({ where: { id: previous.id } });
  });
}

/** После выхода корзина остаётся у пользователя, а браузер начинает с пустой */
export async function detachCart(): Promise<void> {
  (await cookies()).delete(CART_COOKIE);
}

/** Количество товаров (штук) в корзине — для счётчика в шапке */
export async function getCartCount(): Promise<number> {
  const token = await readCartToken();
  if (!token) return 0;
  const agg = await prisma.cartItem.aggregate({ where: { cart: { token } }, _sum: { quantity: true } });
  return agg._sum.quantity ?? 0;
}

export type CartLine = {
  id: string;
  variantId: string;
  productId: string;
  brandId: string;
  categoryChain: string[]; // категория и её родители — для промокодов на раздел
  slug: string;
  name: string;
  brand: string;
  variantLabel: string;
  sku: string;
  swatch: string;
  unit: string | null;
  quantity: number;
  stock: number;
  isTintable: boolean;
  tintColor: string | null;
  price: PriceInfo; // за единицу
  lineBase: number; // сумма по базовой цене
  lineTotal: number; // сумма к оплате
};

export type CartData = {
  id: string;
  lines: CartLine[];
  count: number;
  subtotal: number; // по базовым ценам
  discountTotal: number; // скидки по автоматическим акциям
  itemsTotal: number; // subtotal − discountTotal
  hasStockProblem: boolean; // в корзине больше, чем на складе
  promoCode: string | null; // введённый код (даже если сейчас не действует)
  promo: { id: string; code: string; name: string; amount: number } | null; // применённый промокод
  promoError: { error: PromoError; minAmount?: number } | null; // почему введённый код не действует
  goodsTotal: number; // товары к оплате: itemsTotal − промокод
  bonusToSpend: number;
  // Баллы — только для вошедшего пользователя
  bonus: { balance: number; max: number; spend: number; earn: number; percent: number; levelName: string | null } | null;
  payTotal: number; // к оплате за товары: goodsTotal − баллы (без доставки)
};

async function buildCart(where: { token: string } | { id: string }, lang: Locale, customerArg?: PromoCustomer): Promise<CartData | null> {
  const cart = await prisma.cart.findUnique({
    where,
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { variant: { include: { product: { include: { brand: true, attributes: { where: { code: "swatch" } } } } } } },
      },
    },
  });
  if (!cart) return null;

  const [rules, ancestors, user] = await Promise.all([getPricingRules(), getAncestorMap(), getCurrentUser()]);
  const customer: PromoCustomer = { userId: user?.id, isWholesale: user?.isWholesale, ...customerArg };
  const lines: CartLine[] = cart.items
    .filter((i) => i.variant.product.status === "ACTIVE") // снятые с продажи товары не показываем
    .map((i) => {
      const { variant: v } = i;
      const p = v.product;
      const categoryChain = ancestors.get(p.categoryId) ?? [p.categoryId];
      const price = priceVariant(v, { id: p.id, brandId: p.brandId, categoryChain }, rules);
      return {
        id: i.id,
        variantId: v.id,
        productId: p.id,
        brandId: p.brandId,
        categoryChain,
        slug: p.slug,
        name: localized(p, "name", lang),
        brand: p.brand.name,
        variantLabel: v.label,
        sku: v.sku,
        swatch: p.attributes[0]?.value ?? "#D8CFC4",
        unit: v.unit,
        quantity: i.quantity,
        stock: v.stock,
        isTintable: p.isTintable,
        tintColor: i.tintColor,
        price,
        lineBase: price.base * i.quantity,
        lineTotal: price.final * i.quantity,
      };
    });

  const subtotal = lines.reduce((s, l) => s + l.lineBase, 0);
  const itemsTotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  // Промокод пересчитывается при каждом открытии: корзина или условия могли измениться
  let promo: CartData["promo"] = null;
  let promoError: CartData["promoError"] = null;
  if (cart.promoCode && lines.length > 0) {
    const res = await checkPromo(cart.promoCode, lines, customer);
    if (res.ok) promo = { id: res.rule.id, code: res.rule.code ?? cart.promoCode, name: localized(res.rule, "name", lang), amount: res.amount };
    else promoError = { error: res.error, minAmount: res.minAmount };
  }

  const goodsTotal = itemsTotal - (promo?.amount ?? 0);

  // Баллы: списание не больше лимита (% от суммы товаров) и баланса; кешбэк — с суммы, оплаченной деньгами
  let bonus: CartData["bonus"] = null;
  if (user && lines.length > 0) {
    const [summary, maxPercent] = await Promise.all([getLoyaltySummary(user.id), getNumberSetting("loyalty.maxSpendPercent")]);
    const max = maxBonusSpend(goodsTotal, summary.balance, maxPercent);
    const spend = Math.min(cart.bonusToSpend, max);
    const percent = summary.level?.cashbackPercent ?? 0;
    bonus = { balance: summary.balance, max, spend, earn: cashbackPoints(goodsTotal - spend, percent), percent, levelName: summary.level ? localized(summary.level, "name", lang) : null };
  }

  return {
    id: cart.id,
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    discountTotal: subtotal - itemsTotal,
    itemsTotal,
    hasStockProblem: lines.some((l) => l.quantity > l.stock),
    promoCode: cart.promoCode,
    promo,
    promoError,
    goodsTotal,
    bonusToSpend: cart.bonusToSpend,
    bonus,
    payTotal: goodsTotal - (bonus?.spend ?? 0),
  };
}

/**
 * Корзина текущего посетителя (по cookie).
 * customer — для окончательной проверки промокода при оформлении (телефон покупателя).
 */
export async function loadCart(lang: Locale, customer?: PromoCustomer): Promise<CartData | null> {
  const token = await readCartToken();
  return token ? buildCart({ token }, lang, customer) : null;
}

/** Тарифы доставки из настроек магазина */
export async function getDeliveryRates(): Promise<DeliveryRates> {
  const s = await getSettings();
  return {
    courier: Number(s["delivery.courier"]) || 0,
    express: Number(s["delivery.express"]) || 0,
    region: Number(s["delivery.region"]) || 0,
    freeFrom: Number(s["delivery.freeFrom"]) || 0,
  };
}
