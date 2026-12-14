// Программа лояльности: 1 балл = 1 сум.
// • Начисление — когда заказ получает статус «Выполнен»: кешбэк уровня от суммы, оплаченной деньгами (без доставки).
// • Списание — при оформлении, не больше loyalty.maxSpendPercent% от суммы товаров.
// • Сгорание — через loyalty.expireDays дней после начисления; проверяется «лениво» при обращении к балансу.
// • Уровень — по сумме выполненных заказов (lifetimeSpend), пересчитывается при каждом изменении суммы.
// Баланс в User.loyaltyBalance всегда меняется вместе с записью в LoyaltyEntry (в одной транзакции).
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getNumberSetting } from "./settings";
import { cashbackPoints, levelFor, pointsToExpire } from "./pricing";

type Tx = Prisma.TransactionClient;

export const getLevels = cache(() => prisma.loyaltyLevel.findMany({ orderBy: { minSpend: "asc" } }));

export class BonusError extends Error {}

/** Пересчитать уровень пользователя по сумме покупок */
export async function syncLevel(tx: Tx, userId: string): Promise<void> {
  const [user, levels] = await Promise.all([
    tx.user.findUniqueOrThrow({ where: { id: userId }, select: { lifetimeSpend: true, loyaltyLevelId: true } }),
    tx.loyaltyLevel.findMany(),
  ]);
  const level = levelFor(user.lifetimeSpend, levels);
  if ((level?.id ?? null) !== user.loyaltyLevelId) {
    await tx.user.update({ where: { id: userId }, data: { loyaltyLevelId: level?.id ?? null } });
  }
}

/** Списание баллов при оформлении заказа (внутри транзакции заказа) */
export async function spendBonus(tx: Tx, userId: string, amount: number, orderId: string, orderNumber: string): Promise<void> {
  if (amount <= 0) return;
  // Условие loyaltyBalance >= amount защищает от двойного списания при параллельных заказах
  const res = await tx.user.updateMany({ where: { id: userId, loyaltyBalance: { gte: amount } }, data: { loyaltyBalance: { decrement: amount } } });
  if (res.count === 0) throw new BonusError("Недостаточно баллов");
  await tx.loyaltyEntry.create({ data: { userId, type: "SPENT", amount: -amount, orderId, description: `Оплата баллами заказа ${orderNumber}` } });
}

/** Начисление кешбэка за выполненный заказ. Возвращает число начисленных баллов. */
export async function earnForOrder(tx: Tx, order: { id: string; number: string; userId: string | null; total: number; deliveryCost: number; bonusEarned: number }): Promise<number> {
  if (!order.userId || order.bonusEarned > 0) return 0; // гостевой заказ или уже начислено
  const paidForGoods = Math.max(0, order.total - order.deliveryCost);
  const user = await tx.user.findUniqueOrThrow({ where: { id: order.userId }, include: { loyaltyLevel: true } });
  const points = cashbackPoints(paidForGoods, user.loyaltyLevel?.cashbackPercent ?? 0);
  const expireDays = await getNumberSetting("loyalty.expireDays");

  await tx.user.update({ where: { id: user.id }, data: { lifetimeSpend: { increment: paidForGoods }, ...(points > 0 ? { loyaltyBalance: { increment: points } } : {}) } });
  if (points > 0) {
    await tx.loyaltyEntry.create({
      data: { userId: user.id, type: "EARNED", amount: points, orderId: order.id, description: `Начислено за заказ ${order.number}`, expiresAt: expireDays > 0 ? new Date(Date.now() + expireDays * 86_400_000) : null },
    });
  }
  await tx.order.update({ where: { id: order.id }, data: { bonusEarned: points } });
  await syncLevel(tx, user.id);
  return points;
}

