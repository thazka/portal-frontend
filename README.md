# portal-frontend

Situs publik multi-tenant: satu app Next.js 16 (App Router) yang menampilkan banyak brand, masing-masing dengan theme sendiri. Dasar SEO: halaman di-render di server dan di-cache (ISR), metadata dan structured data dibuat per brand.

## Menjalankan

```bash
cp .env.example .env.local   # API_URL harus menunjuk ke portal-backend
pnpm install
pnpm dev                     # http://warta.localhost:3000 (lihat README root untuk brand lain)
pnpm typecheck
pnpm build                   # menghasilkan .next/standalone (dijalankan di dalam image Docker)
pnpm start                   # untuk cek build produksi lokal; Next.js memberi peringatan karena output standalone
```

Node >= 24 dan pnpm 11. Di server, aplikasi dijalankan dari image Docker (`node server.js`), bukan `pnpm start`.

## Struktur

```
proxy.ts                 Host -> brand, rewrite ke /sites/{slug}/...   (di Next.js 16 sebelumnya "middleware")
app/
  layout.tsx             root: <html>, css
  icon.svg               ikon generik (dikecualikan dari proxy)
  healthz/               liveness probe
  api/revalidate/        webhook invalidasi cache (POST, header x-revalidate-secret)
  sites/[site]/          route internal per brand
    layout.tsx           memilih theme dari brand.themeId, metadata dasar brand
    page.tsx             beranda
    kategori/[category]/ halaman kategori
    berita/[slug]/       artikel (metadata, canonical, JSON-LD NewsArticle)
    sitemap.xml/  robots.txt/   dibuat per brand, tampil di /sitemap.xml dan /robots.txt tiap domain
themes/
  types.ts               kontrak theme: Layout, Home, Category, Article
  theme-a|b|c/           tiga layout berbeda
components/base/         Cover, ArticleBody, Time, JsonLd (dipakai semua theme)
lib/
  api.ts                 klien API + cache tags (satu-satunya tempat URL API ditulis)
  tenant.ts              lookup host -> brand dengan cache TTL (dibatasi ukurannya)
  seo.ts                 origin publik, JSON-LD, escape XML
types/api.types.ts       tipe respons API (cermin portal-backend/api/openapi.yaml)
```

## Menambah theme

1. Salin `themes/theme-a` ke `themes/theme-d`, ubah isinya (empat komponen: `SiteLayout`, `HomePage`, `CategoryPage`, `ArticlePage`).
2. Daftarkan di `themes/index.ts`.
3. Set `themeId: "theme-d"` pada brand. Tidak ada perubahan di route atau API.

Theme hanya boleh menerima data lewat props; theme tidak memanggil API.

## Cache dan revalidasi

- Setiap halaman memakai `revalidate = 60` dan `generateStaticParams() => []`: tidak ada yang dibuat saat build, tetapi tiap halaman di-cache setelah request pertama (ISR).
- Tag cache (lihat `lib/api.ts`): `b:{brand}`, `b:{brand}:list`, `b:{brand}:cat:{kategori}`, `b:{brand}:a:{slug}`. Saat artikel terbit, backend memanggil:

```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "content-type: application/json" -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -d '{"tags":["b:warta-nusa:list","b:warta-nusa:a:slug-artikel"]}'
```

Hanya tag berawalan `b:` yang diterima.

> [!warning] Lebih dari satu instance
> Cache dan `revalidateTag` bersifat lokal per instance. Sebelum menjalankan beberapa instance di balik load balancer, pasang cache handler bersama (misalnya Redis) yang mengimplementasikan `refreshTags()`, `getExpiration()`, dan `updateTags()` (dokumentasi Next.js: Custom Cache Handlers). Cache `lib/tenant.ts` juga per proses; TTL 60 detik menjaganya tetap dekat.

## Catatan

- `lang` HTML dipatok `id` di root layout karena root layout tidak boleh membaca brand tanpa membuat semua halaman dinamis. Bila nanti ada brand berbahasa lain, pindahkan ke strategi yang tetap bisa di-cache.
- Gambar sampul memakai `next/image` bila `coverImageUrl` ada; host gambar harus didaftarkan di `images.remotePatterns` (`next.config.ts`) saat media sungguhan dipakai. Seed demo memakai gradien.
- Sitemap demo memuat 100 artikel terbaru; pecah menjadi sitemap index sebelum satu brand melewati ~50 ribu URL.
