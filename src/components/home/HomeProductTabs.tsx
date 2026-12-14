"use client";
// Переключатель подборок на главной («Хиты / Новинки / Скидки»). Сетки рендерятся на сервере.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function HomeProductTabs({ kicker, title, tabs }: { kicker: string; title: string; tabs: { id: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="kicker text-olive">{kicker}</p>
          <h2 className="font-display text-4xl sm:text-5xl">{title}</h2>
        </div>
        <div className="flex gap-2" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => setActive(t.id)} className={`rounded-full px-4 py-2 text-sm transition ${active === t.id ? "bg-ink text-white" : "border border-line hover:border-ink"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          {tabs.find((t) => t.id === active)?.content}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
