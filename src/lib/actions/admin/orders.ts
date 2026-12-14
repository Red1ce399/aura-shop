"use server";
// Управление заказами: статус (с последствиями для склада и баллов), оплата, заметка менеджера
import { revalidatePath } from "next/cache";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/admin/format";
import { changeOrderStatus, StatusError } from "@/lib/orderStatus";

type State = { ok?: boolean; error?: string } | null;
const STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];
const PAYMENTS = Object.keys(PAYMENT_STATUS) as PaymentStatus[];

export async function setOrderStatusAction(_prev: State, fd: FormData): Promise<State> {
  const staff = await assertStaff();
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "") as OrderStatus;
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 500) || undefined;
  if (!STATUSES.includes(status)) return { error: "Неизвестный статус" };

  const before = await prisma.order.findUnique({ where: { id }, select: { number: true, status: true } });
  if (!before) return { error: "Заказ не найден" };
  if (before.status === status) return { error: "Заказ уже в этом статусе" };
  try {
    await changeOrderStatus(id, status, { comment, changedBy: staff.name });
  } catch (e) {
    if (e instanceof StatusError) return { error: e.message };
    throw e;
  }
  await logAdmin({ userId: staff.id, action: "STATUS_CHANGE", entity: "Order", entityId: id, summary: `Заказ ${before.number}: ${ORDER_STATUS[before.status]} → ${ORDER_STATUS[status]}`, before: { status: before.status }, after: { status, comment } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function setPaymentStatusAction(_prev: State, fd: FormData): Promise<State> {
  const staff = await assertStaff();
  const id = String(fd.get("id") ?? "");
  const paymentStatus = String(fd.get("paymentStatus") ?? "") as PaymentStatus;
  if (!PAYMENTS.includes(paymentStatus)) return { error: "Неизвестный статус оплаты" };
  const before = await prisma.order.findUnique({ where: { id }, select: { number: true, paymentStatus: true } });
  if (!before) return { error: "Заказ не найден" };
  await prisma.order.update({ where: { id }, data: { paymentStatus } });
  await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Order", entityId: id, summary: `Заказ ${before.number}: оплата ${PAYMENT_STATUS[before.paymentStatus]} → ${PAYMENT_STATUS[paymentStatus]}` });
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}

export async function saveManagerNoteAction(_prev: State, fd: FormData): Promise<State> {
  const staff = await assertStaff();
  const id = String(fd.get("id") ?? "");
  const note = String(fd.get("managerNote") ?? "").trim().slice(0, 2000) || null;
  const order = await prisma.order.update({ where: { id }, data: { managerNote: note } });
  await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Order", entityId: id, summary: `Заказ ${order.number}: заметка менеджера изменена` });
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}
