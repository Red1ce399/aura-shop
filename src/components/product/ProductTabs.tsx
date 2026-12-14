"use client";
// Вкладки карточки товара: содержимое приходит с сервера готовыми блоками
import { useState } from "react";

export function ProductTabs({ tabs }: { tabs: { id: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div>
      <div role="tablist" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none] border-line">
        {tabs.map((t) => (
          <button
            key={t.id} role="tab" aria-selected={active === t.id} onClick={() => setActive(t.id)}
            className={`-mb-px whitespace-nowrap border-b-2 px-5 py-3.5 text-sm font-semibold transition ${active === t.id ? "border-clay text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" hidden={active !== t.id} className="py-8">{t.content}</div>
      ))}
    </div>
  );
}
