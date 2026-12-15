import type { Metadata } from "next";
import { DistributeWorkspace } from "@/components/console/DistributeWorkspace";
import { PageHeader } from "@/components/ui/ui";
import { consoleApi } from "@/lib/console/api";
import { requireConsole } from "@/lib/console/session";

export const metadata: Metadata = { title: "Tulis untuk banyak brand · Konsol" };

export default async function DistributePage() {
  const { token } = await requireConsole();
  const brands = await consoleApi.brands(token);
  return (
    <main>
      <PageHeader
        title="Tulis untuk banyak brand"
        description="Tulis beritanya sekali. AI membuat versi berbeda untuk tiap brand dengan fakta yang sama. Periksa hasilnya, lalu simpan sebagai draf atau terbitkan."
      />
      <DistributeWorkspace brands={brands} />
    </main>
  );
}
