// Схемы проверки данных форм (Zod). Сообщения об ошибках — ключи словаря auth.*,
// чтобы показывать их на языке пользователя.
import { z } from "zod";

/** Приводит телефон к виду +998XXXXXXXXX; возвращает null, если номер некорректный */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const full = digits.length === 9 ? `998${digits}` : digits;
  return /^998\d{9}$/.test(full) ? `+${full}` : null;
}

/** Красивый вид номера: +998 90 123 45 67 */
export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.length !== 12) return phone;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

export const phoneSchema = z
  .string()
  .transform((v, ctx) => {
    const phone = normalizePhone(v);
    if (!phone) {
      ctx.addIssue({ code: "custom", message: "errPhone" });
      return z.NEVER;
    }
    return phone;
  });

export const subscribeSchema = z.object({
  contact: z.string().trim().min(5).max(120),
});

export const callbackSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phoneSchema,
  topic: z.string().trim().max(300).optional(),
});

// Согласие: чекбокс присылает "on"
const consentSchema = z.literal("on", { error: "errConsent" });

/** Оформление заказа из корзины */
export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "errName").max(80, "errName"),
    phone: phoneSchema,
    email: z.union([z.literal(""), z.email("errEmail")]).optional(),
    deliveryMethod: z.enum(["PICKUP", "COURIER", "EXPRESS", "REGION"]),
    paymentMethod: z.enum(["CASH", "CARD", "CLICK", "BANK_TRANSFER"]),
    city: z.string().trim().max(80).optional(),
    address: z.string().trim().max(300).optional(),
    comment: z.string().trim().max(1000).optional(),
    consent: consentSchema,
  })
  // Для доставки адрес обязателен, для самовывоза — нет
  .refine((d) => d.deliveryMethod === "PICKUP" || (d.address?.length ?? 0) >= 5, { message: "errAddress", path: ["address"] });

// ───────────── Личный кабинет ─────────────

const passwordSchema = z.string().min(6, "errPasswordShort").max(100, "errPasswordShort");

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "errInvalid").max(100),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "errName").max(80, "errName"),
    phone: phoneSchema,
    password: passwordSchema,
    password2: z.string(),
    consent: consentSchema,
  })
  .refine((d) => d.password === d.password2, { message: "errPasswordMatch", path: ["password2"] });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "errName").max(80, "errName"),
  email: z.union([z.literal(""), z.email("errEmail")]),
});

export const passwordChangeSchema = z
  .object({ current: z.string().min(1, "errCurrentPassword"), password: passwordSchema, password2: z.string() })
  .refine((d) => d.password === d.password2, { message: "errPasswordMatch", path: ["password2"] });

export const addressSchema = z.object({
  title: z.string().trim().min(1, "errRequired").max(60),
  city: z.string().trim().min(2, "errRequired").max(80),
  street: z.string().trim().min(3, "errRequired").max(200),
  apartment: z.string().trim().max(40).optional(),
  comment: z.string().trim().max(300).optional(),
});

/** «Купить в 1 клик» — только имя и телефон */
export const oneClickSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(999),
  name: z.string().trim().min(2, "errName").max(80, "errName"),
  phone: phoneSchema,
  consent: consentSchema,
});
