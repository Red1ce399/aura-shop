// Вход по телефону и паролю
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formErrors, getDictionary } from "@/i18n";
import { getCurrentUser } from "@/lib/session";
import { loginAction } from "@/lib/actions/auth";
import { ActionForm } from "@/components/forms/ActionForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).auth.loginTitle, robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(`/${lang}/account`);
  const dict = await getDictionary(lang);
  const a = dict.auth;
  const nextStr = typeof next === "string" ? next : "";

  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-12">
      <div className="w-full max-w-md rounded-studio border border-line bg-paper p-8 shadow-card">
        <h1 className="font-display text-4xl">{a.loginTitle}</h1>
        <p className="mt-2 text-sm text-muted">{a.loginText}</p>
        <div className="mt-6">
          <ActionForm action={loginAction} errors={formErrors(dict)} submit={a.login}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="next" value={nextStr} />
            <input name="phone" type="tel" required autoComplete="tel" placeholder={`${a.phone}: +998 __ ___ __ __`} className="field" />
            <input name="password" type="password" required autoComplete="current-password" placeholder={a.password} className="field" />
          </ActionForm>
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          {a.noAccount} <Link href={`/${lang}/register${nextStr ? `?next=${encodeURIComponent(nextStr)}` : ""}`} className="font-semibold text-ink hover:text-clay">{a.toRegister}</Link>
        </p>
        <p className="mt-4 rounded-xl bg-pearl p-3 text-center text-xs text-muted">{a.demoHint}</p>
      </div>
    </section>
  );
}
