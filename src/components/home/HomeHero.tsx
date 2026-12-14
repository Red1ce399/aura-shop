"use client";
// Первый экран главной с анимацией появления
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/i18n";

const ease = [0.22, 1, 0.36, 1] as const;

export function HomeHero({ lang, t }: { lang: string; t: Dictionary["home"] }) {
  return (
    // overflow-x: clip — карточки въезжают сбоку, без этого на телефоне на миг появляется горизонтальная прокрутка
    <section className="container-page grid gap-4 pb-16 pt-8 [overflow-x:clip] lg:grid-cols-[1.25fr_.75fr] lg:pt-10">
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease }} className="relative min-h-[520px] overflow-hidden rounded-studio bg-ink p-7 text-white sm:p-12">
        <div className="aura-drift absolute -right-20 -top-20 h-[480px] w-[480px] rounded-full border-[80px] border-clay/40 blur-sm" />
        <div className="relative z-10 flex h-full flex-col justify-between gap-10">
          <div>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-8 text-xs uppercase tracking-[.24em] text-white/60">{t.heroKicker}</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.7 }} className="max-w-[680px] font-display text-5xl leading-[1.02] tracking-tight sm:text-7xl">
              {t.heroTitle1}<br /><i className="text-clay">{t.heroTitle2}</i>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 max-w-md text-base leading-7 text-white/65">{t.heroText}</motion.p>
          </div>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="flex flex-wrap gap-3">
            <Link href={`/${lang}/catalog`} className="rounded-full bg-clay px-6 py-3.5 text-sm font-semibold transition hover:scale-[1.03] hover:bg-clay-dark">
              {t.heroCta} <ArrowUpRight className="ml-1 inline" size={17} />
            </Link>
            <Link href={`/${lang}/catalog/tints`} className="rounded-full border border-white/25 px-6 py-3.5 text-sm transition hover:bg-white/10">{t.heroCta2}</Link>
          </motion.div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.1, ease }} className="texture grain relative min-h-[520px] overflow-hidden rounded-studio p-7 sm:p-10">
        <div className="breathe absolute -right-12 top-16 h-64 w-64 rounded-full bg-clay/20 blur-3xl" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <p className="text-xs uppercase tracking-[.2em] text-ink/60">{t.textureKicker}</p>
          <div>
            <p className="font-display text-5xl leading-none sm:text-6xl">{t.textureTitle1}<br /><i>{t.textureTitle2}</i></p>
            <p className="mt-5 max-w-xs text-sm leading-6 text-ink/65">{t.textureText}</p>
            <Link href={`/${lang}/catalog/decorative-plaster`} className="mt-8 flex items-center gap-2 text-sm font-semibold transition hover:gap-4">
              {t.textureCta} <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
