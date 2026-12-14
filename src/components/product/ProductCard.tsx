// Карточка товара в списках и подборках
import Link from "next/link";
import { Palette, Star } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { ProductCardData } from "@/lib/products";
import { ProductVisual } from "./ProductVisual";
import { Price } from "./Price";
import { CardActions } from "./CardActions";
import { CompareButton, FavoriteButton } from "@/components/user/UserState";

export function ProductCard({ p, lang, dict }: { p: ProductCardData; lang: Locale; dict: Dictionary }) {
  const href = `/${lang}/product/${p.slug}`;
  return (
    <article className="group relative flex flex-col">
      {/* Кнопки вне ссылки — нельзя вкладывать интерактивные элементы в <a> */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <FavoriteButton productId={p.id} />
        <CompareButton productId={p.id} />
      </div>
      <Link href={href} className="hover-sheen relative mb-4 flex aspect-[.92] items-center justify-center overflow-hidden rounded-soft bg-paper transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-card">
        <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(circle at 30% 25%, #fff, transparent 45%), linear-gradient(150deg, ${p.swatch}55, #f4eee5)` }} />
        <ProductVisual swatch={p.swatch} unit={p.unit} brand={p.brand.name} />
        {/* Бейджи */}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.price.percent > 0 && <span className="rounded-full bg-clay px-2.5 py-1 text-[11px] font-semibold text-white">−{p.price.percent}%</span>}
          {p.isNew && <span className="rounded-full bg-olive px-2.5 py-1 text-[11px] font-semibold text-white">{dict.product.new}</span>}
          {p.price.rule?.badge && <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] text-white">{p.price.rule.badge}</span>}
        </div>
        {p.isTintable && <span title={dict.product.tintable} className="absolute bottom-3 left-3 grid h-8 w-8 place-items-center rounded-full bg-paper/90 text-clay"><Palette size={15} /></span>}
      </Link>

      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="uppercase tracking-wider">{p.brand.name}</span>
        {p.ratingCount > 0 && <span className="flex items-center gap-1"><Star size={12} className="fill-gold text-gold" />{p.rating.toFixed(1)}</span>}
      </div>
      <Link href={href} className="mt-1 line-clamp-2 font-display text-xl leading-snug hover:text-clay">{p.name}</Link>
      <p className="mt-1 line-clamp-1 text-sm text-muted">{p.type}</p>

      <div className="mt-auto pt-3">
        <Price price={p.price} lang={lang} currency={dict.common.currency} from={p.variantsCount > 1 ? dict.common.from : undefined} />
        <p className={`mt-1 text-xs ${p.inStock ? "text-olive-dark" : "text-muted"}`}>{p.inStock ? dict.product.inStock : dict.product.outOfStock}</p>
        <CardActions
          href={href} variantId={p.defaultVariantId} single={p.variantsCount === 1} disabled={!p.inStock}
          labels={{ addToCart: dict.product.addToCart, packing: dict.product.packing, added: dict.product.added, outOfStock: dict.product.outOfStock }}
        />
      </div>
    </article>
  );
}
