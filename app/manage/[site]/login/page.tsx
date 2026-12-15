import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { AuthCard } from "@/components/ui/AuthCard";
import { getBrand } from "@/lib/api";
import { ADMIN_PATH, getSession } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  if (await getSession(site)) redirect(ADMIN_PATH);
  const brand = await getBrand(site);

  return (
    <AuthCard title={`Masuk ke ${brand?.name ?? "admin"}`} description="Khusus pengelola situs ini." mark={brand?.name ?? "A"}>
      <LoginForm />
    </AuthCard>
  );
}
