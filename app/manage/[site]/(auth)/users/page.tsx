import { notFound } from "next/navigation";
import { setUserActiveAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CreateUserForm, EditUserForm, ResetPasswordForm } from "@/components/admin/UserForms";
import { adminApi } from "@/lib/admin/api";
import { requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";
import { ROLE_LABEL } from "@/types/admin.types";

export const metadata = { title: "Pengguna" };

const NOTICES: Record<string, string> = {
  created: "Pengguna ditambahkan.",
  updated: "Perubahan disimpan.",
  password: "Kata sandi diatur ulang. Sesi pengguna itu telah keluar.",
  "last-admin": "Tidak bisa: brand harus punya sedikitnya satu admin aktif.",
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
      <h1 className="text-2xl font-semibold">Pengguna</h1>
      <p className="mt-1 text-sm text-slate-600">Orang yang bisa masuk ke admin brand ini.</p>

      {sp.notice && NOTICES[sp.notice] && (
        <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{NOTICES[sp.notice]}</p>
      )}

      <ul className="mt-5 space-y-3">
        {items.map((m) => {
          const self = m.id === user.id;
          return (
            <li key={m.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{m.email} {self && <span className="text-xs font-normal text-slate-500">(Anda)</span>}</p>
                  <p className="text-xs text-slate-500">{ROLE_LABEL[m.role]} · bergabung {formatDateTime(m.createdAt)}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.active ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"}`}>
                  {m.active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-blue-700 hover:underline">Ubah</summary>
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
                          className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100"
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

      <h2 className="mt-10 text-lg font-semibold">Tambah pengguna</h2>
      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
        <CreateUserForm />
      </div>
    </main>
  );
}
