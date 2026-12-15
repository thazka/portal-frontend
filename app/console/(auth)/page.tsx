import { consoleApi } from "@/lib/console/api";
import { requireConsole } from "@/lib/console/session";

export const metadata = { title: "Brand · Konsol" };

export default async function BrandsPage() {
  const { token } = await requireConsole();
  const brands = await consoleApi.brands(token);
  const scheme = process.env.PUBLIC_SCHEME ?? "https";

  return (
    <main>
      <h1 className="mb-1 text-2xl font-semibold">Brand</h1>
      <p className="mb-4 text-sm text-slate-600">
        {brands.length} brand aktif. Membuat brand atau domain baru dilakukan operator dengan <code>portalctl</code>.
      </p>
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Brand</th>
              <th scope="col" className="px-3 py-2 font-medium">Tema</th>
              <th scope="col" className="px-3 py-2 font-medium">Domain</th>
              <th scope="col" className="px-3 py-2 font-medium">Admin</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.slug} className="border-t border-slate-100">
                <th scope="row" className="px-3 py-2 font-medium">{b.name}</th>
                <td className="px-3 py-2">{b.themeId}</td>
                <td className="px-3 py-2">{b.primaryHost || "—"}</td>
                <td className="px-3 py-2">
                  {b.primaryHost ? (
                    <a href={`${scheme}://${b.primaryHost}/admin`} className="underline" rel="noreferrer">Buka admin</a>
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
