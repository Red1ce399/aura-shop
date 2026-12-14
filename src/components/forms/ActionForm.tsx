"use client";
// Форма с серверным действием: показывает ошибку (по ключу словаря) или сообщение об успехе.
// Отправка через onSubmit — React не очищает поля, если сервер вернул ошибку.
import { startTransition, useActionState, useRef } from "react";

type State = { ok?: boolean; error?: string; field?: string } | null;

type Props = {
  action: (prev: State, fd: FormData) => Promise<State>;
  errors: Record<string, string>;
  submit: string;
  success?: string;
  resetOnSuccess?: boolean;
  className?: string;
  buttonClassName?: string;
  children: React.ReactNode;
};

export function ActionForm({ action, errors, submit, success, resetOnSuccess, className, buttonClassName, children }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, dispatch, pending] = useActionState(async (prev: State, fd: FormData) => {
    const res = await action(prev, fd);
    if (res?.ok && resetOnSuccess) ref.current?.reset();
    return res;
  }, null);

  return (
    <form ref={ref} onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => dispatch(fd)); }} className={className ?? "space-y-3"}>
      {children}
      {state?.error && <p role="alert" className="rounded-xl bg-clay/10 p-3 text-sm text-clay-dark">{errors[state.error] ?? state.error}</p>}
      {state?.ok && success && <p role="status" className="rounded-xl bg-olive-pale p-3 text-sm text-olive-dark">{success}</p>}
      <button disabled={pending} className={buttonClassName ?? "btn-primary w-full"}>{submit}</button>
    </form>
  );
}
