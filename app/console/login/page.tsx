import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ConsoleLogin } from "@/components/console/ConsoleLogin";
import { Icon, type IconName } from "@/components/ui/icons";
import { NetworkMark } from "@/components/ui/NetworkMark";
import { Notice } from "@/components/ui/ui";
import { CONSOLE_COOKIE, assertConsoleHost, getConsoleSession } from "@/lib/console/session";

export const metadata: Metadata = { title: "Masuk · Konsol" };

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: "grid", title: "Semua situs di satu layar", text: "Jumlah artikel terbit, draf, dan perubahan terakhir tiap portal." },
  { icon: "sparkles", title: "Tulis sekali, terbit di banyak portal", text: "Satu naskah ditulis ulang untuk tiap situs, lalu kamu periksa sebelum terbit." },
  { icon: "users", title: "Akun terpisah", text: "Admin dan penulis portal masuk lewat situsnya sendiri, bukan lewat sini." },
];

export default async function ConsoleLoginPage() {
  await assertConsoleHost();
  if (await getConsoleSession()) redirect("/");
  // A cookie that no longer matches a session means the session ran out or was revoked: say so.
  const expired = Boolean((await cookies()).get(CONSOLE_COOKIE)?.value);

  return (
    <div className="min-h-dvh bg-white font-sans text-slate-900 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between gap-12 bg-slate-900 p-12 text-white lg:flex xl:p-16">
        <Brandmark />
        <div className="max-w-md">
          <p className="text-3xl font-semibold leading-tight tracking-tight text-balance">Satu konsol untuk seluruh jaringan situs berita.</p>
          <ul className="mt-10 space-y-6">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-indigo-300">
                  <Icon name={f.icon} className="size-4.5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{f.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-slate-400">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-500">Akses terbatas untuk pengelola jaringan.</p>
      </aside>

      <main className="grid min-h-dvh place-items-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-slate-900 lg:hidden">
            <Brandmark />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Masuk sebagai superadmin</h1>
          <p className="mt-1.5 text-sm leading-6 text-slate-600">Pakai akun pengelola jaringan. Akun admin portal tidak berlaku di sini.</p>
          {expired && (
            <Notice tone="warning" className="mt-5">Sesi kamu sudah berakhir. Silakan masuk lagi.</Notice>
          )}
          <div className="mt-6">
            <ConsoleLogin />
          </div>
          <p className="mt-6 border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500">
            Lupa kata sandi? Minta operator server mengatur ulang lewat <code className="rounded bg-slate-100 px-1 py-0.5">portalctl</code>.
          </p>
        </div>
      </main>
    </div>
  );
}

function Brandmark() {
  return (
    <div className="flex items-center gap-3">
      {/* The ring keeps the dark tile visible on the dark panel. */}
      <NetworkMark className="size-10 rounded-[11px] ring-1 ring-white/15" />
      <span className="text-sm font-semibold tracking-tight">Konsol Jaringan Berita</span>
    </div>
  );
}
