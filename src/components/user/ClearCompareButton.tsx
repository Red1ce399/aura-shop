"use client";
// Очистить список сравнения
import { useTransition } from "react";
import { clearCompareAction } from "@/lib/actions/account";

export function ClearCompareButton({ label }: { label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => clearCompareAction())} className="text-sm text-muted underline-offset-4 hover:text-clay-dark hover:underline disabled:opacity-50">
      {label}
    </button>
  );
}
