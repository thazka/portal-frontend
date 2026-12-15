import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/admin/UserForms";
import { Avatar, Card, PageHeader, Panel } from "@/components/ui/ui";
import { requireSession } from "@/lib/admin/session";
import { ROLE_LABEL } from "@/types/admin.types";

export const metadata: Metadata = { title: "Akun" };

export default async function AccountPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const { user } = await requireSession(site);
  return (
    <main className="max-w-2xl">
      <PageHeader title="Akun" />
      <Card className="mb-6 flex items-center gap-4 p-5">
        <Avatar name={user.name || user.email} className="size-14 text-lg" />
        <dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
          <dt className="text-slate-500">Nama</dt><dd className="truncate">{user.name || "—"}</dd>
          <dt className="text-slate-500">E-mail</dt><dd className="break-all">{user.email}</dd>
          <dt className="text-slate-500">Peran</dt><dd>{ROLE_LABEL[user.role]}</dd>
        </dl>
      </Card>
      <Panel title="Ganti kata sandi" description="Setelah diganti, perangkat lain yang sedang masuk akan keluar otomatis.">
        <ChangePasswordForm />
      </Panel>
    </main>
  );
}
