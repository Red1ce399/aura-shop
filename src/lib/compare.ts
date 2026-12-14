// Сравнение товаров: список id в cookie (работает и без входа), не больше COMPARE_LIMIT
import { cookies } from "next/headers";

export const COMPARE_COOKIE = "aura_compare";
export const COMPARE_LIMIT = 4;

export async function getCompareIds(): Promise<string[]> {
  const raw = (await cookies()).get(COMPARE_COOKIE)?.value ?? "";
  return raw.split(".").filter((id) => /^[a-z0-9]{10,40}$/i.test(id)).slice(0, COMPARE_LIMIT);
}

export async function setCompareIds(ids: string[]): Promise<void> {
  (await cookies()).set(COMPARE_COOKIE, ids.slice(0, COMPARE_LIMIT).join("."), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
