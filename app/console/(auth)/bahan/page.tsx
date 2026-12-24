import type { Metadata } from "next";
import { MaterialList } from "@/components/console/MaterialList";
import { Notice, PageHeader } from "@/components/ui/ui";
import { ApiError } from "@/lib/admin/api";
import { consoleApi } from "@/lib/console/api";
import { parseFilter, type MaterialResult } from "@/lib/console/materials";
import { requireConsole } from "@/lib/console/session";

export const metadata: Metadata = { title: "Bahan berita · Konsol" };

const NOTHING: MaterialResult = { items: [], total: 0, page: 1, pages: 1, categories: [], sources: [], countries: [] };

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await requireConsole();
  const filter = parseFilter(await searchParams);
  let result = NOTHING;
  let problem = "";
  try {
    result = await consoleApi.materials(token, filter);
  } catch (error) {
    problem = materialProblem(error);
  }
  return (
    <main>
      <PageHeader title="Bahan berita" description="Pilih satu berita. Judul, isi, dan sumbernya terisi otomatis di halaman tulis untuk banyak brand." />
      {problem && <Notice tone="danger" className="mb-4">{problem}</Notice>}
      <MaterialList filter={filter} result={result} failed={problem !== ""} />
    </main>
  );
}

function materialProblem(error: unknown): string {
  if (!(error instanceof ApiError)) throw error;
  if (error.status === 429) return error.message;
  if (error.code === "es_not_configured") return "Sumber berita belum diatur di server.";
  return "Sumber berita sedang tidak bisa dihubungi. Coba lagi sebentar.";
}
