import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { addCategoryAction, deleteCategoryAction, moveCategoryAction, renameCategoryAction } from "@/app/manage/[site]/actions";
import { CategoryManager } from "@/components/ui/CategoryManager";
import { cardClass } from "@/components/ui/styles";
import { PageHeader } from "@/components/ui/ui";
import { adminApi } from "@/lib/admin/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Kategori" };

export default async function CategoriesPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const { user, token } = await requireSession(site);
  if (user.role !== "BRAND_ADMIN" && user.role !== "SUPER_ADMIN") redirect(ADMIN_PATH);
  const { items } = await adminApi.listCategories(site, token);

  return (
    <main>
      <PageHeader title="Kategori" description="Urutan di sini jadi urutan menu situs. Kategori yang masih dipakai artikel tidak bisa dihapus. Mengganti nama tidak mengubah alamat halamannya." />
      <section className={`${cardClass} max-w-3xl px-5 py-3`}>
        <CategoryManager categories={items} actions={{ add: addCategoryAction, rename: renameCategoryAction, move: moveCategoryAction, remove: deleteCategoryAction }} />
      </section>
    </main>
  );
}
