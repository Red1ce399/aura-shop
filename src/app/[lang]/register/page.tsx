// Регистрация: имя, телефон, пароль, согласие на обработку ПДн. Приветственные баллы — из настроек.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Gift } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formErrors, getDictionary } from "@/i18n";
import { getCurrentUser } from "@/lib/session";
import { getNumberSetting } from "@/lib/settings";
import { registerAction } from "@/lib/actions/auth";
import { ActionForm } from "@/components/forms/ActionForm";
import { LegalConsent } from "@/components/forms/LegalConsent";

export async function generateMetadata({ params }: PageProps<"/[lang]/register">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).auth.registerTitle, robots: { index: false } };
}

export default async function RegisterPage({ params, searchParams }: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(`/${lang}/account`);
  const [dict, welcome] = await Promise.all([getDictionary(lang), getNumberSetting("loyalty.welcomeBonus")]);
  const a = dict.auth;
  const nextStr = typeof next === "string" ? next : "";

  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-12">
      <div className="w-full max-w-md rounded-studio border border-line bg-paper p-8 shadow-card">
        <h1 className="font-display text-4xl">{a.registerTitle}</h1>
        <p className="mt-2 text-sm text-muted">{a.registerText}</p>
        {/* Блок скрывается, если приветственный бонус выключен в настройках */}
        {welcome > 0 && <p className="mt-4 flex items-center gap-2 rounded-xl bg-gold/10 p-3 text-sm"><Gift size={16} className="text-gold" /> {a.welcomeBonus}</p>}
        <div className="mt-6">
          <ActionForm action={registerAction} errors={formErrors(dict)} submit={a.register}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="next" value={nextStr} />
            <input name="name" required minLength={2} autoComplete="name" placeholder={a.name} className="field" />
            <input name="phone" type="tel" required autoComplete="tel" placeholder={`${a.phone}: +998 __ ___ __ __`} className="field" />
            <input name="password" type="password" required minLength={6} autoComplete="new-password" placeholder={a.password} className="field" />
            <input name="password2" type="password" required minLength={6} autoComplete="new-password" placeholder={a.password2} className="field" />
            <LegalConsent lang={lang} text={a.consent} />
          </ActionForm>
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          {a.haveAccount} <Link href={`/${lang}/login${nextStr ? `?next=${encodeURIComponent(nextStr)}` : ""}`} className="font-semibold text-ink hover:text-clay">{a.toLogin}</Link>
        </p>
      </div>
    </section>
  );
}
