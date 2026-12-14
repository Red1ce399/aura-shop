"use server";
// Серверные действия корзины. Каждая операция проверяет, что позиция принадлежит корзине текущего посетителя.
import { refresh } from "next/cache";
import { prisma } from "@/lib/db";
import { ensureCartId, loadCart, readCartToken } from "@/lib/cart";
import { checkPromo, normalizeCode } from "@/lib/promo";
import { getCurrentUser } from "@/lib/session";
import { getDictionary, promoErrorText } from "@/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

export type CartActionResult = { ok: boolean; error?: "notFound" | "outOfStock"; limited?: number };

const MAX_QTY = 999;

/** Добавить вариант в корзину (количество суммируется, но не больше остатка) */
export async function addToCartAction(variantId: string, quantity = 1, tintColor?: string): Promise<CartActionResult> {
  const variant = await prisma.productVariant.findFirst({
    where: { id: variantId, product: { status: "ACTIVE" } },
    select: { id: true, stock: true },
  });
  if (!variant) return { ok: false, error: "notFound" };
  if (variant.stock <= 0) return { ok: false, error: "outOfStock" };

  const cartId = await ensureCartId();
  const existing = await prisma.cartItem.findUnique({ where: { cartId_variantId: { cartId, variantId } } });
  const wanted = (existing?.quantity ?? 0) + Math.max(1, Math.floor(quantity));
  const qty = Math.min(wanted, variant.stock, MAX_QTY);
  const color = tintColor?.trim().slice(0, 40) || existing?.tintColor || null;

  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    update: { quantity: qty, tintColor: color },
    create: { cartId, variantId, quantity: qty, tintColor: color },
  });
  refresh(); // обновить счётчик в шапке
  return { ok: true, limited: qty < wanted ? qty : undefined };
}

/** Изменить количество позиции; 0 — удалить */
export async function updateCartItemAction(itemId: string, quantity: number): Promise<CartActionResult> {
  const token = await readCartToken();
  if (!token) return { ok: false, error: "notFound" };
  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cart: { token } }, include: { variant: { select: { stock: true } } } });
  if (!item) return { ok: false, error: "notFound" };

  const q = Math.floor(quantity);
  if (q <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    const qty = Math.min(q, Math.max(item.variant.stock, 1), MAX_QTY);
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: qty } });
  }
  refresh();
  return { ok: true };
}

export async function removeCartItemAction(itemId: string): Promise<CartActionResult> {
  return updateCartItemAction(itemId, 0);
}

export async function clearCartAction(): Promise<CartActionResult> {
  const token = await readCartToken();
  if (token) await prisma.cartItem.deleteMany({ where: { cart: { token } } });
  refresh();
  return { ok: true };
}

export type PromoActionResult = { ok: boolean; message?: string };

/** Применить промокод: проверяем и сохраняем в корзину. Текст ошибки — на языке посетителя. */
export async function applyPromoAction(code: string, langRaw: string): Promise<PromoActionResult> {
  const lang = isLocale(langRaw) ? langRaw : DEFAULT_LOCALE;
  const dict = await getDictionary(lang);
  const cart = await loadCart(lang);
  if (!cart || cart.lines.length === 0) return { ok: false, message: dict.checkout.errEmpty };

  const user = await getCurrentUser();
  const res = await checkPromo(code, cart.lines, { userId: user?.id, isWholesale: user?.isWholesale });
  if (!res.ok) return { ok: false, message: promoErrorText(dict, res, lang) };

  await prisma.cart.update({ where: { id: cart.id }, data: { promoCode: normalizeCode(code) } });
  refresh();
  return { ok: true };
}

export async function removePromoAction(): Promise<PromoActionResult> {
  const token = await readCartToken();
  if (token) await prisma.cart.updateMany({ where: { token }, data: { promoCode: null } });
  refresh();
  return { ok: true };
}

/** Сколько баллов списать. Точный лимит применяется при расчёте корзины, здесь — только сохраняем желание. */
export async function setBonusAction(amount: number): Promise<CartActionResult> {
  const user = await getCurrentUser();
  const token = await readCartToken();
  if (!user || !token) return { ok: false, error: "notFound" };
  await prisma.cart.updateMany({ where: { token }, data: { bonusToSpend: Math.max(0, Math.floor(amount) || 0) } });
  refresh();
  return { ok: true };
}

/** Код цвета колеровки для позиции */
export async function setTintColorAction(itemId: string, tintColor: string): Promise<CartActionResult> {
  const token = await readCartToken();
  if (!token) return { ok: false, error: "notFound" };
  const res = await prisma.cartItem.updateMany({ where: { id: itemId, cart: { token } }, data: { tintColor: tintColor.trim().slice(0, 40) || null } });
  return { ok: res.count > 0 };
}
