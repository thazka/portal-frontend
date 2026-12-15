import { deleteMediaAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { adminApi } from "@/lib/admin/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Gambar" };

const LIMIT = 24;

const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default async function MediaPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string }>;
  searchParams: Promise<{ page?: string; notice?: string }>;
}) {
  const { site } = await params;
  const sp = await searchParams;
  const { token } = await requireSession(site);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const result = await adminApi.listMedia(site, token, page, LIMIT);
  const pages = Math.max(1, Math.ceil(result.total / LIMIT));

  return (
    <main>
      <h1 className="text-2xl font-semibold">Gambar</h1>
      <p className="mt-1 text-sm text-slate-600">Pustaka gambar brand ini. Gambar yang dihapus juga hilang dari artikel yang memakainya.</p>

      {sp.notice === "deleted" && (
        <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Gambar dihapus.</p>
      )}

      <div className="mt-5">
        <MediaUploader />
      </div>

      {result.items.length === 0 ? (
        <p className="mt-8 text-slate-600">Belum ada gambar.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {result.items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="aspect-[4/3] bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails */}
                <img src={m.url} alt="" width={m.width} height={m.height} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1 p-3 text-xs text-slate-600">
                <p className="truncate font-medium text-slate-900" title={m.originalName}>{m.originalName}</p>
                <p>{m.width}×{m.height} · {kb(m.sizeBytes)}</p>
                <p>{formatDateTime(m.createdAt)}</p>
                <div className="flex items-center justify-between pt-1">
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">Buka</a>
                  <form action={deleteMediaAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message={`Hapus gambar “${m.originalName}”? Tindakan ini tidak bisa dibatalkan.`} className="text-red-700 hover:underline">
                      Hapus
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <a href={`${ADMIN_PATH}/media?page=${page - 1}`} className="hover:underline">← Sebelumnya</a> : <span />}
          <span className="text-slate-600">Halaman {page} dari {pages}</span>
          {page < pages ? <a href={`${ADMIN_PATH}/media?page=${page + 1}`} className="hover:underline">Berikutnya →</a> : <span />}
        </nav>
      )}
    </main>
  );
}
