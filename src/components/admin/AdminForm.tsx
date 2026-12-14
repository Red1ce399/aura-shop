"use client";
// Универсальная форма админки: серверное действие + сообщение об ошибке/успехе.
// Поля приходят из серверного компонента через children.
import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/admin/form";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit?: string;
  className?: string;
  buttonClassName?: string;
  confirm?: string; // текст подтверждения (для удаления)
  resetOnSuccess?: boolean;
  inline?: boolean; // кнопка и сообщение в одну строку с полями
};

export function AdminForm({ action, children, submit = "Сохранить", className = "", buttonClassName = "btn-primary", confirm, resetOnSuccess, inline }: Props) {
  const [state, dispatch, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      onSubmit={(e) => {
        // Отправляем вручную, чтобы React не сбрасывал поля при ошибке
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => dispatch(fd));
      }}
      className={className}
    >
      {children}
      <div className={inline ? "contents" : "mt-4 flex flex-wrap items-center gap-3"}>
        <button className={buttonClassName} disabled={pending}>{pending ? "…" : submit}</button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state?.error) return <p className="text-sm text-clay-dark" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-olive-dark" role="status">{state.message ?? "Сохранено"}</p>;
  return null;
}
