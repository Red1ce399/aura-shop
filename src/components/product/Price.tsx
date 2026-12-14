// Цена с зачёркнутой старой ценой
import { formatPrice } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { PriceInfo } from "@/lib/pricing";

export function Price({ price, lang, currency, from, size = "md" }: { price: PriceInfo; lang: Locale; currency: string; from?: string; size?: "md" | "lg" }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <strong className={`${size === "lg" ? "text-3xl" : "text-lg"} font-semibold ${price.discount ? "text-clay-dark" : ""}`}>
        {from && <span className="mr-1 text-sm font-normal text-muted">{from}</span>}
        {formatPrice(price.final, lang, currency)}
      </strong>
      {price.discount > 0 && <del className={`${size === "lg" ? "text-base" : "text-xs"} text-muted`}>{formatPrice(price.base, lang, currency)}</del>}
    </div>
  );
}
