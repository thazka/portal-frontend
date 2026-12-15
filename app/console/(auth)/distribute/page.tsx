import { DistributeWorkspace } from "@/components/console/DistributeWorkspace";
import { consoleApi } from "@/lib/console/api";
import { requireConsole } from "@/lib/console/session";

export const metadata = { title: "Tulis untuk banyak brand · Konsol" };

export default async function DistributePage() {
  const { token } = await requireConsole();
  const brands = await consoleApi.brands(token);
  return (
    <main>
      <h1 className="mb-1 text-2xl font-semibold">Tulis untuk banyak brand</h1>
      <p className="mb-5 text-sm text-slate-600">
        Tulis beritanya sekali. AI membuat versi berbeda untuk tiap brand dengan fakta yang sama. Periksa hasilnya, lalu simpan sebagai draf atau terbitkan.
      </p>
      <DistributeWorkspace brands={brands} />
    </main>
  );
}
