// Общие помощники для форм админки
import { z } from "zod";

export type FormState = { ok?: boolean; error?: string; message?: string; preview?: PricePreview } | null;
export type PricePreview = { count: number; rows: { label: string; oldPrice: number; newPrice: number }[] };

// Транслитерация названия в адрес страницы (slug)
const MAP: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
export const slugify = (s: string) => s.toLowerCase().split("").map((c) => MAP[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Чтение полей FormData
export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const opt = (fd: FormData, k: string) => str(fd, k) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";

export const slugSchema = z.string().min(2, "Адрес — минимум 2 символа").max(120).regex(/^[a-z0-9-]+$/, "Адрес: только латиница, цифры и дефис");
export const money = z.coerce.number().int("Цена — целое число").min(0, "Цена не может быть отрицательной").max(1_000_000_000);

// Первая ошибка zod в виде строки
export const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Проверьте поля";

// Уникальное поле уже занято (Prisma P2002)
export const isUniqueError = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
