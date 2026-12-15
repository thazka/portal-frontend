import type { Metadata } from "next";
import { buttonClass } from "@/components/ui/styles";
import { Badge, PageHeader } from "@/components/ui/ui";
import { consoleApi } from "@/lib/console/api";
import { requireConsole } from "@/lib/console/session";

export const metadata: Metadata = { title: "Brand · Konsol" };

export default async function BrandsPage() {
  const { token } = await requireConsole();
  const brands = await consoleApi.brands(token);
  const scheme = process.env.PUBLIC_SCHEME ?? "https";

  return (
    <main>
      <PageHeader
        title="Brand"
        description={<>{brands.length} brand aktif. Membuat brand atau domain baru dilakukan operator dengan <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">portalctl</code>.</>}
      />
      <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3.5 font-medium">Brand</th>
              <th scope="col" className="px-4 py-3.5 font-medium">Tema</th>
              <th scope="col" className="px-4 py-3.5 font-medium">Domain</th>
              <th scope="col" className="px-4 py-3.5 font-medium">Admin</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.slug} className="border-t border-slate-100 hover:bg-slate-50/60">
                <th scope="row" className="px-4 py-3.5 font-medium">{b.name}</th>
                <td className="px-4 py-3.5"><Badge>{b.themeId}</Badge></td>
                <td className="px-4 py-3.5">{b.primaryHost || "—"}</td>
                <td className="px-4 py-3.5">
                  {b.primaryHost ? (
                    <a href={`${scheme}://${b.primaryHost}/admin`} className={buttonClass("secondary", "sm")} rel="noreferrer">Buka admin</a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
