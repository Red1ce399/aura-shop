// Чистые функции расчёта цен (без обращений к БД) — используются витриной, корзиной и тестами.

export type DiscountRule = {
  id: string;
  name: string;
  type: "PERCENT" | "FIXED";
  scope: "PRODUCT" | "CATEGORY" | "BRAND" | "ORDER" | "ALL"; // ALL — оптовая скидка на весь ассортимент
  value: number;
  maxDiscount: number | null;
  productId: string | null;
  categoryId: string | null;
  brandId: string | null;
  badge: string | null;
  endsAt: Date | null;
};

export type PriceInfo = {
  base: number; // цена до скидки (или «старая цена», если задана вручную)
  final: number; // цена к оплате за единицу
  discount: number; // экономия за единицу
  percent: number; // экономия в процентах (округлённо)
  rule: Pick<DiscountRule, "id" | "name" | "badge" | "endsAt"> | null; // применённая акция
};

/** Размер скидки по правилу для цены; никогда не больше самой цены */
export function calculateDiscount(price: number, type: "PERCENT" | "FIXED", value: number, maxDiscount?: number | null): number {
  const raw = type === "PERCENT" ? Math.floor((price * value) / 100) : value;
  return Math.max(0, Math.min(raw, maxDiscount ?? raw, price));
}

/**
 * Цена варианта с учётом автоматических акций.
 * categoryChain — id категории товара и всех её родителей (акция на раздел действует на подразделы).
 * Выбирается самая выгодная акция; акции не суммируются.
 */
export function priceVariant(
  variant: { price: number; oldPrice: number | null },
  product: { id: string; brandId: string; categoryChain: string[] },
  rules: DiscountRule[],
): PriceInfo {
  let best: { amount: number; rule: DiscountRule } | null = null;
  for (const rule of rules) {
    const applies =
      rule.scope === "ALL" ||
      (rule.scope === "PRODUCT" && rule.productId === product.id) ||
      (rule.scope === "BRAND" && rule.brandId === product.brandId) ||
      (rule.scope === "CATEGORY" && !!rule.categoryId && product.categoryChain.includes(rule.categoryId));
    if (!applies) continue;
    const amount = calculateDiscount(variant.price, rule.type, rule.value, rule.maxDiscount);
    if (amount > 0 && (!best || amount > best.amount)) best = { amount, rule };
  }

  if (best) {
    const final = variant.price - best.amount;
    const { id, name, badge, endsAt } = best.rule;
    return { base: variant.price, final, discount: best.amount, percent: Math.round((best.amount / variant.price) * 100), rule: { id, name, badge, endsAt } };
  }
  // Ручная «старая цена» без акции
  if (variant.oldPrice && variant.oldPrice > variant.price) {
    const discount = variant.oldPrice - variant.price;
    return { base: variant.oldPrice, final: variant.price, discount, percent: Math.round((discount / variant.oldPrice) * 100), rule: null };
  }
  return { base: variant.price, final: variant.price, discount: 0, percent: 0, rule: null };
}

/** Кешбэк баллами (1 балл = 1 сум), округление вниз */
export function cashbackPoints(amount: number, percent: number): number {
  return Math.floor((amount * percent) / 100);
}

/** Сколько баллов можно списать: не больше баланса и не больше maxPercent% от суммы товаров */
export function maxBonusSpend(goodsTotal: number, balance: number, maxPercent: number): number {
  return Math.max(0, Math.min(balance, Math.floor((goodsTotal * maxPercent) / 100)));
}

/** Уровень лояльности по сумме выполненных заказов: самый высокий из достигнутых порогов */
export function levelFor<L extends { minSpend: number }>(lifetimeSpend: number, levels: L[]): L | null {
  return [...levels].sort((a, b) => b.minSpend - a.minSpend).find((l) => lifetimeSpend >= l.minSpend) ?? null;
}

/**
 * Сколько баллов должно сгореть к текущему моменту (списания идут из самых ранних по сроку начислений).
 * credits с истёкшим сроком минус все списания (включая уже сгоревшее ранее); начисления без срока сгорают последними.
 */
export function pointsToExpire(entries: { amount: number; expiresAt: Date | null }[], now = new Date()): number {
  const expiredCredits = entries.filter((e) => e.amount > 0 && e.expiresAt && e.expiresAt <= now).reduce((s, e) => s + e.amount, 0);
  const debits = entries.filter((e) => e.amount < 0).reduce((s, e) => s - e.amount, 0);
  return Math.max(0, expiredCredits - debits);
}
