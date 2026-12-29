import { requireAdmin } from "@/lib/auth/session";
import { getBusinessSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getBusinessSettings();
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Settings</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
