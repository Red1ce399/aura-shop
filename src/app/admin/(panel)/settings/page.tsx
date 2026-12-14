// Настройки магазина: контакты, стоимость доставки, правила баллов и опта
import { requireStaff } from "@/lib/admin/auth";
import { getSettings } from "@/lib/settings";
import { SETTINGS_META } from "@/lib/admin/settingsMeta";
import { saveSettingsAction } from "@/lib/actions/admin/system";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, Field, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Настройки — админ-панель" };

export default async function SettingsPage() {
  await requireStaff(["ADMIN"]);
  const s = await getSettings();
  const groups = [...new Set(SETTINGS_META.map((m) => m.group))];

  return (
    <div>
      <PageHeader title="Настройки" subtitle="Изменения сразу действуют на сайте: в шапке, подвале, корзине и оформлении заказа" />
      <AdminForm action={saveSettingsAction} submit="Сохранить настройки">
        <div className="grid gap-5 xl:grid-cols-3">
          {groups.map((g) => (
            <Card key={g} title={g}>
              <div className="space-y-3">
                {SETTINGS_META.filter((m) => m.group === g).map((m) => (
                  <Field key={m.key} label={m.label} hint={m.hint}>
                    <input name={m.key} defaultValue={s[m.key]} type={m.number ? "number" : "text"} min={m.number?.min} max={m.number?.max} required className="field py-2" />
                  </Field>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </AdminForm>
    </div>
  );
}
