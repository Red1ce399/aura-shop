// Смена статуса заказа со всеми последствиями — единая точка для админки.
// • COMPLETED — начисление кешбэка и рост суммы покупок (уровень);
// • CANCELLED — возврат остатков на склад, возврат списанных баллов, откат начисления (если заказ был выполнен);
// • возврат из CANCELLED в работу — запрещён (проще оформить заказ заново: остатки уже могли уйти).
import type { OrderStatus } from "@prisma/client";
import { prisma } from "./db";
import { earnForOrder, rollbackForOrder } from "./loyalty";

export class StatusError extends Error {}

export async function changeOrderStatus(orderId: string, status: OrderStatus, opts: { comment?: string; changedBy?: string } = {}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    if (order.status === status) return order;
    if (order.status === "CANCELLED") throw new StatusError("Отменённый заказ нельзя вернуть в работу");

    const wasCompleted = order.status === "COMPLETED";

    if (status === "CANCELLED") {
      for (const i of order.items) {
        if (i.variantId) await tx.productVariant.update({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
      }
      await rollbackForOrder(tx, order, wasCompleted);
    } else if (status === "COMPLETED") {
      await earnForOrder(tx, order);
    } else if (wasCompleted) {
      // Выполненный заказ вернули в работу — откатываем начисление, баллы начислятся при повторном выполнении
      await rollbackForOrder(tx, { ...order, bonusSpent: 0 }, true);
    }

    await tx.orderStatusLog.create({ data: { orderId, status, comment: opts.comment ?? null, changedBy: opts.changedBy ?? null } });
    return tx.order.update({ where: { id: orderId }, data: { status } });
  });
}
