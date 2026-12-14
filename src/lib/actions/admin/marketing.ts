"use server";
// Маркетинг: акции и промокоды, уровни лояльности. Только для ADMIN.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { DiscountScope, DiscountType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { syncLevel } from "@/lib/loyalty";
import { normalizeCode } from "@/lib/promo";
import { bool, firstIssue, isUniqueError, opt, str, type FormState } from "@/lib/admin/form";

const admin = () => assertStaff(["ADMIN"]);
const refresh = () => revalidatePath("/admin", "layout");
const intOrNull = z.preprocess((v) => (v === "" || v === null ? null : v), z.coerce.number().int().min(0).nullable());

const discountSchema = z.object({
  name: z.string().min(2, "Название — минимум 2 символа").max(120),
  type: z.enum(["PERCENT", "FIXED"] as [DiscountType, DiscountType]),
  scope: z.enum(["PRODUCT", "CATEGORY", "BRAND", "ORDER"] as [DiscountScope, ...DiscountScope[]]),
  value: z.coerce.number().int("Размер скидки — целое число").min(1, "Размер скидки — больше нуля"),
  minOrderAmount: intOrNull,
  maxDiscount: intOrNull,
  usageLimit: intOrNull,
  perUserLimit: intOrNull,
  startsAt: z.coerce.date({ message: "Укажите дату начала" }),
  endsAt: z.preprocess((v) => (v ? v : null), z.coerce.date().nullable()),
});

export async function saveDiscountAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const parsed = discountSchema.safeParse({
    name: str(fd, "name"), type: str(fd, "type"), scope: str(fd, "scope"), value: str(fd, "value"),
    minOrderAmount: str(fd, "minOrderAmount"), maxDiscount: str(fd, "maxDiscount"), usageLimit: str(fd, "usageLimit"),
    perUserLimit: str(fd, "perUserLimit"), startsAt: str(fd, "startsAt"), endsAt: str(fd, "endsAt"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data;
  if (d.type === "PERCENT" && d.value > 90) return { error: "Процент скидки — не больше 90" };
  if (d.endsAt && d.endsAt <= d.startsAt) return { error: "Дата окончания должна быть позже начала" };

  const rawCode = str(fd, "code");
  const code = rawCode ? normalizeCode(rawCode) : null;
  if (code && !/^[A-Z0-9_-]{3,30}$/.test(code)) return { error: "Промокод: 3–30 символов, латиница, цифры, - и _" };
  if (d.scope === "ORDER" && !code) return { error: "Скидка на весь заказ работает только как промокод — укажите код" };

  // Цель скидки должна соответствовать области действия
  const target = { productId: null as string | null, categoryId: null as string | null, brandId: null as string | null };
  if (d.scope === "PRODUCT") {
    const sku = str(fd, "productSku").toUpperCase();
    const p = sku ? await prisma.product.findUnique({ where: { sku }, select: { id: true } }) : null;
    if (!p) return { error: "Товар с таким артикулом не найден" };
    target.productId = p.id;
  }
  if (d.scope === "CATEGORY") {
    if (!(target.categoryId = opt(fd, "categoryId"))) return { error: "Выберите категорию" };
  }
  if (d.scope === "BRAND") {
    if (!(target.brandId = opt(fd, "brandId"))) return { error: "Выберите бренд" };
  }

  const data = {
    ...d, ...target, code,
    description: opt(fd, "description"), badge: opt(fd, "badge"),
    isActive: bool(fd, "isActive"), firstOrderOnly: bool(fd, "firstOrderOnly"), wholesaleOnly: bool(fd, "wholesaleOnly"),
  };
  let savedId = id;
  try {
    if (id) {
      await prisma.discount.update({ where: { id }, data });
      await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Discount", entityId: id, summary: `${code ? `Промокод ${code}` : `Акция «${d.name}»`} изменена`, after: data });
    } else {
      const c = await prisma.discount.create({ data });
      savedId = c.id;
      await logAdmin({ userId: staff.id, action: "CREATE", entity: "Discount", entityId: c.id, summary: `${code ? `Создан промокод ${code}` : `Создана акция «${d.name}»`}`, after: data });
    }
  } catch (e) {
    if (isUniqueError(e)) return { error: "Такой промокод уже существует" };
    throw e;
  }
  refresh();
  if (!id) redirect(`/admin/discounts/${savedId}`);
  return { ok: true, message: "Сохранено" };
}

export async function toggleDiscountAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const d = await prisma.discount.findUnique({ where: { id: str(fd, "id") } });
  if (!d) return { error: "Скидка не найдена" };
  await prisma.discount.update({ where: { id: d.id }, data: { isActive: !d.isActive } });
  await logAdmin({ userId: staff.id, action: d.isActive ? "UNPUBLISH" : "PUBLISH", entity: "Discount", entityId: d.id, summary: `${d.code ?? d.name}: ${d.isActive ? "выключена" : "включена"}` });
  refresh();
  return { ok: true };
}

export async function deleteDiscountAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const d = await prisma.discount.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { orderDiscounts: true } } } });
  if (!d) return { error: "Скидка не найдена" };
  // Скидку, уже применённую в заказах, не удаляем — заказы ссылаются на неё
  if (d._count.orderDiscounts) return { error: `Скидка применена в ${d._count.orderDiscounts} заказах — её можно только выключить` };
  await prisma.discount.delete({ where: { id: d.id } });
  await logAdmin({ userId: staff.id, action: "DELETE", entity: "Discount", entityId: d.id, summary: `Удалена скидка ${d.code ?? `«${d.name}»`}` });
  refresh();
  redirect("/admin/discounts");
}

