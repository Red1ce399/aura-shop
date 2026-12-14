// Сессии входа. В cookie лежит случайный токен, в БД — только его SHA-256:
// утечка таблицы Session не даёт войти под чужим аккаунтом.
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db";

export const SESSION_COOKIE = "aura_session";
const SESSION_DAYS = 30;

export type CurrentUser = { id: string; name: string; phone: string; email: string | null; role: "CUSTOMER" | "MANAGER" | "ADMIN"; isWholesale: boolean };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Текущий пользователь (кешируется в пределах одного запроса) */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { token: hashToken(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || session.user.isBlocked) return null;
  const u = session.user;
  return { id: u.id, name: u.name, phone: u.phone, email: u.email, role: u.role, isWholesale: u.isWholesale };
});

/** Для страниц кабинета: пользователь или переход на вход (layout и страница рендерятся параллельно — проверяем в обоих) */
export async function requireUser(lang: string, next = `/${lang}/account`): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Создать сессию и поставить cookie. Только в серверных действиях. */
export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await prisma.session.create({ data: { token: hashToken(token), userId, expiresAt } });
  // Заодно чистим просроченные сессии этого пользователя
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", expires: expiresAt, secure: process.env.NODE_ENV === "production" });
}

/** Завершить текущую сессию */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { token: hashToken(token) } });
  store.delete(SESSION_COOKIE);
}
