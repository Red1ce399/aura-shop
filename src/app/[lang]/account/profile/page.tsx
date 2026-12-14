// Профиль: имя и e-mail, смена пароля, удаление аккаунта
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formErrors, getDictionary } from "@/i18n";
import { requireUser } from "@/lib/session";
import { formatPhone } from "@/lib/validation";
import { changePasswordAction, deleteAccountAction, updateProfileAction } from "@/lib/actions/account";
import { ActionForm } from "@/components/forms/ActionForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/profile">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.profile, robots: { index: false } };
}

export default async function ProfilePage({ params }: PageProps<"/[lang]/account/profile">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account/profile`);
  const dict = await getDictionary(lang);
  const a = dict.account;
  const errors = formErrors(dict);
  const card = "rounded-studio border border-line bg-paper p-6";

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-4xl">{a.profile}</h1>

      <div className={card}>
        <ActionForm action={updateProfileAction} errors={errors} submit={dict.common.save} success={a.saved} buttonClassName="btn-primary">
          <label className="block text-sm"><span className="mb-1 block text-muted">{dict.auth.phone}</span>
            <input value={formatPhone(user.phone)} disabled className="field opacity-70" />
          </label>
          <label className="block text-sm"><span className="mb-1 block text-muted">{dict.auth.name}</span>
            <input name="name" required minLength={2} defaultValue={user.name} autoComplete="name" className="field" />
          </label>
          <label className="block text-sm"><span className="mb-1 block text-muted">{a.email}</span>
            <input name="email" type="email" defaultValue={user.email ?? ""} autoComplete="email" className="field" />
          </label>
        </ActionForm>
      </div>

      <div className={card}>
        <h2 className="mb-4 font-display text-2xl">{a.changePassword}</h2>
        <ActionForm action={changePasswordAction} errors={errors} submit={a.changePassword} success={a.passwordChanged} resetOnSuccess buttonClassName="btn-primary">
          <input name="current" type="password" required autoComplete="current-password" placeholder={a.currentPassword} className="field" />
          <input name="password" type="password" required minLength={6} autoComplete="new-password" placeholder={a.newPassword} className="field" />
          <input name="password2" type="password" required minLength={6} autoComplete="new-password" placeholder={dict.auth.password2} className="field" />
        </ActionForm>
      </div>

      {user.role === "CUSTOMER" && (
        <details className="rounded-studio border border-clay/30 bg-paper p-6">
          <summary className="cursor-pointer font-semibold text-clay-dark">{a.deleteAccount}</summary>
          <p className="mt-3 text-sm text-muted">{a.deleteConfirm}</p>
          <p className="mt-2 text-sm text-muted">{a.deleteText}</p>
          <div className="mt-4">
            <ActionForm action={deleteAccountAction} errors={errors} submit={a.deleteAccount} buttonClassName="rounded-full bg-clay-dark px-6 py-3 text-sm font-semibold text-white transition hover:bg-clay">
              <input type="hidden" name="lang" value={lang} />
              <input name="password" type="password" required autoComplete="current-password" placeholder={a.deletePassword} className="field" />
            </ActionForm>
          </div>
        </details>
      )}
    </div>
  );
}
