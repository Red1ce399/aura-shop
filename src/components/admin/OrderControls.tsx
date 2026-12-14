"use client";
// Формы на карточке заказа: смена статуса, статус оплаты, заметка менеджера
import { useActionState } from "react";
import { saveManagerNoteAction, setOrderStatusAction, setPaymentStatusAction } from "@/lib/actions/admin/orders";

type Opt = { value: string; label: string };

function Result({ state }: { state: { ok?: boolean; error?: string } | null }) {
  if (state?.error) return <p className="text-sm text-clay-dark" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-olive-dark" role="status">Сохранено</p>;
  return null;
}

export function StatusForm({ id, current, options, locked }: { id: string; current: string; options: Opt[]; locked: boolean }) {
  const [state, action, pending] = useActionState(setOrderStatusAction, null);
  if (locked) return <p className="text-sm text-muted">Отменённый заказ нельзя вернуть в работу.</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={current} className="field" aria-label="Новый статус">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <input name="comment" placeholder="Комментарий (необязательно)" className="field" maxLength={500} />
      <p className="text-xs text-muted">«Отменён» возвращает товар на склад и баллы клиенту. «Выполнен» начисляет кешбэк.</p>
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Сохраняю…" : "Изменить статус"}</button>
      <Result state={state} />
    </form>
  );
}

export function PaymentForm({ id, current, options }: { id: string; current: string; options: Opt[] }) {
  const [state, action, pending] = useActionState(setPaymentStatusAction, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="paymentStatus" defaultValue={current} className="field flex-1" aria-label="Статус оплаты">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <button className="btn-secondary px-4 py-2.5 text-sm" disabled={pending}>OK</button>
      <div className="w-full"><Result state={state} /></div>
    </form>
  );
}

export function NoteForm({ id, note }: { id: string; note: string }) {
  const [state, action, pending] = useActionState(saveManagerNoteAction, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <textarea name="managerNote" defaultValue={note} rows={4} maxLength={2000} className="field" placeholder="Видна только сотрудникам" />
      <button className="btn-secondary px-4 py-2 text-sm" disabled={pending}>Сохранить заметку</button>
      <Result state={state} />
    </form>
  );
}
