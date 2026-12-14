"use client";
// Кнопки управления адресом: сделать основным, удалить
import { useTransition } from "react";
import { deleteAddressAction, setDefaultAddressAction } from "@/lib/actions/account";

export function AddressActions({ id, isDefault, labels }: { id: string; isDefault: boolean; labels: { makeDefault: string; delete: string } }) {
  const [pending, start] = useTransition();
  return (
    <div className={`flex gap-4 text-sm ${pending ? "opacity-50" : ""}`}>
      {!isDefault && <button type="button" disabled={pending} onClick={() => start(() => setDefaultAddressAction(id))} className="hover:text-clay">{labels.makeDefault}</button>}
      <button type="button" disabled={pending} onClick={() => start(() => deleteAddressAction(id))} className="text-muted hover:text-clay-dark">{labels.delete}</button>
    </div>
  );
}
