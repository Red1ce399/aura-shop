"use server";
// Оформление заказа из корзины и «Купить в 1 клик».
// Цены и остатки всегда берутся из БД заново — данным из формы доверяем только в части контактов и выбора доставки.
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getDeliveryRates, loadCart } from "@/lib/cart";
import { deliveryCost } from "@/lib/delivery";
import { BonusError, createOrder, ORDERS_COOKIE, PromoLimitError, StockError } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";
import { getDictionary, promoErrorText } from "@/i18n";
import { getPricingRules } from "@/lib/products";
import { getAncestorMap } from "@/lib/catalog";
import { priceVariant } from "@/lib/pricing";
import { checkoutSchema, oneClickSchema } from "@/lib/validation";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

// message — готовый текст ошибки, если ему нужны подстановки (например, минимальная сумма промокода)
export type CheckoutState = { ok: boolean; error?: string; message?: string; field?: string; number?: string } | null;

// Запоминаем заказ в cookie браузера — чтобы гость мог открыть страницу своего заказа
async function rememberOrder(id: string) {
  const store = await cookies();
  const ids = (store.get(ORDERS_COOKIE)?.value ?? "").split(".").filter(Boolean);
  store.set(ORDERS_COOKIE, [id, ...ids].slice(0, 20).join("."), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
}

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const langRaw = String(formData.get("lang") ?? "");
  const lang = isLocale(langRaw) ? langRaw : DEFAULT_LOCALE;

  const parsed = checkoutSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    deliveryMethod: formData.get("deliveryMethod"),
    paymentMethod: formData.get("paymentMethod"),
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
    comment: formData.get("comment") || undefined,
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "invalid", field: String(issue?.path[0] ?? "") };
  }
  const d = parsed.data;

  // Товары в заказе сохраняем с русскими названиями — их читает менеджер.
  // Телефон передаётся для проверки промокода «на первый заказ» и лимита на клиента.
  const user = await getCurrentUser();
  const cart = await loadCart("ru", { phone: d.phone });
  if (!cart || cart.lines.length === 0) return { ok: false, error: "errEmpty" };
  if (cart.hasStockProblem) return { ok: false, error: "errStock" };
  if (cart.promoError) {
    const dict = await getDictionary(lang);
    return { ok: false, error: cart.promoError.error, message: promoErrorText(dict, cart.promoError, lang) };
  }

  const rates = await getDeliveryRates();
  let order;
  try {
    order = await createOrder({
      userId: user?.id,
      promo: cart.promo,
      bonusSpent: cart.bonus?.spend ?? 0,
      customerName: d.name,
      customerPhone: d.phone,
      customerEmail: d.email || null,
      deliveryMethod: d.deliveryMethod,
      paymentMethod: d.paymentMethod,
      city: d.deliveryMethod === "PICKUP" ? null : d.deliveryMethod === "REGION" ? d.city : d.city || "Ташкент",
      address: d.deliveryMethod === "PICKUP" ? null : d.address,
      comment: d.comment,
      deliveryCost: deliveryCost(d.deliveryMethod, cart.goodsTotal, rates),
      locale: lang,
      clearCartId: cart.id,
      lines: cart.lines.map((l) => ({
        productId: l.productId,
        variantId: l.variantId,
        name: l.name,
        variantLabel: l.variantLabel,
        sku: l.sku,
        basePrice: l.price.base,
        price: l.price.final,
        quantity: l.quantity,
        tintColor: l.tintColor,
        ruleId: l.price.rule?.id,
        ruleName: l.price.rule?.name,
      })),
    });
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: "errStock" };
    if (e instanceof BonusError) return { ok: false, error: "errBonus" };
    if (e instanceof PromoLimitError) {
      const dict = await getDictionary(lang);
      return { ok: false, error: "promoLimit", message: dict.cart.promoLimit };
    }
    throw e;
  }

  await rememberOrder(order.id);
  redirect(`/${lang}/order/${order.id}`);
}

export async function oneClickAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const langRaw = String(formData.get("lang") ?? "");
  const lang = isLocale(langRaw) ? langRaw : DEFAULT_LOCALE;

  const parsed = oneClickSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity") ?? 1,
    name: formData.get("name"),
    phone: formData.get("phone"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid" };
  const d = parsed.data;

  const v = await prisma.productVariant.findFirst({ where: { id: d.variantId, product: { status: "ACTIVE" } }, include: { product: true } });
  if (!v) return { ok: false, error: "errEmpty" };
  if (v.stock < d.quantity) return { ok: false, error: "errStock" };

  const [rules, ancestors] = await Promise.all([getPricingRules(), getAncestorMap()]);
  const p = v.product;
  const price = priceVariant(v, { id: p.id, brandId: p.brandId, categoryChain: ancestors.get(p.categoryId) ?? [p.categoryId] }, rules);

  try {
    const order = await createOrder({
      isOneClick: true,
      userId: (await getCurrentUser())?.id,
      customerName: d.name,
      customerPhone: d.phone,
      deliveryMethod: "PICKUP", // способ доставки уточнит менеджер по телефону
      paymentMethod: "CASH",
      deliveryCost: 0,
      locale: lang,
      lines: [{ productId: p.id, variantId: v.id, name: p.name, variantLabel: v.label, sku: v.sku, basePrice: price.base, price: price.final, quantity: d.quantity, ruleId: price.rule?.id, ruleName: price.rule?.name }],
    });
    await rememberOrder(order.id);
    return { ok: true, number: order.number };
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: "errStock" };
    throw e;
  }
}
