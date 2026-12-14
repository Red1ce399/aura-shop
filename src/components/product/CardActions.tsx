"use client";
// Кнопка на карточке товара в списках.
// Одна фасовка — добавляем в корзину сразу; несколько — ведём в карточку выбирать фасовку.
import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { addToCartAction } from "@/lib/actions/cart";

type Props = { href: string; variantId: string; single: boolean; disabled?: boolean; labels: { addToCart: string; packing: string; added: string; outOfStock: string } };

const base = "mt-3 flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-semibold transition";

export function CardActions({ href, variantId, single, disabled, labels }: Props) {
  const [pending, start] = useTransition();
  const [added, setAdded] = useState(false);

  if (disabled) return <span className={`${base} border-line text-muted`}>{labels.outOfStock}</span>;

  if (!single) {
    return (
      <Link href={href} className={`${base} border-ink hover:bg-ink hover:text-white`}>
        <ShoppingBag size={16} /> {labels.packing}
      </Link>
    );
  }

  const add = () =>
    start(async () => {
      const res = await addToCartAction(variantId, 1);
      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }
    });

  return (
    <button type="button" onClick={add} disabled={pending} className={`${base} ${added ? "border-olive bg-olive text-white" : "border-ink hover:bg-ink hover:text-white"} disabled:opacity-60`}>
      {added ? <><Check size={16} /> {labels.added}</> : <><ShoppingBag size={16} /> {labels.addToCart}</>}
    </button>
  );
}
