import { ChangePasswordForm } from "@/components/admin/UserForms";
import { requireSession } from "@/lib/admin/session";
import { ROLE_LABEL } from "@/types/admin.types";

export const metadata = { title: "Akun" };

export default async function AccountPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const { user } = await requireSession(site);
  return (
    <main>
      <h1 className="text-2xl font-semibold">Akun</h1>
      <dl className="mt-4 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        <dt className="text-slate-500">Nama</dt><dd>{user.name || "—"}</dd>
        <dt className="text-slate-500">E-mail</dt><dd className="break-all">{user.email}</dd>
        <dt className="text-slate-500">Peran</dt><dd>{ROLE_LABEL[user.role]}</dd>
      </dl>
      <h2 className="mt-8 text-lg font-semibold">Ganti kata sandi</h2>
      <p className="mb-4 mt-1 text-sm text-slate-600">Setelah diganti, perangkat lain yang sedang masuk akan keluar otomatis.</p>
      <ChangePasswordForm />
    </main>
  );
}
