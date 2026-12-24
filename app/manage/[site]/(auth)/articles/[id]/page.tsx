import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { PageHeader } from "@/components/ui/ui";
import { ApiError, adminApi } from "@/lib/admin/api";
import { requireSession } from "@/lib/admin/session";
import { getCategories } from "@/lib/api";
import { canPublish } from "@/types/admin.types";

export const metadata: Metadata = { title: "Ubah artikel" };

export default async function EditArticlePage({ params }: { params: Promise<{ site: string; id: string }> }) {
  const { site, id } = await params;
  const { user, token } = await requireSession(site);

  const [categories, article] = await Promise.all([
    getCategories(site),
    adminApi.get(site, token, id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
  ]);
  if (!article) notFound();
  // An author cannot change an article once it is approved or live; show the list instead of a form that would fail.
  if (!canPublish(user.role) && (article.status === "APPROVED" || article.status === "PUBLISHED")) redirect("/admin?notice=denied");

  return (
    <main>
      <PageHeader title="Ubah artikel" description={article.title} />
      <ArticleForm article={article} categories={categories} canPublish={canPublish(user.role)} defaultAuthor={user.name} />
    </main>
  );
}
