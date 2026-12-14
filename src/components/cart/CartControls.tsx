"use client";
// Управление позициями корзины: количество, удаление, очистка
import { useTransition } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { clearCartAction, removeCartItemAction, updateCartItemAction } from "@/lib/actions/cart";

export function QuantityControl({ itemId, quantity, max, label }: { itemId: string; quantity: number; max: number; label: string }) {
  const [pending, start] = useTransition();
  const set = (q: number) => start(async () => { await updateCartItemAction(itemId, q); });

  return (
    <div className={`flex items-center rounded-full border border-line bg-paper ${pending ? "opacity-60" : ""}`} aria-label={label}>
      <button type="button" disabled={pending || quantity <= 1} onClick={() => set(quantity - 1)} className="grid h-9 w-9 place-items-center disabled:opacity-40" aria-label="−"><Minus size={14} /></button>
      <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
      <button type="button" disabled={pending || quantity >= max} onClick={() => set(quantity + 1)} className="grid h-9 w-9 place-items-center disabled:opacity-40" aria-label="+"><Plus size={14} /></button>
    </div>
  );
}

export function RemoveButton({ itemId, label }: { itemId: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => { await removeCartItemAction(itemId); })} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-clay-dark disabled:opacity-50">
      <Trash2 size={14} /> {label}
    </button>
  );
}

export function ClearCartButton({ label, confirmText }: { label: string; confirmText: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => { if (confirm(confirmText)) start(async () => { await clearCartAction(); }); }} className="text-sm text-muted underline-offset-4 hover:text-clay-dark hover:underline disabled:opacity-50">
      {label}
    </button>
  );
}
