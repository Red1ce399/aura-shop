// Форматирование и подписи для админки (админка только на русском)
import type { DeliveryMethod, OrderStatus, PaymentMethod, PaymentStatus, ProductStatus } from "@prisma/client";

// Статус товара: [подпись, классы значка]
export const PRODUCT_STATUS: Record<ProductStatus, [string, string]> = {
  ACTIVE: ["Опубликован", "bg-olive-pale text-olive-dark"],
  DRAFT: ["Черновик", "bg-pearl text-muted"],
  ARCHIVED: ["В архиве", "bg-line text-muted"],
};

export const money = (n: number) => `${new Intl.NumberFormat("ru-RU").format(n)} сум`;
// Русское склонение: 1 заказ, 3 заказа, 5 заказов
export const plural = (n: number, one: string, few: string, many: string) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
export const num =(n: number) => new Intl.NumberFormat("ru-RU").format(n);
export const dateTime = (d: Date) => new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
export const date = (d: Date) => new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d);

export const ORDER_STATUS: Record<OrderStatus, string> = {
  NEW: "Новый", CONFIRMED: "Подтверждён", PROCESSING: "Собирается", READY_FOR_DELIVERY: "Готов к выдаче",
  DELIVERING: "Доставляется", COMPLETED: "Выполнен", CANCELLED: "Отменён",
};
export const ORDER_STATUS_CLS: Record<OrderStatus, string> = {
  NEW: "bg-clay text-white", CONFIRMED: "bg-gold/20 text-ink", PROCESSING: "bg-gold/20 text-ink", READY_FOR_DELIVERY: "bg-olive-pale text-olive-dark",
  DELIVERING: "bg-olive-pale text-olive-dark", COMPLETED: "bg-olive text-white", CANCELLED: "bg-line text-muted",
};
export const PAYMENT_STATUS: Record<PaymentStatus, string> = { PENDING: "Не оплачен", PAID: "Оплачен", REFUNDED: "Возврат" };
export const PAYMENT_METHOD: Record<PaymentMethod, string> = { CASH: "Наличные", CARD: "Карта", CLICK: "Click", BANK_TRANSFER: "Перечисление" };
export const DELIVERY_METHOD: Record<DeliveryMethod, string> = { PICKUP: "Самовывоз", COURIER: "Курьер", EXPRESS: "Экспресс", REGION: "Регионы" };
