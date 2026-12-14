import { ArticleForm } from "@/components/admin/ArticleForm";
import { getCategories } from "@/lib/api";
import { requireSession } from "@/lib/admin/session";
import { canPublish } from "@/types/admin.types";

export const metadata = { title: "Artikel baru" };

export default async function NewArticlePage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const { user } = await requireSession(site);
  const categories = await getCategories(site);

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">Artikel baru</h1>
      <ArticleForm categories={categories} canPublish={canPublish(user.role)} defaultAuthor={user.name} />
    </main>
  );
}
