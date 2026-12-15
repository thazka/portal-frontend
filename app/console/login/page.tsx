import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConsoleLogin } from "@/components/console/ConsoleLogin";
import { AuthCard } from "@/components/ui/AuthCard";
import { assertConsoleHost, getConsoleSession } from "@/lib/console/session";

export const metadata: Metadata = { title: "Masuk · Konsol" };

export default async function ConsoleLoginPage() {
  await assertConsoleHost();
  if (await getConsoleSession()) redirect("/");
  return (
    <AuthCard title="Konsol platform" description="Khusus pengelola jaringan. Admin tiap brand masuk lewat situsnya sendiri." mark="K">
      <ConsoleLogin />
    </AuthCard>
  );
}