// ───────────── Уровни лояльности ─────────────

export async function saveLevelAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const parsed = z.object({
    name: z.string().min(2, "Название уровня — минимум 2 символа").max(40),
    minSpend: z.coerce.number().int().min(0, "Порог не может быть отрицательным"),
    cashbackPercent: z.coerce.number().min(0).max(30, "Кешбэк — не больше 30%"),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #RRGGBB"),
  }).safeParse({ name: str(fd, "name"), minSpend: str(fd, "minSpend"), cashbackPercent: str(fd, "cashbackPercent").replace(",", "."), color: str(fd, "color") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const before = await prisma.loyaltyLevel.findUnique({ where: { id } });
  if (!before) return { error: "Уровень не найден" };
  // Пороги должны расти вместе с порядком уровней, у первого — 0
  const levels = await prisma.loyaltyLevel.findMany({ orderBy: { sortOrder: "asc" } });
  const idx = levels.findIndex((l) => l.id === id);
  if (idx === 0 && parsed.data.minSpend !== 0) return { error: "У первого уровня порог должен быть 0" };
  if (idx > 0 && parsed.data.minSpend <= levels[idx - 1].minSpend) return { error: `Порог должен быть больше, чем у уровня «${levels[idx - 1].name}»` };
  if (idx < levels.length - 1 && parsed.data.minSpend >= levels[idx + 1].minSpend) return { error: `Порог должен быть меньше, чем у уровня «${levels[idx + 1].name}»` };

  await prisma.loyaltyLevel.update({ where: { id }, data: parsed.data });
  // Порог изменился — пересчитываем уровни клиентов
  if (before.minSpend !== parsed.data.minSpend) {
    const users = await prisma.user.findMany({ where: { role: "CUSTOMER" }, select: { id: true } });
    for (const u of users) await prisma.$transaction((tx) => syncLevel(tx, u.id));
  }
  await logAdmin({ userId: staff.id, action: "UPDATE", entity: "LoyaltyLevel", entityId: id, summary: `Уровень «${parsed.data.name}»: порог ${parsed.data.minSpend}, кешбэк ${parsed.data.cashbackPercent}%`, before: { minSpend: before.minSpend, cashbackPercent: before.cashbackPercent }, after: parsed.data });
  refresh();
  return { ok: true, message: "Сохранено" };
}
