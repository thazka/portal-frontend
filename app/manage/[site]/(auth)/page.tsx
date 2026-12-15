import Link from "next/link";
import { deleteArticleAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { adminApi } from "@/lib/admin/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";
import { STATUS_LABEL, type ArticleStatus, type StatusFilter } from "@/types/admin.types";

export const metadata = { title: "Artikel" };

const NOTICES: Record<string, string> = {
  saved: "Artikel disimpan.",
  deleted: "Artikel dihapus.",
  denied: "Artikel tidak ditemukan atau Anda tidak berhak mengubahnya.",
};

const STATUS_STYLE: Record<ArticleStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  REVIEW: "bg-amber-100 text-amber-900",
  PUBLISHED: "bg-emerald-100 text-emerald-900",
};

const LIMIT = 20;
const FILTERS: StatusFilter[] = ["DRAFT", "REVIEW", "PUBLISHED", "SCHEDULED"];
const FILTER_LABEL: Record<StatusFilter, string> = { ...STATUS_LABEL, SCHEDULED: "Terjadwal" };

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string }>;
  searchParams: Promise<{ status?: string; q?: string; page?: string; notice?: string }>;
}) {
  const { site } = await params;
  const sp = await searchParams;
  const { token } = await requireSession(site);

  const status = FILTERS.find((s) => s === sp.status);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const q = (sp.q ?? "").slice(0, 100);

  const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (status) query.set("status", status);
  if (q) query.set("q", q);
  const result = await adminApi.list(site, token, query);
  const pages = Math.max(1, Math.ceil(result.total / LIMIT));

  const link = (over: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { status, q: q || undefined, page: undefined as string | undefined, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `${ADMIN_PATH}?${s}` : ADMIN_PATH;
  };

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Artikel</h1>
        <Link href={`${ADMIN_PATH}/articles/new`} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          Tulis artikel
        </Link>
      </div>

      {sp.notice && NOTICES[sp.notice] && (
        <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {NOTICES[sp.notice]}
        </p>
      )}

      <form action={ADMIN_PATH} className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <label className="sr-only" htmlFor="q">Cari judul</label>
        <input id="q" name="q" defaultValue={q} placeholder="Cari judul…" maxLength={100} className="w-56 rounded-md border border-slate-300 bg-white px-3 py-1.5" />
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className="rounded-md border border-slate-300 bg-white px-2 py-1.5">
          <option value="">Semua status</option>
          {FILTERS.map((s) => (
            <option key={s} value={s}>{FILTER_LABEL[s]}</option>
          ))}
        </select>
        <button type="submit" className="rounded-md border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-100">Terapkan</button>
      </form>

      {result.items.length === 0 ? (
        <p className="mt-8 text-slate-600">Belum ada artikel{status || q ? " yang cocok dengan filter" : ""}.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Judul</th>
                <th scope="col" className="px-4 py-2 font-medium">Status</th>
                <th scope="col" className="px-4 py-2 font-medium">Diubah</th>
                <th scope="col" className="px-4 py-2"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <Link href={`${ADMIN_PATH}/articles/${a.id}`} className="font-medium hover:underline">{a.title}</Link>
                    <div className="text-xs text-slate-500">{a.categoryName} · {a.authorName}</div>
                  </td>
                  <td className="px-4 py-3">
                    {a.status === "PUBLISHED" && a.publishedAt && new Date(a.publishedAt).getTime() > Date.now() ? (
                      <>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-900">Terjadwal</span>
                        <div className="mt-1 text-xs text-slate-500">{formatDateTime(a.publishedAt)}</div>
                      </>
                    ) : (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[a.status]}`}>{STATUS_LABEL[a.status]}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(a.updatedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {a.status === "PUBLISHED" && !(a.publishedAt && new Date(a.publishedAt).getTime() > Date.now()) && (
                      <a href={`/berita/${a.slug}`} className="mr-3 text-slate-600 hover:underline">Lihat</a>
                    )}
                    <form action={deleteArticleAction} className="inline">
                      <input type="hidden" name="id" value={a.id} />
                      <ConfirmButton message={`Hapus “${a.title}”? Tindakan ini tidak bisa dibatalkan.`} className="text-red-700 hover:underline">
                        Hapus
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="mt-4 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={link({ page: String(page - 1) })} className="hover:underline">← Sebelumnya</Link> : <span />}
          <span className="text-slate-600">Halaman {page} dari {pages}</span>
          {page < pages ? <Link href={link({ page: String(page + 1) })} className="hover:underline">Berikutnya →</Link> : <span />}
        </nav>
      )}
    </main>
  );
}
