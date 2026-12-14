"use client";
// Меню каталога: на компьютере — выпадающая мега-панель, на телефоне — выезжающая шторка с вложенными уровнями.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronRight, LayoutGrid, X } from "lucide-react";
import type { CategoryNode } from "@/lib/catalog";
import { CategoryIcon } from "./CategoryIcon";

type Labels = { catalog: string; allCategories: string; close: string; sale: string; novelties: string; brands: string };

export function CatalogMenu({ tree, lang, labels }: { tree: CategoryNode[]; lang: string; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(tree[0]?.id);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();

  // Закрываем меню при переходе на другую страницу и по Escape
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Блокируем прокрутку страницы под открытым меню
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const current = tree.find((c) => c.id === active);
  const href = (slug: string) => `/${lang}/catalog/${slug}`;

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${open ? "bg-clay text-white" : "bg-ink text-white hover:bg-clay"}`}
      >
        {open ? <X size={17} /> : <LayoutGrid size={17} />}
        <span className="hidden sm:inline">{labels.catalog}</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Затемнение страницы: -z-10 внутри шапки — под её содержимым, но над страницей */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 -z-10 bg-ink/30 backdrop-blur-[2px]" />

            {/* Компьютер: мега-панель прямо под шапкой */}
            <motion.div
              initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full z-40 hidden border-b border-line bg-paper shadow-floating lg:block"
            >
              <div className="mx-auto grid max-h-[calc(100vh-8rem)] max-w-[1440px] grid-cols-[320px_1fr] px-8">
                <nav className="overflow-y-auto border-r border-line py-5 pr-3">
                  {tree.map((c) => (
                    <Link
                      key={c.id} href={href(c.slug)} onMouseEnter={() => setActive(c.id)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition ${active === c.id ? "bg-pearl font-semibold text-clay" : "hover:bg-pearl"}`}
                    >
                      <CategoryIcon name={c.icon} size={18} strokeWidth={1.6} className="shrink-0" />
                      <span className="flex-1">{c.name}</span>
                      <ChevronRight size={15} className="opacity-40" />
                    </Link>
                  ))}
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line px-3 pt-4 text-sm">
                    <Link href={`/${lang}/sale`} className="rounded-full bg-clay-pale px-3 py-1.5 font-medium text-clay-dark">{labels.sale}</Link>
                    <Link href={`/${lang}/new`} className="rounded-full bg-olive-pale px-3 py-1.5 font-medium text-olive-dark">{labels.novelties}</Link>
                    <Link href={`/${lang}/brands`} className="rounded-full bg-pearl px-3 py-1.5 font-medium">{labels.brands}</Link>
                  </div>
                </nav>
                {current && (
                  <div className="overflow-y-auto py-6 pl-10">
                    <Link href={href(current.slug)} className="font-display text-3xl hover:text-clay">{current.name}</Link>
                    <div className="mt-6 grid grid-cols-3 gap-x-10 gap-y-7">
                      {current.children.map((sub) => (
                        <div key={sub.id}>
                          <Link href={href(sub.slug)} className="font-semibold hover:text-clay">{sub.name}</Link>
                          {sub.children.length > 0 && (
                            <ul className="mt-2 space-y-1.5">
                              {sub.children.map((leaf) => (
                                <li key={leaf.id}><Link href={href(leaf.slug)} className="text-sm text-muted transition hover:text-ink">{leaf.name}</Link></li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Телефон: шторка */}
            <motion.aside
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.28 }}
              className="fixed inset-y-0 left-0 z-50 w-[88vw] max-w-sm overflow-y-auto bg-paper shadow-floating lg:hidden"
            >
              <div className="sticky top-0 flex items-center justify-between border-b border-line bg-paper px-5 py-4">
                <span className="font-display text-2xl">{labels.catalog}</span>
                <button onClick={() => setOpen(false)} aria-label={labels.close}><X size={22} /></button>
              </div>
              <ul className="p-3">
                {tree.map((c) => (
                  <li key={c.id} className="border-b border-line/60 last:border-0">
                    <div className="flex items-center">
                      <Link href={href(c.slug)} className="flex flex-1 items-center gap-3 px-2 py-3.5 font-medium">
                        <CategoryIcon name={c.icon} size={18} strokeWidth={1.6} />{c.name}
                      </Link>
                      {c.children.length > 0 && (
                        <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="p-3" aria-label={c.name}>
                          <ChevronDown size={18} className={`transition ${expanded === c.id ? "rotate-180" : ""}`} />
                        </button>
                      )}
                    </div>
                    {expanded === c.id && (
                      <ul className="mb-3 ml-9 space-y-2 text-sm">
                        {c.children.map((sub) => (
                          <li key={sub.id}><Link href={href(sub.slug)} className="block py-1 text-muted">{sub.name}</Link></li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
