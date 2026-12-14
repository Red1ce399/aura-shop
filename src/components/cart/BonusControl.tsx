"use client";
// Списание баллов в корзине: переключатель «списать максимум» (сервер сам ограничит лимитом)
import { useTransition } from "react";
import { Coins } from "lucide-react";
import { setBonusAction } from "@/lib/actions/cart";

type Props = { spend: number; max: number; labels: { useBonus: string; available: string; spendText: string } };

export function BonusControl({ spend, max, labels }: Props) {
  const [pending, start] = useTransition();
  const on = spend > 0;
  const toggle = () => start(async () => { await setBonusAction(on ? 0 : max); });

  return (
    <div className={`rounded-xl border border-line p-3 text-sm ${pending ? "opacity-60" : ""}`}>
      <label className={`flex items-center justify-between gap-3 ${max > 0 ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}>
        <span className="flex items-center gap-2 font-semibold"><Coins size={16} className="text-gold" /> {labels.useBonus}</span>
        <input type="checkbox" checked={on} disabled={max === 0 || pending} onChange={toggle} className="peer sr-only" />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-line transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-olive peer-checked:after:translate-x-5" />
      </label>
      <p className="mt-1.5 text-xs text-muted">{on ? labels.spendText : labels.available}</p>
    </div>
  );
}
