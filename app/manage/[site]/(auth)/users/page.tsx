import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setUserActiveAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CreateUserForm, EditUserForm, ResetPasswordForm } from "@/components/admin/UserForms";
import { buttonClass } from "@/components/ui/styles";
import { Badge, Notice, PageHeader, Panel } from "@/components/ui/ui";
import { adminApi } from "@/lib/admin/api";
import { requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";
import { ROLE_LABEL } from "@/types/admin.types";

export const metadata: Metadata = { title: "Pengguna" };

const NOTICES: Record<string, string> = {
  created: "Pengguna ditambahkan.",
  updated: "Perubahan disimpan.",
  password: "Kata sandi diatur ulang. Sesi pengguna itu telah keluar.",
  "last-admin": "Tidak bisa: portal harus punya sedikitnya satu admin aktif.",
  denied: "Pengguna tidak ditemukan atau Anda tidak berhak mengubahnya.",
};

export default async function UsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { site } = await params;
  const sp = await searchParams;
  const { user, token } = await requireSession(site);
  if (user.role !== "BRAND_ADMIN") notFound(); // the API enforces this too; the page just does not exist for others

  const { items } = await adminApi.listUsers(site, token);

  return (
    <main>
      <PageHeader title="Pengguna" description="Orang yang bisa masuk ke admin portal ini." />

      {sp.notice && NOTICES[sp.notice] && (
        <Notice tone={sp.notice === "last-admin" || sp.notice === "denied" ? "danger" : "success"} className="mb-4">{NOTICES[sp.notice]}</Notice>
      )}

      <ul className="space-y-3">
        {items.map((m) => {
          const self = m.id === user.id;
          return (
            <li key={m.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{m.email} {self && <span className="text-xs font-normal text-slate-500">(Anda)</span>}</p>
                  <p className="text-xs text-slate-500">{ROLE_LABEL[m.role]} · bergabung {formatDateTime(m.createdAt)}</p>
                </div>
                <Badge tone={m.active ? "success" : "neutral"}>{m.active ? "Aktif" : "Nonaktif"}</Badge>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium text-indigo-700 hover:underline">Ubah</summary>
                <div className="mt-3 space-y-4 border-t border-slate-100 pt-3">
                  <EditUserForm user={m} self={self} />
                  {!self && (
                    <>
                      <ResetPasswordForm user={m} />
                      <form action={setUserActiveAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="active" value={m.active ? "false" : "true"} />
                        <ConfirmButton
                          message={m.active ? `Nonaktifkan ${m.email}? Ia langsung keluar dan tidak bisa masuk lagi.` : `Aktifkan kembali ${m.email}?`}
                          className={buttonClass(m.active ? "danger" : "secondary")}
                        >
                          {m.active ? "Nonaktifkan" : "Aktifkan"}
                        </ConfirmButton>
                      </form>
                    </>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>

      <Panel title="Tambah pengguna" className="mt-8">
        <CreateUserForm />
      </Panel>
    </main>
  );
}
