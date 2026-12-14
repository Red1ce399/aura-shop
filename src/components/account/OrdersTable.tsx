// Таблица заказов в кабинете
import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { formatDate, formatNumber, formatPrice, t, type Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

type Row = { id: string; number: string; createdAt: Date; status: OrderStatus; total: number; bonusEarned: number };

const STATUS_CLS: Record<OrderStatus, string> = {
  NEW: "bg-gold/15 text-ink",
  CONFIRMED: "bg-gold/15 text-ink",
  PROCESSING: "bg-gold/15 text-ink",
  READY_FOR_DELIVERY: "bg-olive-pale text-olive-dark",
  DELIVERING: "bg-olive-pale text-olive-dark",
  COMPLETED: "bg-olive text-white",
  CANCELLED: "bg-line text-muted",
};

export function OrdersTable({ orders, lang, dict }: { orders: Row[]; lang: Locale; dict: Dictionary }) {
  const a = dict.account;
  if (orders.length === 0) return <p className="rounded-studio border border-dashed border-line p-8 text-center text-muted">{a.noOrders}</p>;
  return (
    <ul className="divide-y divide-line rounded-studio border border-line bg-paper">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/${lang}/order/${o.id}`} className="grid grid-cols-2 items-center gap-2 p-4 transition hover:bg-pearl sm:grid-cols-[1fr_1fr_auto_auto] sm:gap-6">
            <span><strong>{o.number}</strong><span className="block text-xs text-muted">{formatDate(o.createdAt, lang)}</span></span>
            <span className="justify-self-end sm:justify-self-start"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLS[o.status]}`}>{dict.orderStatus[o.status]}</span></span>
            {/* Начисленные за заказ баллы */}
            <span className="text-sm text-olive-dark">{o.bonusEarned > 0 ? t(dict.product.cashback, { n: formatNumber(o.bonusEarned, lang) }) : ""}</span>
            <span className="justify-self-end font-semibold">{formatPrice(o.total, lang, dict.common.currency)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
