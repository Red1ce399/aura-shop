"use client";
// Выбор области действия скидки: показывает только поле цели для выбранной области
import { useState } from "react";

type Scope = "PRODUCT" | "CATEGORY" | "BRAND" | "ORDER";
const LABELS: Record<Scope, string> = { ORDER: "Весь заказ (только промокод)", PRODUCT: "Один товар", CATEGORY: "Категория с подкатегориями", BRAND: "Бренд" };

export function ScopeSwitch({ initial, targets }: { initial: Scope; targets: Partial<Record<Scope, React.ReactNode>> }) {
  const [scope, setScope] = useState<Scope>(initial);
  return (
    <>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Область действия</span>
        <select name="scope" value={scope} onChange={(e) => setScope(e.target.value as Scope)} className="field">
          {(Object.keys(LABELS) as Scope[]).map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
        </select>
      </label>
      {/* Неактивные блоки не рендерим, чтобы их поля не уходили на сервер */}
      <div>{targets[scope] ?? <p className="pt-7 text-sm text-muted">Скидка считается от суммы заказа после акций.</p>}</div>
    </>
  );
}
