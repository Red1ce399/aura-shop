"use server";
// Модерация отзывов (с пересчётом рейтинга товара) и обработка заявок на звонок
import { revalidatePath } from "next/cache";
import type { Prisma, RequestStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { str, type FormState } from "@/lib/admin/form";

// Рейтинг товара считается только по одобренным отзывам
async function recalcRating(tx: Prisma.TransactionClient, productId: string) {
  const agg = await tx.review.aggregate({ where: { productId, isApproved: true }, _avg: { rating: true }, _count: true });
  await tx.product.update({ where: { id: productId }, data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, ratingCount: agg._count } });
}

export async function reviewAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await assertStaff();
  const id = str(fd, "id");
  const op = str(fd, "op"); // approve | hide | delete
  const r = await prisma.review.findUnique({ where: { id }, include: { product: { select: { name: true } } } });
  if (!r) return { error: "Отзыв не найден" };
  await prisma.$transaction(async (tx) => {
    if (op === "delete") await tx.review.delete({ where: { id } });
    else await tx.review.update({ where: { id }, data: { isApproved: op === "approve" } });
    await recalcRating(tx, r.productId);
    const what = op === "approve" ? "опубликован" : op === "hide" ? "скрыт" : "удалён";
    await logAdmin({ userId: staff.id, action: op === "approve" ? "PUBLISH" : op === "hide" ? "UNPUBLISH" : "DELETE", entity: "Review", entityId: id, summary: `Отзыв ${r.authorName} (${r.rating}★) на «${r.product.name}» ${what}`, before: op === "delete" ? { text: r.text } : undefined }, tx);
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

const REQUEST_STATUSES: RequestStatus[] = ["NEW", "IN_PROGRESS", "DONE"];

export async function requestStatusAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await assertStaff();
  const status = str(fd, "status") as RequestStatus;
  if (!REQUEST_STATUSES.includes(status)) return { error: "Неизвестный статус" };
  const r = await prisma.callbackRequest.update({ where: { id: str(fd, "id") }, data: { status } });
  await logAdmin({ userId: staff.id, action: "STATUS_CHANGE", entity: "CallbackRequest", entityId: r.id, summary: `Заявка ${r.name} (${r.phone}): ${status === "DONE" ? "обработана" : status === "IN_PROGRESS" ? "в работе" : "новая"}` });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
