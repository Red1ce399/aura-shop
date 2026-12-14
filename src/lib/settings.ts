// Настройки магазина из таблицы Setting (ключ-значение) с безопасными значениями по умолчанию.
import { cache } from "react";
import { prisma } from "./db";

const DEFAULTS = {
  "store.name": "AURA",
  "store.phone": "+998 (71) 200-00-00",
  "store.email": "hello@aura-demo.uz",
  "store.address": "г. Ташкент",
  "store.hours": "Пн–Вс: 9:00–18:00",
  "delivery.courier": "45000",
  "delivery.express": "80000",
  "delivery.region": "100000",
  "delivery.freeFrom": "500000",
  "loyalty.maxSpendPercent": "30",
  "loyalty.expireDays": "365",
  "loyalty.welcomeBonus": "20000",
  "wholesale.discountPercent": "7",
};

export type SettingKey = keyof typeof DEFAULTS;
export type Settings = Record<SettingKey, string>;

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await prisma.setting.findMany();
  const fromDb = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...DEFAULTS, ...fromDb } as Settings;
});

export async function getNumberSetting(key: SettingKey): Promise<number> {
  return Number((await getSettings())[key]) || 0;
}
