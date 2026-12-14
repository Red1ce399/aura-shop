// Вход в админ-панель
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { adminLoginAction } from "@/lib/actions/admin/auth";
import { ActionForm } from "@/components/forms/ActionForm";

export const metadata = { title: "Вход в админ-панель" };

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user && user.role !== "CUSTOMER") redirect("/admin");

  return (
    <main className="grid min-h-screen place-items-center bg-pearl p-4">
      <div className="w-full max-w-sm rounded-studio border border-line bg-paper p-8 shadow-card">
        <p className="font-display text-4xl">AURA<span className="text-clay">.</span></p>
        <p className="mt-1 text-xs uppercase tracking-[.2em] text-muted">Админ-панель</p>
        <div className="mt-8">
          <ActionForm action={adminLoginAction} errors={{}} submit="Войти">
            <input name="phone" type="tel" required autoComplete="tel" placeholder="Телефон" className="field" />
            <input name="password" type="password" required autoComplete="current-password" placeholder="Пароль" className="field" />
          </ActionForm>
        </div>
        <div className="mt-6 space-y-1 rounded-xl bg-pearl p-3 text-xs text-muted">
          <p>Демо-доступ администратора: +998 90 000 00 01 / admin123</p>
          <p>Менеджер: +998 90 000 00 02 / manager123</p>
        </div>
      </div>
    </main>
  );
}
