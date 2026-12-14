"use server";
// Действия личного кабинета, избранного и сравнения.
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser, destroySession } from "@/lib/session";
import { detachCart } from "@/lib/cart";
import { hashPassword, verifyPassword } from "@/lib/password";
import { COMPARE_LIMIT, getCompareIds, setCompareIds } from "@/lib/compare";
import { addressSchema, passwordChangeSchema, profileSchema } from "@/lib/validation";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

export type AccountState = { ok?: boolean; error?: string; field?: string } | null;

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Требуется вход");
  return user;
}

const firstIssue = (e: { issues: { message: string; path: PropertyKey[] }[] }): AccountState => ({ error: e.issues[0]?.message ?? "invalid", field: String(e.issues[0]?.path[0] ?? "") });

// ───────────── Профиль ─────────────

export async function updateProfileAction(_prev: AccountState, fd: FormData): Promise<AccountState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({ name: fd.get("name"), email: fd.get("email") ?? "" });
  if (!parsed.success) return firstIssue(parsed.error);
  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name, email: parsed.data.email || null } });
  refresh();
  return { ok: true };
}

export async function changePasswordAction(_prev: AccountState, fd: FormData): Promise<AccountState> {
  const user = await requireUser();
  const parsed = passwordChangeSchema.safeParse({ current: fd.get("current"), password: fd.get("password"), password2: fd.get("password2") });
  if (!parsed.success) return firstIssue(parsed.error);
  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!verifyPassword(parsed.data.current, row.passwordHash)) return { error: "errCurrentPassword", field: "current" };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hashPassword(parsed.data.password) } });
  // Остальные устройства разлогиниваем: новая сессия — только у текущего (её токен не меняем)
  const sessions = await prisma.session.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  await prisma.session.deleteMany({ where: { userId: user.id, id: { notIn: sessions.slice(0, 1).map((s) => s.id) } } });
  return { ok: true };
}

/**
 * Удаление аккаунта (право субъекта ПДн). Заказы остаются у магазина для учёта, но обезличиваются;
 * баллы, адреса, избранное, сессии удаляются вместе с пользователем (каскад в схеме).
 */
export async function deleteAccountAction(_prev: AccountState, fd: FormData): Promise<AccountState> {
  const user = await requireUser();
  const lang = String(fd.get("lang") ?? "");
  if (user.role !== "CUSTOMER") return { error: "errStaff" }; // сотрудников удаляет администратор
  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!verifyPassword(String(fd.get("password") ?? ""), row.passwordHash)) return { error: "errCurrentPassword", field: "password" };

  await prisma.$transaction([
    prisma.order.updateMany({ where: { userId: user.id }, data: { customerName: "Удалённый пользователь", customerPhone: "—", customerEmail: null, address: null, comment: null } }),
    prisma.review.updateMany({ where: { userId: user.id }, data: { authorName: "Покупатель" } }),
    prisma.user.delete({ where: { id: user.id } }),
  ]);
  await destroySession();
  await detachCart();
  redirect(`/${isLocale(lang) ? lang : DEFAULT_LOCALE}`);
}

// ───────────── Адреса ─────────────

export async function addAddressAction(_prev: AccountState, fd: FormData): Promise<AccountState> {
  const user = await requireUser();
  const parsed = addressSchema.safeParse({
    title: fd.get("title"), city: fd.get("city"), street: fd.get("street"), apartment: fd.get("apartment") || undefined, comment: fd.get("comment") || undefined,
  });
  if (!parsed.success) return firstIssue(parsed.error);
  const count = await prisma.address.count({ where: { userId: user.id } });
  if (count >= 10) return { error: "errLimit" };
  await prisma.address.create({ data: { ...parsed.data, userId: user.id, isDefault: count === 0 } });
  refresh();
  return { ok: true };
}

export async function deleteAddressAction(id: string): Promise<void> {
  const user = await requireUser();
  const addr = await prisma.address.findFirst({ where: { id, userId: user.id } });
  if (!addr) return;
  await prisma.address.delete({ where: { id } });
  // Если удалили основной — основным становится самый новый из оставшихся
  if (addr.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  refresh();
}

export async function setDefaultAddressAction(id: string): Promise<void> {
  const user = await requireUser();
  if (!(await prisma.address.findFirst({ where: { id, userId: user.id } }))) return;
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
    prisma.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
  refresh();
}

// ───────────── Избранное и сравнение ─────────────

/** Переключить избранное. Гостю возвращаем needLogin — клиент отправит на страницу входа. */
export async function toggleFavoriteAction(productId: string): Promise<{ active: boolean; needLogin?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { active: false, needLogin: true };
  const existing = await prisma.favorite.findUnique({ where: { userId_productId: { userId: user.id, productId } } });
  if (existing) await prisma.favorite.delete({ where: { id: existing.id } });
  else if (await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })) await prisma.favorite.create({ data: { userId: user.id, productId } });
  refresh();
  return { active: !existing };
}

/** Переключить сравнение. При переполнении самый старый товар вытесняется. */
export async function toggleCompareAction(productId: string): Promise<{ active: boolean; dropped?: boolean }> {
  const ids = await getCompareIds();
  if (ids.includes(productId)) {
    await setCompareIds(ids.filter((id) => id !== productId));
    refresh();
    return { active: false };
  }
  if (!(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } }))) return { active: false };
  const next = [...ids, productId];
  await setCompareIds(next.slice(-COMPARE_LIMIT));
  refresh();
  return { active: true, dropped: next.length > COMPARE_LIMIT };
}

export async function clearCompareAction(): Promise<void> {
  await setCompareIds([]);
  refresh();
}
