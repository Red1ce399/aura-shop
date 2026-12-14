// Доступ к админке. Роли: ADMIN — всё; MANAGER — заказы, клиенты (без корректировки баллов), отзывы, заявки.
import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "@/lib/session";

export type StaffRole = "ADMIN" | "MANAGER";
export type Staff = CurrentUser & { role: StaffRole };

const isStaff = (u: CurrentUser | null): u is Staff => !!u && (u.role === "ADMIN" || u.role === "MANAGER");

/** Для страниц админки: сотрудник нужной роли, иначе — вход или дашборд */
export async function requireStaff(roles: StaffRole[] = ["ADMIN", "MANAGER"]): Promise<Staff> {
  const user = await getCurrentUser();
  if (!isStaff(user)) redirect("/admin/login");
  if (!roles.includes(user.role)) redirect("/admin?denied=1");
  return user;
}

export class AccessError extends Error {}

/** Для серверных действий: проверка роли без редиректа (действие может вызываться откуда угодно) */
export async function assertStaff(roles: StaffRole[] = ["ADMIN", "MANAGER"]): Promise<Staff> {
  const user = await getCurrentUser();
  if (!isStaff(user) || !roles.includes(user.role)) throw new AccessError("Недостаточно прав");
  return user;
}
