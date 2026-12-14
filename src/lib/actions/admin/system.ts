"use server";
// Система: информационные страницы и настройки магазина. Только для ADMIN.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { getSettings } from "@/lib/settings";
import { SETTINGS_META } from "@/lib/admin/settingsMeta";
import { bool, firstIssue, isUniqueError, opt, slugify, slugSchema, str, type FormState } from "@/lib/admin/form";

const admin = () => assertStaff(["ADMIN"]);
// Юридические страницы, на которые ссылаются формы сайта, — нельзя удалить или переименовать
const PROTECTED = ["personal-data-consent", "privacy-policy", "public-offer", "loyalty-rules"];

export async function savePageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const title = str(fd, "title");
  const parsed = z.object({
    title: z.string().min(2, "Заголовок — минимум 2 символа").max(200),
    slug: slugSchema,
    content: z.string().min(10, "Текст страницы слишком короткий"),
    sortOrder: z.coerce.number().int().min(0).max(1000),
  }).safeParse({ title, slug: str(fd, "slug") || slugify(title), content: str(fd, "content"), sortOrder: str(fd, "sortOrder") || 0 });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = { ...parsed.data, version: opt(fd, "version"), isLegal: bool(fd, "isLegal"), isPublished: bool(fd, "isPublished"), showInFooter: bool(fd, "showInFooter") };

  let savedId = id;
  try {
    if (id) {
      const before = await prisma.page.findUnique({ where: { id } });
      if (!before) return { error: "Страница не найдена" };
      if (PROTECTED.includes(before.slug) && data.slug !== before.slug) return { error: "Адрес этой страницы менять нельзя — на него ссылаются формы сайта" };
      await prisma.page.update({ where: { id }, data });
      await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Page", entityId: id, summary: `Страница «${data.title}» изменена${before.version !== data.version ? ` (версия ${before.version ?? "—"} → ${data.version ?? "—"})` : ""}`, before: { content: before.content.slice(0, 2000) }, after: { content: data.content.slice(0, 2000) } });
    } else {
      const p = await prisma.page.create({ data });
      savedId = p.id;
      await logAdmin({ userId: staff.id, action: "CREATE", entity: "Page", entityId: p.id, summary: `Создана страница «${data.title}»` });
    }
  } catch (e) {
    if (isUniqueError(e)) return { error: "Страница с таким адресом уже есть" };
    throw e;
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/content/${savedId}`);
  return { ok: true, message: "Сохранено" };
}

export async function deletePageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const p = await prisma.page.findUnique({ where: { id: str(fd, "id") } });
  if (!p) return { error: "Страница не найдена" };
  if (PROTECTED.includes(p.slug)) return { error: "Эту страницу удалить нельзя — её можно только снять с публикации" };
  await prisma.page.delete({ where: { id: p.id } });
  await logAdmin({ userId: staff.id, action: "DELETE", entity: "Page", entityId: p.id, summary: `Удалена страница «${p.title}»` });
  revalidatePath("/", "layout");
  redirect("/admin/content");
}

export async function saveSettingsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const current = await getSettings();
  const changes: { key: string; from: string; to: string }[] = [];
  for (const m of SETTINGS_META) {
    const value = str(fd, m.key);
    if (m.number) {
      const n = Number(value.replace(/\s/g, ""));
      if (value === "" || !Number.isInteger(n) || n < m.number.min || n > m.number.max) return { error: `«${m.label}»: целое число от ${m.number.min} до ${m.number.max}` };
      if (String(n) !== current[m.key]) changes.push({ key: m.key, from: current[m.key], to: String(n) });
    } else {
      if (!value) return { error: `Заполните «${m.label}»` };
      if (value !== current[m.key]) changes.push({ key: m.key, from: current[m.key], to: value.slice(0, 300) });
    }
  }
  if (!changes.length) return { error: "Ничего не изменилось" };
  await prisma.$transaction(changes.map((c) => prisma.setting.upsert({ where: { key: c.key }, create: { key: c.key, value: c.to }, update: { value: c.to } })));
  await logAdmin({
    userId: staff.id, action: "UPDATE", entity: "Setting", entityId: "settings",
    summary: `Настройки: ${changes.map((c) => `${SETTINGS_META.find((m) => m.key === c.key)?.label} ${c.from} → ${c.to}`).join("; ")}`,
    before: Object.fromEntries(changes.map((c) => [c.key, c.from])), after: Object.fromEntries(changes.map((c) => [c.key, c.to])),
  });
  revalidatePath("/", "layout");
  return { ok: true, message: `Изменено настроек: ${changes.length}` };
}
