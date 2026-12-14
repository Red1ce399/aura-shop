// Журнал действий сотрудников: кто, что и когда изменил (с состоянием «до» и «после»)
import type { AdminAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

type LogInput = {
  userId: string;
  action: AdminAction;
  entity: string; // Product, Order, Discount…
  entityId: string;
  summary: string; // понятное описание: «Цена AU-0001-1: 63 700 → 59 000»
  before?: unknown;
  after?: unknown;
};

const json = (v: unknown) => (v === undefined ? undefined : (JSON.parse(JSON.stringify(v)) as Prisma.InputJsonValue));

export async function logAdmin(input: LogInput, tx: Prisma.TransactionClient = prisma): Promise<void> {
  await tx.adminLog.create({
    data: { userId: input.userId, action: input.action, entity: input.entity, entityId: input.entityId, summary: input.summary, beforeJson: json(input.before), afterJson: json(input.after) },
  });
}
