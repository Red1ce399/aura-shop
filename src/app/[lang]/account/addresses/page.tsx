// Адреса доставки: список и добавление. Основной адрес подставляется при оформлении заказа.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formErrors, getDictionary } from "@/i18n";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { addAddressAction } from "@/lib/actions/account";
import { ActionForm } from "@/components/forms/ActionForm";
import { AddressActions } from "@/components/account/AddressActions";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/addresses">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.addresses, robots: { index: false } };
}

export default async function AddressesPage({ params }: PageProps<"/[lang]/account/addresses">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account/addresses`);
  const [dict, addresses] = await Promise.all([
    getDictionary(lang),
    prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
  ]);
  const a = dict.account;

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
      <div>
        <h1 className="mb-6 font-display text-4xl">{a.addresses}</h1>
        {addresses.length === 0 ? (
          <p className="rounded-studio border border-dashed border-line p-8 text-center text-muted">{a.noAddresses}</p>
        ) : (
          <ul className="space-y-3">
            {addresses.map((ad) => (
              <li key={ad.id} className={`rounded-studio border bg-paper p-5 ${ad.isDefault ? "border-ink" : "border-line"}`}>
                <div className="flex items-start justify-between gap-4">
                  <p className="flex items-center gap-2 font-semibold"><MapPin size={16} className="text-clay" /> {ad.title}</p>
                  {ad.isDefault && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs text-white">{a.default}</span>}
                </div>
                <p className="mt-2 text-sm">{[ad.city, ad.street, ad.apartment].filter(Boolean).join(", ")}</p>
                {ad.comment && <p className="mt-1 text-sm text-muted">{ad.comment}</p>}
                <div className="mt-3"><AddressActions id={ad.id} isDefault={ad.isDefault} labels={{ makeDefault: a.makeDefault, delete: dict.common.delete }} /></div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="h-fit rounded-studio border border-line bg-paper p-6">
        <h2 className="mb-4 font-display text-2xl">{a.addAddress}</h2>
        <ActionForm action={addAddressAction} errors={formErrors(dict)} submit={dict.common.save} success={a.saved} resetOnSuccess>
          <input name="title" required maxLength={60} placeholder={a.addressTitle} className="field" />
          <input name="city" required defaultValue={lang === "ru" ? "Ташкент" : "Tashkent"} placeholder={a.city} className="field" />
          <input name="street" required minLength={3} placeholder={a.street} autoComplete="street-address" className="field" />
          <input name="apartment" maxLength={40} placeholder={a.apartment} className="field" />
          <input name="comment" maxLength={300} placeholder={a.addressComment} className="field" />
        </ActionForm>
      </div>
    </div>
  );
}
