"use server";
// Клиенты: блокировка, отметка «оптовик», ручная корректировка баллов (только ADMIN)
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { adjustPoints } from "@/lib/loyalty";
import { bool, str, type FormState } from "@/lib/admin/form";

export async function saveCustomerFlagsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await assertStaff();
  const id = str(fd, "id");
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "CUSTOMER") return { error: "Клиент не найден" };
  const isWholesale = bool(fd, "isWholesale");
  const isBlocked = bool(fd, "isBlocked");
  if (isWholesale === user.isWholesale && isBlocked === user.isBlocked) return { error: "Ничего не изменилось" };

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id }, data: { isWholesale, isBlocked } });
    // Блокировка сразу завершает все сеансы клиента
    if (isBlocked && !user.isBlocked) await tx.session.deleteMany({ where: { userId: id } });
    const parts = [
      isWholesale !== user.isWholesale && (isWholesale ? "отмечен как оптовик" : "снята отметка «оптовик»"),
      isBlocked !== user.isBlocked && (isBlocked ? "заблокирован" : "разблокирован"),
    ].filter(Boolean);
    await logAdmin({ userId: staff.id, action: "UPDATE", entity: "User", entityId: id, summary: `Клиент ${user.name} (${user.phone}): ${parts.join(", ")}`, before: { isWholesale: user.isWholesale, isBlocked: user.isBlocked }, after: { isWholesale, isBlocked } }, tx);
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Сохранено" };
}

export async function adjustPointsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await assertStaff(["ADMIN"]);
  const id = str(fd, "id");
  const amount = Number(str(fd, "amount").replace(/\s/g, ""));
  const reason = str(fd, "reason").slice(0, 200);
  if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 10_000_000) return { error: "Сумма — целое число, не ноль (минус — списание)" };
  if (reason.length < 3) return { error: "Укажите причину — её увидит клиент в истории баллов" };
  const user = await prisma.user.findUnique({ where: { id }, select: { name: true, loyaltyBalance: true, role: true } });
  if (!user || user.role !== "CUSTOMER") return { error: "Клиент не найден" };
  if (amount < 0 && user.loyaltyBalance === 0) return { error: "Баланс клиента уже нулевой" };

  await adjustPoints(id, amount, reason);
  const after = await prisma.user.findUniqueOrThrow({ where: { id }, select: { loyaltyBalance: true } });
  await logAdmin({ userId: staff.id, action: "LOYALTY_ADJUST", entity: "User", entityId: id, summary: `Баллы ${user.name}: ${amount > 0 ? "+" : ""}${after.loyaltyBalance - user.loyaltyBalance} (${reason})`, before: { balance: user.loyaltyBalance }, after: { balance: after.loyaltyBalance } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Баланс: ${new Intl.NumberFormat("ru-RU").format(after.loyaltyBalance)}` };
}
