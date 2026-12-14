// Расчёт стоимости доставки — чистая функция, используется и на сервере, и в форме заказа.

export const DELIVERY_METHODS = ["PICKUP", "COURIER", "EXPRESS", "REGION"] as const;
export type DeliveryMethodCode = (typeof DELIVERY_METHODS)[number];

export const PAYMENT_METHODS = ["CASH", "CARD", "CLICK", "BANK_TRANSFER"] as const;
export type PaymentMethodCode = (typeof PAYMENT_METHODS)[number];

export type DeliveryRates = { courier: number; express: number; region: number; freeFrom: number };

/** Стоимость доставки. Бесплатный порог действует только на курьера по Ташкенту. */
export function deliveryCost(method: DeliveryMethodCode, itemsTotal: number, rates: DeliveryRates): number {
  switch (method) {
    case "PICKUP":
      return 0;
    case "COURIER":
      return itemsTotal >= rates.freeFrom ? 0 : rates.courier;
    case "EXPRESS":
      return rates.express;
    case "REGION":
      return rates.region;
  }
}
