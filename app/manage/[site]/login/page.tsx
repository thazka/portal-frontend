import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getBrand } from "@/lib/api";
import { ADMIN_PATH, getSession } from "@/lib/admin/session";

export const metadata = { title: "Masuk" };

export default async function LoginPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  if (await getSession(site)) redirect(ADMIN_PATH);
  const brand = await getBrand(site);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <h1 className="text-2xl font-semibold">Masuk ke {brand?.name ?? "admin"}</h1>
      <p className="mt-1 text-sm text-slate-600">Khusus pengelola situs ini.</p>
      <LoginForm />
    </main>
  );
}
