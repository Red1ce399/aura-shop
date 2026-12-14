// Промокоды: проверка условий и расчёт скидки.
// Промокод применяется к сумме товаров ПОСЛЕ автоматических акций (то есть суммируется с ними).
// Промокод со scope ORDER действует на всю корзину; PRODUCT/CATEGORY/BRAND — только на подходящие позиции.
import type { Discount } from "@prisma/client";
import { prisma } from "./db";
import { calculateDiscount } from "./pricing";

export type PromoLine = { productId: string; brandId: string; categoryChain: string[]; lineTotal: number };

export type PromoError =
  | "promoNotFound" | "promoExpired" | "promoLimit" | "promoMinAmount"
  | "promoFirstOrder" | "promoUsed" | "promoWholesale" | "promoNotApplicable";

export type PromoResult =
  | { ok: true; rule: Discount; amount: number }
  | { ok: false; error: PromoError; minAmount?: number };

/** Кто оформляет заказ: пользователь (после этапа 7) и/или телефон гостя */
export type PromoCustomer = { userId?: string | null; isWholesale?: boolean; phone?: string | null };

export const normalizeCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, "");

/** Сумма, на которую действует промокод */
function eligibleTotal(rule: Discount, lines: PromoLine[]): number {
  return lines
    .filter((l) =>
      rule.scope === "ORDER" ||
      (rule.scope === "PRODUCT" && rule.productId === l.productId) ||
      (rule.scope === "BRAND" && rule.brandId === l.brandId) ||
      (rule.scope === "CATEGORY" && !!rule.categoryId && l.categoryChain.includes(rule.categoryId)),
    )
    .reduce((s, l) => s + l.lineTotal, 0);
}

/**
 * Проверка промокода. Условия, зависящие от покупателя (первый заказ, лимит на клиента),
 * проверяются, только если известен пользователь или телефон — то есть окончательно при оформлении.
 */
export async function checkPromo(rawCode: string, lines: PromoLine[], customer: PromoCustomer = {}): Promise<PromoResult> {
  const code = normalizeCode(rawCode);
  if (!code) return { ok: false, error: "promoNotFound" };
  const rule = await prisma.discount.findUnique({ where: { code } });
  const now = new Date();
  if (!rule || !rule.isActive || rule.startsAt > now) return { ok: false, error: "promoNotFound" };
  if (rule.endsAt && rule.endsAt <= now) return { ok: false, error: "promoExpired" };
  if (rule.usageLimit != null && rule.usageCount >= rule.usageLimit) return { ok: false, error: "promoLimit" };
  if (rule.wholesaleOnly && !customer.isWholesale) return { ok: false, error: "promoWholesale" };

  const base = eligibleTotal(rule, lines);
  if (base <= 0) return { ok: false, error: "promoNotApplicable" };
  if (rule.minOrderAmount && base < rule.minOrderAmount) return { ok: false, error: "promoMinAmount", minAmount: rule.minOrderAmount };

  // Заказы этого покупателя: по аккаунту или по телефону; отменённые не считаются
  const who = [
    ...(customer.userId ? [{ userId: customer.userId }] : []),
    ...(customer.phone ? [{ customerPhone: customer.phone }] : []),
  ];
  if (who.length > 0) {
    const mine = { OR: who, status: { not: "CANCELLED" as const } };
    if (rule.firstOrderOnly && (await prisma.order.count({ where: mine })) > 0) return { ok: false, error: "promoFirstOrder" };
    if (rule.perUserLimit != null && (await prisma.order.count({ where: { ...mine, promoCode: code } })) >= rule.perUserLimit) {
      return { ok: false, error: "promoUsed" };
    }
  }

  const amount = calculateDiscount(base, rule.type, rule.value, rule.maxDiscount);
  if (amount <= 0) return { ok: false, error: "promoNotApplicable" };
  return { ok: true, rule, amount };
}
