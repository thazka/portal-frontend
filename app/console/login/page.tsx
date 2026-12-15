import { redirect } from "next/navigation";
import { ConsoleLogin } from "@/components/console/ConsoleLogin";
import { assertConsoleHost, getConsoleSession } from "@/lib/console/session";

export const metadata = { title: "Masuk · Konsol" };

export default async function ConsoleLoginPage() {
  await assertConsoleHost();
  if (await getConsoleSession()) redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <h1 className="text-2xl font-semibold">Konsol platform</h1>
      <p className="mt-1 text-sm text-slate-600">Khusus pengelola jaringan. Admin tiap brand masuk lewat situsnya sendiri.</p>
      <ConsoleLogin />
    </main>
  );
}
