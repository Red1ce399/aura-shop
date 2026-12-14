// Настройки языков витрины. Порядок — порядок в переключателе языков.
export const LOCALES = ["ru", "zh", "es", "fr", "pl", "it", "ja", "ko", "kk", "th"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ru";
export const LOCALE_COOKIE = "NEXT_LOCALE";

// Название языка на самом языке — для переключателя
export const LOCALE_NAMES: Record<Locale, string> = {
  ru: "Русский", zh: "中文", es: "Español", fr: "Français", pl: "Polski",
  it: "Italiano", ja: "日本語", ko: "한국어", kk: "Қазақша", th: "ไทย",
};

// Тег для Intl (форматирование чисел и дат)
export const INTL_LOCALE: Record<Locale, string> = {
  ru: "ru-RU", zh: "zh-CN", es: "es-ES", fr: "fr-FR", pl: "pl-PL",
  it: "it-IT", ja: "ja-JP", ko: "ko-KR", kk: "kk-KZ", th: "th-TH",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}
