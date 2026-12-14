// Хеширование паролей через встроенный scrypt — без внешних зависимостей.
// Формат хранения: scrypt$<соль hex>$<хеш hex>
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [algo, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  // Сравнение за постоянное время — защита от тайминг-атак
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
