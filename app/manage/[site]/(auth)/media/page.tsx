import type { Metadata } from "next";
import { deleteMediaAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { buttonClass, linkClass } from "@/components/ui/styles";
import { EmptyState, Notice, PageHeader, Pager } from "@/components/ui/ui";
import { adminApi } from "@/lib/admin/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Gambar" };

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
      <PageHeader
        title="Gambar"
        description="Pustaka gambar brand ini. Gambar yang dihapus juga hilang dari artikel yang memakainya."
        actions={<MediaUploader />}
      />

      {sp.notice === "deleted" && <Notice tone="success" className="mb-4">Gambar dihapus.</Notice>}

      {result.items.length === 0 ? (
        <EmptyState title="Belum ada gambar">Unggah gambar pertama dengan tombol di kanan atas.</EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {result.items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="aspect-[4/3] bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails */}
                <img src={m.url} alt="" width={m.width} height={m.height} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1 p-3 text-xs text-slate-600">
                <p className="truncate text-sm font-medium text-slate-900" title={m.originalName}>{m.originalName}</p>
                <p>{m.width}×{m.height} · {kb(m.sizeBytes)}</p>
                <p>{formatDateTime(m.createdAt)}</p>
                <div className="flex items-center justify-between pt-2">
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className={`${linkClass} text-sm`}>Buka<span className="sr-only"> (tab baru)</span></a>
                  <form action={deleteMediaAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message={`Hapus gambar “${m.originalName}”? Tindakan ini tidak bisa dibatalkan.`} className={buttonClass("danger", "sm")}>
                      Hapus
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} pages={pages} hrefFor={(p) => `${ADMIN_PATH}/media?page=${p}`} />
    </main>
  );
}
