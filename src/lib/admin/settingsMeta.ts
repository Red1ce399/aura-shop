// Описание редактируемых настроек магазина: подпись, группа, тип значения
import type { SettingKey } from "@/lib/settings";

export type SettingMeta = { key: SettingKey; label: string; group: string; number?: { min: number; max: number }; hint?: string };

export const SETTINGS_META: SettingMeta[] = [
  { key: "store.name", label: "Название магазина", group: "Магазин" },
  { key: "store.phone", label: "Телефон", group: "Магазин" },
  { key: "store.email", label: "Email", group: "Магазин" },
  { key: "store.address", label: "Адрес", group: "Магазин" },
  { key: "store.hours", label: "Часы работы", group: "Магазин" },
  { key: "delivery.courier", label: "Курьер по Ташкенту, сум", group: "Доставка", number: { min: 0, max: 10_000_000 } },
  { key: "delivery.express", label: "Экспресс-доставка, сум", group: "Доставка", number: { min: 0, max: 10_000_000 } },
  { key: "delivery.region", label: "Доставка в регионы, сум", group: "Доставка", number: { min: 0, max: 10_000_000 } },
  { key: "delivery.freeFrom", label: "Бесплатный курьер от, сум", group: "Доставка", number: { min: 0, max: 100_000_000 }, hint: "0 — бесплатной доставки нет" },
  { key: "loyalty.maxSpendPercent", label: "Оплата баллами — до % заказа", group: "Баллы и опт", number: { min: 0, max: 100 } },
  { key: "loyalty.expireDays", label: "Срок жизни баллов, дней", group: "Баллы и опт", number: { min: 0, max: 3650 }, hint: "0 — баллы не сгорают" },
  { key: "loyalty.welcomeBonus", label: "Приветственные баллы при регистрации", group: "Баллы и опт", number: { min: 0, max: 1_000_000 } },
  { key: "wholesale.discountPercent", label: "Оптовая скидка, %", group: "Баллы и опт", number: { min: 0, max: 50 } },
];
