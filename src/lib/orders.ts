// Создание заказа: снимок цен, списание остатков, номер заказа — всё в одной транзакции.
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { WHOLESALE_RULE_ID } from "./products";
import { BonusError, spendBonus } from "./loyalty";

export { BonusError };

// Cookie со списком id заказов этого браузера — гость может открыть только свои заказы
export const ORDERS_COOKIE = "aura_orders";

export class StockError extends Error {
  constructor(public sku: string) {
    super(`Недостаточно товара на складе: ${sku}`);
  }
}

export type OrderLineInput = {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  sku: string;
  basePrice: number;
  price: number;
  quantity: number;
  tintColor?: string | null;
  ruleId?: string | null; // применённая автоматическая акция
  ruleName?: string | null;
};

export type OrderInput = {
  userId?: string | null;
  isOneClick?: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  deliveryMethod: "PICKUP" | "COURIER" | "EXPRESS" | "REGION";
  paymentMethod: "CASH" | "CARD" | "CLICK" | "BANK_TRANSFER";
  city?: string | null;
  address?: string | null;
  comment?: string | null;
  deliveryCost: number;
  locale: string;
  lines: OrderLineInput[];
  promo?: { id: string; code: string; name: string; amount: number } | null; // уже проверенный промокод
  bonusSpent?: number; // баллы к списанию (уже ограничены лимитом); требуется userId
  clearCartId?: string; // очистить корзину после оформления
};

/** Лимит промокода исчерпан, пока покупатель оформлял заказ */
export class PromoLimitError extends Error {}

/** Следующий номер заказа вида AU-1008 */
async function nextOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  const last = await tx.order.findFirst({ orderBy: { createdAt: "desc" }, select: { number: true } });
  const n = Number(last?.number.replace(/\D/g, "")) || 1000;
  return `AU-${n + 1}`;
}

export async function createOrder(input: OrderInput) {
  const subtotal = input.lines.reduce((s, l) => s + l.basePrice * l.quantity, 0);
  const itemsTotal = input.lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const promoAmount = Math.min(input.promo?.amount ?? 0, itemsTotal);
  const bonusSpent = input.userId ? Math.min(Math.max(0, input.bonusSpent ?? 0), itemsTotal - promoAmount) : 0;

  // Суммы скидок по каждой акции — для отчёта «какая акция сколько дала»
  const byRule = new Map<string, { name: string; amount: number }>();
  for (const l of input.lines) {
    // Оптовая скидка — не запись в Discount: она учитывается только в discountTotal
    if (!l.ruleId || l.ruleId === WHOLESALE_RULE_ID) continue;
    const cur = byRule.get(l.ruleId) ?? { name: l.ruleName ?? "", amount: 0 };
    cur.amount += (l.basePrice - l.price) * l.quantity;
    byRule.set(l.ruleId, cur);
  }

  // Повтор при редком совпадении номера у двух одновременных заказов
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        // Списание остатков: условие stock >= qty не даёт уйти в минус
        for (const l of input.lines) {
          const res = await tx.productVariant.updateMany({
            where: { id: l.variantId, stock: { gte: l.quantity } },
            data: { stock: { decrement: l.quantity } },
          });
          if (res.count === 0) throw new StockError(l.sku);
        }

        // Учёт использования промокода (с повторной проверкой общего лимита)
        if (input.promo) {
          const rule = await tx.discount.findUnique({ where: { id: input.promo.id }, select: { usageCount: true, usageLimit: true } });
          if (!rule || (rule.usageLimit != null && rule.usageCount >= rule.usageLimit)) throw new PromoLimitError();
          await tx.discount.update({ where: { id: input.promo.id }, data: { usageCount: { increment: 1 } } });
        }

        const order = await tx.order.create({
          data: {
            number: await nextOrderNumber(tx),
            userId: input.userId ?? null,
            isOneClick: input.isOneClick ?? false,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            customerEmail: input.customerEmail || null,
            deliveryMethod: input.deliveryMethod,
            paymentMethod: input.paymentMethod,
            city: input.city || null,
            address: input.address || null,
            comment: input.comment || null,
            subtotal,
            discountTotal: subtotal - itemsTotal + promoAmount,
            deliveryCost: input.deliveryCost,
            bonusSpent,
            total: itemsTotal - promoAmount - bonusSpent + input.deliveryCost,
            promoCode: input.promo?.code ?? null,
            locale: input.locale,
            items: {
              create: input.lines.map((l) => ({
                productId: l.productId,
                variantId: l.variantId,
                name: l.name,
                variantLabel: l.variantLabel,
                sku: l.sku,
                basePrice: l.basePrice,
                price: l.price,
                quantity: l.quantity,
                total: l.price * l.quantity,
                tintColor: l.tintColor || null,
              })),
            },
            discounts: {
              create: [
                ...[...byRule].map(([discountId, d]) => ({ discountId, name: d.name, amount: d.amount })),
                ...(input.promo && promoAmount > 0 ? [{ discountId: input.promo.id, name: `Промокод ${input.promo.code}`, amount: promoAmount }] : []),
              ],
            },
            statusHistory: { create: { status: "NEW", comment: input.isOneClick ? "Заказ в 1 клик" : "Заказ оформлен на сайте" } },
          },
        });

        if (bonusSpent > 0 && input.userId) await spendBonus(tx, input.userId, bonusSpent, order.id, order.number);

        if (input.clearCartId) {
          await tx.cartItem.deleteMany({ where: { cartId: input.clearCartId } });
          await tx.cart.update({ where: { id: input.clearCartId }, data: { promoCode: null, bonusToSpend: 0 } });
        }
        return order;
      });
    } catch (e) {
      const duplicate = e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
      if (!duplicate || attempt >= 2) throw e;
    }
  }
}
