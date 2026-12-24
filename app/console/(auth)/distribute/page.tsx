import type { Metadata } from "next";
import { DistributeWorkspace } from "@/components/console/DistributeWorkspace";
import { Notice, PageHeader } from "@/components/ui/ui";
import { consoleApi } from "@/lib/console/api";
import { ApiError } from "@/lib/admin/api";
import { materialBody } from "@/lib/console/materials";
import { requireConsole } from "@/lib/console/session";
import { siteOrigin } from "@/lib/seo";

export const metadata: Metadata = { title: "Tulis untuk banyak brand · Konsol" };

export default async function DistributePage({ searchParams }: { searchParams: Promise<{ bahan?: string }> }) {
  const { token } = await requireConsole();
  const brands = await consoleApi.brands(token);
  const { bahan } = await searchParams;
  let problem = "";
  const material = bahan
    ? await consoleApi.material(token, bahan).catch((error: unknown) => {
        if (!(error instanceof ApiError)) throw error;
        problem = error.status === 429 ? error.message : "Berita tidak bisa diambil. Kembali ke Bahan berita lalu coba lagi.";
        return null;
      })
    : null;
  const initial = material
    ? { title: material.title, body: materialBody(material.paragraphs ?? []), photo: material.image ? { id: material.id, url: material.image } : undefined, source: { name: material.source.slice(0, 100), url: material.url.length <= 500 ? material.url : "" } }
    : undefined;
  return (
    <main>
      <PageHeader
        title="Tulis untuk banyak brand"
        description="Tulis beritanya sekali. AI membuat versi berbeda untuk tiap brand dengan fakta yang sama. Periksa hasilnya, lalu simpan sebagai draf atau terbitkan."
      />
      {problem && <Notice tone="danger" className="mb-4">{problem}</Notice>}
      <DistributeWorkspace
        key={material?.id ?? "kosong"}
        initial={initial}
        brands={brands.map((b) => ({ slug: b.slug, name: b.name, host: b.primaryHost, origin: b.primaryHost ? siteOrigin(b) : null }))}
      />
    </main>
  );
}
