// Работа с переводами: словари интерфейса, перевод контента из БД, форматирование.
import { INTL_LOCALE, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/ru";
import type { PromoError } from "@/lib/promo";

export type { Dictionary };

const loaders: Record<Locale, () => Promise<{ default: Dictionary }>> = {
  ru: () => import("./dictionaries/ru"),
  zh: () => import("./dictionaries/zh"),
  es: () => import("./dictionaries/es"),
  fr: () => import("./dictionaries/fr"),
  pl: () => import("./dictionaries/pl"),
  it: () => import("./dictionaries/it"),
  ja: () => import("./dictionaries/ja"),
  ko: () => import("./dictionaries/ko"),
  kk: () => import("./dictionaries/kk"),
  th: () => import("./dictionaries/th"),
};

export async function getDictionary(lang: Locale): Promise<Dictionary> {
  return (await loaders[lang]()).default;
}

/** Подстановка переменных: t("Осталось {sum}", { sum: "10 000" }) */
export function t(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}

/**
 * Перевод поля сущности из БД. translations — JSON вида { "zh": { "name": "…" } }.
 * Если перевода нет — возвращается исходное (русское) значение.
 */
export function localized<T extends { translations?: unknown }>(entity: T, field: keyof T & string, lang: Locale): string {
  const base = (entity[field] as string | null | undefined) ?? "";
  if (lang === "ru" || !entity.translations || typeof entity.translations !== "object") return base;
  const tr = (entity.translations as Record<string, Record<string, string> | undefined>)[lang];
  return tr?.[field] || base;
}

/** Тексты ошибок оформления заказа по ключам, которые возвращают серверные действия */
export function checkoutErrors(dict: Dictionary): Record<string, string> {
  const c = dict.checkout;
  return { errName: c.errName, errEmail: c.errEmail, errAddress: c.errAddress, errStock: c.errStock, errEmpty: c.errEmpty, errBonus: c.errBonus, errPhone: dict.auth.errPhone, errConsent: dict.auth.errConsent };
}

/** Тексты ошибок форм входа, регистрации и кабинета */
export function formErrors(dict: Dictionary): Record<string, string> {
  const a = dict.auth, ac = dict.account;
  return {
    ...checkoutErrors(dict),
    errInvalid: a.errInvalid, errBlocked: a.errBlocked, errPhoneTaken: a.errPhoneTaken, errPasswordShort: a.errPasswordShort, errPasswordMatch: a.errPasswordMatch,
    errCurrentPassword: ac.errCurrentPassword, errLimit: ac.errLimit, errStaff: ac.errStaff, errRequired: dict.common.required,
  };
}

/** Текст ошибки промокода (с подстановкой минимальной суммы) */
export function promoErrorText(dict: Dictionary, err: { error: PromoError; minAmount?: number }, lang: Locale): string {
  return t(dict.cart[err.error], { sum: formatPrice(err.minAmount ?? 0, lang, dict.common.currency) });
}

/** Цена: «1 250 000 сум» / «1,250,000 UZS»-подобный формат по локали */
export function formatPrice(amount: number, lang: Locale, currency: string): string {
  return `${new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

export function formatNumber(value: number, lang: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 1 }).format(value);
}

export function formatDate(date: Date | string, lang: Locale, withTime = false): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    day: "numeric", month: "long", year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(date));
}
