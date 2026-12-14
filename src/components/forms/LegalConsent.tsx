// Обязательная галочка согласия на обработку персональных данных; текст согласия — ссылка на документ
export function LegalConsent({ lang, text, name = "consent" }: { lang: string; text: string; name?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-xs leading-5 text-muted">
      <input type="checkbox" name={name} required className="mt-0.5 h-4 w-4 shrink-0 accent-clay" />
      <a href={`/${lang}/page/personal-data-consent`} target="_blank" className="underline decoration-line underline-offset-2 hover:text-ink">
        {text}
      </a>
    </label>
  );
}