/** Отмена заказа: вернуть списанные баллы; если заказ был выполнен — забрать начисленные и уменьшить сумму покупок */
export async function rollbackForOrder(tx: Tx, order: { id: string; number: string; userId: string | null; total: number; deliveryCost: number; bonusSpent: number; bonusEarned: number }, wasCompleted: boolean): Promise<void> {
  if (!order.userId) return;
  const userId = order.userId;

  if (order.bonusSpent > 0) {
    await tx.user.update({ where: { id: userId }, data: { loyaltyBalance: { increment: order.bonusSpent } } });
    await tx.loyaltyEntry.create({ data: { userId, type: "REFUNDED", amount: order.bonusSpent, orderId: order.id, description: `Возврат баллов за отменённый заказ ${order.number}` } });
    await tx.order.update({ where: { id: order.id }, data: { bonusSpent: 0 } });
  }

  if (wasCompleted) {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { loyaltyBalance: true, lifetimeSpend: true } });
    const paidForGoods = Math.max(0, order.total - order.deliveryCost);
    // Забираем начисленное, но не уводим баланс в минус (часть баллов могла быть уже потрачена)
    const take = Math.min(order.bonusEarned, user.loyaltyBalance);
    await tx.user.update({ where: { id: userId }, data: { loyaltyBalance: { decrement: take }, lifetimeSpend: Math.max(0, user.lifetimeSpend - paidForGoods) } });
    if (take > 0) {
      await tx.loyaltyEntry.create({ data: { userId, type: "ADJUSTMENT", amount: -take, orderId: order.id, description: `Списание начисленных баллов: заказ ${order.number} отменён` } });
    }
    await tx.order.update({ where: { id: order.id }, data: { bonusEarned: 0 } });
    await syncLevel(tx, userId);
  }
}

/** Сжечь просроченные баллы пользователя. Возвращает, сколько сгорело. */
export async function expirePoints(userId: string): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const entries = await tx.loyaltyEntry.findMany({ where: { userId }, select: { amount: true, expiresAt: true } });
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { loyaltyBalance: true } });
    const amount = Math.min(pointsToExpire(entries), user.loyaltyBalance);
    if (amount <= 0) return 0;
    await tx.user.update({ where: { id: userId }, data: { loyaltyBalance: { decrement: amount } } });
    await tx.loyaltyEntry.create({ data: { userId, type: "EXPIRED", amount: -amount, description: "Сгорание баллов по истечении срока" } });
    return amount;
  });
}

/** Ручная корректировка из админки (этап 8) */
export async function adjustPoints(userId: string, amount: number, description: string): Promise<void> {
  if (amount === 0) return;
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { loyaltyBalance: true } });
    const delta = Math.max(amount, -user.loyaltyBalance); // не уходим в минус
    const expireDays = await getNumberSetting("loyalty.expireDays");
    await tx.user.update({ where: { id: userId }, data: { loyaltyBalance: { increment: delta } } });
    await tx.loyaltyEntry.create({
      data: { userId, type: "ADJUSTMENT", amount: delta, description, expiresAt: delta > 0 && expireDays > 0 ? new Date(Date.now() + expireDays * 86_400_000) : null },
    });
  });
}

/** Сводка для корзины и кабинета: уровень, баланс, ближайшее сгорание, прогресс до следующего уровня */
export async function getLoyaltySummary(userId: string) {
  await expirePoints(userId);
  const [user, levels] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { loyaltyLevel: true } }),
    getLevels(),
  ]);
  const next = levels.find((l) => l.minSpend > user.lifetimeSpend) ?? null;
  const soon = await prisma.loyaltyEntry.findFirst({
    where: { userId, amount: { gt: 0 }, expiresAt: { gt: new Date() } },
    orderBy: { expiresAt: "asc" },
    select: { expiresAt: true },
  });
  return {
    balance: user.loyaltyBalance,
    lifetimeSpend: user.lifetimeSpend,
    level: user.loyaltyLevel,
    next,
    leftToNext: next ? next.minSpend - user.lifetimeSpend : 0,
    nearestExpiry: soon?.expiresAt ?? null,
  };
}
