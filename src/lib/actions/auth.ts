"use server";
// Регистрация, вход и выход по телефону и паролю.
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { attachCartToUser, detachCart } from "@/lib/cart";
import { getNumberSetting } from "@/lib/settings";
import { loginSchema, registerSchema } from "@/lib/validation";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

export type AuthState = { error?: string; field?: string } | null;

// Хеш-«пустышка»: при несуществующем телефоне всё равно считаем scrypt, чтобы по времени ответа нельзя было понять, зарегистрирован ли номер
const DUMMY_HASH = hashPassword("dummy-password-for-timing");

function readLang(fd: FormData) {
  const raw = String(fd.get("lang") ?? "");
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

/** Куда вернуть после входа: только внутренние адреса сайта */
function safeNext(fd: FormData, lang: string) {
  const next = String(fd.get("next") ?? "");
  return next.startsWith(`/${lang}/`) && !next.startsWith("//") ? next : `/${lang}/account`;
}

export async function loginAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const lang = readLang(fd);
  const parsed = loginSchema.safeParse({ phone: fd.get("phone"), password: fd.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "errInvalid" };

  const user = await prisma.user.findUnique({ where: { phone: parsed.data.phone } });
  const ok = verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "errInvalid" };
  if (user.isBlocked) return { error: "errBlocked" };

  await createSession(user.id);
  await attachCartToUser(user.id);
  redirect(safeNext(fd, lang));
}

export async function registerAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const lang = readLang(fd);
  const parsed = registerSchema.safeParse({
    name: fd.get("name"), phone: fd.get("phone"), password: fd.get("password"), password2: fd.get("password2"), consent: fd.get("consent"),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue?.message ?? "invalid", field: String(issue?.path[0] ?? "") };
  }
  const d = parsed.data;
  if (await prisma.user.findUnique({ where: { phone: d.phone }, select: { id: true } })) return { error: "errPhoneTaken", field: "phone" };

  const [start, consentPage, welcome, expireDays] = await Promise.all([
    prisma.loyaltyLevel.findFirst({ orderBy: { minSpend: "asc" } }),
    prisma.page.findUnique({ where: { slug: "personal-data-consent" }, select: { version: true } }),
    getNumberSetting("loyalty.welcomeBonus"),
    getNumberSetting("loyalty.expireDays"),
  ]);

  const user = await prisma.user.create({
    data: {
      name: d.name,
      phone: d.phone,
      passwordHash: hashPassword(d.password),
      locale: lang,
      loyaltyLevelId: start?.id ?? null,
      loyaltyBalance: Math.max(0, welcome),
      consentAt: new Date(), // фиксируем, когда и какую редакцию согласия принял пользователь
      consentVersion: consentPage?.version ?? null,
      ...(welcome > 0
        ? { loyaltyEntries: { create: { type: "ADJUSTMENT", amount: welcome, description: "Приветственный бонус за регистрацию", expiresAt: expireDays > 0 ? new Date(Date.now() + expireDays * 86_400_000) : null } } }
        : {}),
    },
  });

  await createSession(user.id);
  await attachCartToUser(user.id);
  redirect(safeNext(fd, lang));
}

export async function logoutAction(lang: string): Promise<void> {
  await destroySession();
  await detachCart();
  redirect(`/${isLocale(lang) ? lang : DEFAULT_LOCALE}`);
}
