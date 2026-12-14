"use server";
// Вход сотрудников в админку (та же сессия, что и у сайта, но только для ролей ADMIN и MANAGER)
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { normalizePhone } from "@/lib/validation";

type State = { ok?: boolean; error?: string } | null;
const DUMMY_HASH = hashPassword("dummy-password-for-timing");

export async function adminLoginAction(_prev: State, fd: FormData): Promise<State> {
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  const password = String(fd.get("password") ?? "");
  const user = phone ? await prisma.user.findUnique({ where: { phone } }) : null;
  const ok = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok || user.role === "CUSTOMER") return { error: "Неверный телефон или пароль, либо нет доступа к админ-панели" };
  if (user.isBlocked) return { error: "Аккаунт заблокирован" };
  await createSession(user.id);
  redirect("/admin");
}

export async function adminLogoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
