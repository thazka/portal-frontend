import type { Metadata } from "next";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { PageHeader } from "@/components/ui/ui";
import { getCategories } from "@/lib/api";
import { requireSession } from "@/lib/admin/session";
import { canPublish } from "@/types/admin.types";

export const metadata: Metadata = { title: "Artikel baru" };

export default async function NewArticlePage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const { user } = await requireSession(site);
  const categories = await getCategories(site);

  return (
    <main>
      <PageHeader title="Artikel baru" description="Tulis, atur penerbitan, lalu simpan." />
      <ArticleForm categories={categories} canPublish={canPublish(user.role)} defaultAuthor={user.name} />
    </main>
  );
}
