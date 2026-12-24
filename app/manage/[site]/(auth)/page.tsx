import type { Metadata } from "next";
import Link from "next/link";
import { deleteArticleAction } from "@/app/manage/[site]/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/ui/icons";
import { Progress } from "@/components/ui/Progress";
import { buttonClass, fieldClass, linkClass, type Tone } from "@/components/ui/styles";
import { Badge, EmptyState, Notice, PageHeader, Pager } from "@/components/ui/ui";
import { adminApi } from "@/lib/admin/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";
import { PRIORITY_LABEL, STATUS_LABEL, type ArticleStatus, type StatusFilter } from "@/types/admin.types";

export const metadata: Metadata = { title: "Artikel" };

const NOTICES: Record<string, { tone: Tone; text: string }> = {
  saved: { tone: "success", text: "Artikel disimpan." },
  deleted: { tone: "success", text: "Artikel dihapus." },
  approved: { tone: "success", text: "Artikel disetujui dan siap terbit." },
  returned: { tone: "success", text: "Artikel dikembalikan ke penulis dengan catatan revisi." },
  denied: { tone: "danger", text: "Artikel tidak ditemukan atau Anda tidak berhak mengubahnya." },
};

const STATUS_TONE: Record<ArticleStatus, Tone> = { DRAFT: "neutral", REVIEW: "warning", APPROVED: "info", PUBLISHED: "success" };

const STEP: Record<ArticleStatus, 1 | 2 | 3 | 4> = { DRAFT: 1, REVIEW: 2, APPROVED: 3, PUBLISHED: 4 };

const LIMIT = 20;
const FILTERS: StatusFilter[] = ["DRAFT", "REVIEW", "APPROVED", "PUBLISHED", "SCHEDULED"];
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

  const notice = sp.notice ? NOTICES[sp.notice] : undefined;
  const tabs: { key: StatusFilter | undefined; label: string }[] = [
    { key: undefined, label: "Semua" },
    ...FILTERS.map((key) => ({ key, label: FILTER_LABEL[key] })),
  ];

  return (
    <main>
      <PageHeader
        title="Artikel"
        description={`${result.total} artikel${status || q ? " cocok dengan filter" : ""}.`}
        actions={
          <Link href={`${ADMIN_PATH}/articles/new`} className={buttonClass("primary")}>
            <Icon name="plus" />
            Tulis artikel
          </Link>
        }
      />

      {notice && <Notice tone={notice.tone} className="mb-4">{notice.text}</Notice>}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Filter status" className="scroll-strip flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const on = t.key === status;
            return (
              <Link
                key={t.label}
                href={link({ status: t.key, page: undefined })}
                aria-current={on ? "page" : undefined}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${on ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200/70"}`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
        <form action={ADMIN_PATH} role="search" className="flex items-center gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <label className="sr-only" htmlFor="q">Cari judul</label>
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Cari judul…" maxLength={100} className={`${fieldClass} mt-0! w-full pl-9 sm:w-64`} />
          </div>
          <button type="submit" className={buttonClass("secondary")}>Cari</button>
        </form>
      </div>

      {result.items.length === 0 ? (
        <EmptyState title={status || q ? "Tidak ada artikel yang cocok" : "Belum ada artikel"} action={status || q ? undefined : { href: `${ADMIN_PATH}/articles/new`, label: "Tulis artikel pertama" }}>
          {status || q ? "Coba ganti kata kunci atau pilih status lain." : "Artikel yang Anda tulis akan muncul di sini."}
        </EmptyState>
      ) : (
        <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Judul</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Diubah</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((a) => {
                const scheduled = a.status === "PUBLISHED" && !!a.publishedAt && new Date(a.publishedAt).getTime() > Date.now();
                return (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <Link href={`${ADMIN_PATH}/articles/${a.id}`} className="font-medium text-slate-900 hover:text-indigo-700 hover:underline">{a.title}</Link>
                      <div className="mt-0.5 text-xs text-slate-500">{a.categoryName} · {a.authorName}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {scheduled ? (
                          <Badge tone="info">Terjadwal</Badge>
                        ) : a.status === "DRAFT" && a.lastReview === "REVISION" ? (
                          <Badge tone="danger">Perlu revisi</Badge>
                        ) : (
                          <Badge tone={STATUS_TONE[a.status]}>{STATUS_LABEL[a.status]}</Badge>
                        )}
                        {a.priority !== "NORMAL" && (a.status !== "PUBLISHED" || scheduled) && (
                          <Badge tone={a.priority === "URGENT" ? "danger" : "warning"}>{PRIORITY_LABEL[a.priority]}</Badge>
                        )}
                        {a.headline && <Badge tone="info">Utama</Badge>}
                        {a.featured && (
                          <Badge tone="warning">
                            <Icon name="star" className="size-3" />
                            Pilihan
                          </Badge>
                        )}
                      </div>
                      <Progress step={scheduled ? 3 : STEP[a.status]} label={scheduled ? "Terjadwal" : STATUS_LABEL[a.status]} />
                      {scheduled && a.publishedAt && <div className="mt-1 text-xs text-slate-500">{formatDateTime(a.publishedAt)}</div>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{formatDateTime(a.updatedAt)}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-3">
                        {a.status === "PUBLISHED" && !scheduled && (
                          <a href={`/berita/${a.slug}`} className={`${linkClass} text-sm`}>Lihat</a>
                        )}
                        <form action={deleteArticleAction} className="inline">
                          <input type="hidden" name="id" value={a.id} />
                          <ConfirmButton message={`Hapus “${a.title}”? Tindakan ini tidak bisa dibatalkan.`} className={buttonClass("danger", "sm")}>
                            Hapus
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pager page={page} pages={pages} hrefFor={(p) => link({ page: String(p) })} />
    </main>
  );
}
