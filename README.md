<div align="center">

<img src="docs/images/banner.jpg" alt="Portal Multi-Brand: satu codebase, banyak situs berita dengan domain dan tampilan sendiri" width="100%">

<sub>Ilustrasi konsep. Tampilan yang sebenarnya ada di bagian <a href="#tampilan">Tampilan</a>; beberapa hal di ilustrasi (direktori situs, statistik) belum dibangun.</sub>

![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![status: demo](https://img.shields.io/badge/status-demo-orange)

</div>

Frontend publik dan admin untuk portal berita multi-brand. Halaman dirender di server dan di-cache (ISR), metadata dan data terstruktur dibuat per brand, dan brand ditentukan dari nama domain yang diminta. Datanya datang dari [portal-backend](https://github.com/thazka/portal-backend).

> [!NOTE]
> **Status: demo.** Alur baca, SEO, login, dan pengelolaan artikel sudah berjalan dan diuji. Editor teks kaya (Tiptap), unggah gambar, jadwal terbit, dan manajemen pengguna sudah ada. Rinciannya di bagian [Belum ada](#belum-ada).

## Fitur

- **Multi-brand dari satu codebase.** `proxy.ts` membaca `Host`, mencari brand lewat API, lalu memilih theme. Menambah brand adalah menambah data, bukan menambah kode.
- **Tiga theme** (tata letak, tipografi, dan warna berbeda): Warta Nusa, Sorot Media, Catatan Senja. Tanpa slot iklan dan tanpa skrip pihak ketiga.
- **SEO per brand.** Canonical, `sitemap.xml` dan `robots.txt` tiap domain, JSON-LD `NewsArticle`, Open Graph.
- **Cepat.** Render di server, ISR sesuai permintaan, font di-host sendiri. Hasil Lighthouse mobile pada build lokal (9 halaman, tanpa CDN): Accessibility 100, Best Practices 100, SEO 100, Performance 98 sampai 100.
- **Admin di `/admin` tiap brand.** Login per brand, editor Tiptap, unggah gambar, jadwal terbit, manajemen pengguna, daftar artikel dengan pencarian dan filter status. Setelah disimpan, halaman publik yang terkait langsung disegarkan, hanya untuk brand itu.
- **Aman secara bawaan.** Cookie sesi `httpOnly` yang hanya berlaku di `/admin`, pemeriksaan sesi di setiap halaman dan aksi admin, admin `noindex` dan tidak bisa di-embed.

## Tampilan

| Warta Nusa (`theme-a`) | Sorot Media (`theme-b`) | Catatan Senja (`theme-c`) |
|---|---|---|
| <img src="docs/images/theme-a-warta-nusa.jpg" alt="Warta Nusa"> | <img src="docs/images/theme-b-sorot-media.jpg" alt="Sorot Media"> | <img src="docs/images/theme-c-catatan-senja.jpg" alt="Catatan Senja"> |

<details>
<summary>Admin: daftar artikel</summary>

<img src="docs/images/admin-articles.jpg" alt="Daftar artikel di admin" width="100%">

</details>

## Cara kerja

```mermaid
flowchart LR
  B[Browser] -->|warta.example.com| C[Caddy]
  C --> P["proxy.ts<br/>Host → brand"]
  P -->|/sites/brand| S[Theme A, B, atau C]
  P -->|/admin → /manage/brand| M[Admin]
  S --> A[(portal-backend)]
  M --> A
  P -. lookup host, cache 60 dtk .-> A
```

1. Browser meminta `warta.example.com/berita/…`.
2. `proxy.ts` mencari brand untuk host itu (cache 60 detik) dan menulis ulang ke `/sites/{brand}/berita/…`. Alamat `/sites` dan `/manage` tidak bisa dibuka langsung.
3. Layout brand memilih theme dari `brand.themeId`; theme hanya menerima data lewat props.

## Mulai cepat

Prasyarat: Node 24 dan pnpm 11 (`corepack enable`), serta [portal-backend](https://github.com/thazka/portal-backend) yang berjalan.

```bash
cp .env.example .env.local   # API_URL harus menunjuk ke portal-backend
pnpm install
pnpm dev                     # http://warta.localhost:3000
pnpm typecheck
pnpm build                   # menghasilkan .next/standalone (dipakai image Docker)
```

Browser modern me-resolve `*.localhost` ke 127.0.0.1, jadi `sorot.localhost:3000` dan `catatan.localhost:3000` langsung bisa dibuka. Admin: `http://warta.localhost:3000/admin`.
Di server, aplikasi dijalankan dari image Docker (`node server.js`), bukan `pnpm start`. Konfigurasi Docker Compose, Caddy, dan panduan deploy dipisah dari repo ini.

### Variabel lingkungan

| Variabel | Fungsi |
|---|---|
| `API_URL` | alamat portal-backend, hanya dibaca di server |
| `PUBLIC_SCHEME` | `http` atau `https`, dipakai untuk canonical, sitemap, JSON-LD, dan cookie `Secure` |
| `PUBLIC_PORT` | isi hanya bila situs tidak di port standar (mis. `3000` saat pengembangan) |
| `REVALIDATE_SECRET` | rahasia untuk `POST /api/revalidate` (header `x-revalidate-secret`) |
| `CONSOLE_HOST` | host konsol platform, mis. `console.localhost` saat pengembangan. Kosong = tidak ada konsol |

## Belum ada

- Pengelolaan brand dan domain dari antarmuka (sekarang lewat `portalctl` di backend).
- Pengeditan teks kolaboratif dan riwayat revisi artikel.
- Jumlah dibaca (untuk daftar "populer" sungguhan), pencarian, dan "muat lebih banyak".
- Cache bersama untuk lebih dari satu instance (lihat bagian cache di bawah).

## Konsol platform

Situs terpisah di `CONSOLE_HOST` (mis. `http://console.localhost:3000`), di luar semua brand, `noindex`, dan hanya untuk akun `SUPER_ADMIN` (dibuat dengan `portalctl platform-admin create`).

- **Brand:** daftar brand aktif dengan tautan ke admin masing-masing.
- **Tulis untuk banyak brand** (`components/console/DistributeWorkspace.tsx`): judul dan isi (editor yang sama, dengan gambar) dimasukkan sekali, brand dipilih, AI membuat versi berbeda per brand. Tiap versi bisa disunting judul, ringkasan, kategori, dan nama penulisnya, ditulis ulang sendiri-sendiri, lalu disimpan sebagai draf atau diterbitkan. Gambar disalin ke pustaka tiap brand.
- Rute `/console/*` hanya bisa dicapai lewat host konsol (proxy menulis ulang; akses langsung 404). Cookie sesi terpisah dari admin brand (`SameSite=Strict`).

## Admin: editor, gambar, jadwal, pengguna

Di `/admin` setiap brand: **Artikel**, **Gambar**, **Pengguna** (hanya Admin brand), **Akun**.

- **Editor Tiptap** (`components/admin/RichEditor.tsx`): subjudul, tebal, miring, garis bawah, coret, kode, sorot, sub/superskrip, tautan, daftar poin/nomor/centang, kutipan, blok kode, garis pemisah, rata teks, tabel, gambar, YouTube. Isi dikirim sebagai JSON dokumen saat form disubmit; backend menyaringnya lagi dengan whitelist.
- **Tampilan publik** (`components/base/ArticleBody.tsx`) merender dokumen itu menjadi elemen React tanpa `dangerouslySetInnerHTML`. Tipografi dari satu stylesheet `.article-body` yang diwarnai per theme lewat variabel CSS.
- **Gambar:** unggah (JPEG, PNG, GIF, WebP, maks. 8 MB), pustaka per brand, teks alternatif wajib untuk gambar di artikel. Berkas disajikan dari `/media/...` pada domain brand (route handler membaca `API_URL` saat runtime).
- **Jadwal terbit:** isi "Waktu terbit" di masa depan dan status Terbit; artikel tampil sendiri pada waktunya (paling lambat ±1 menit sesudahnya karena revalidate 60 dtk).

## Struktur

```
proxy.ts                 Host -> brand, rewrite ke /sites/{slug}/...   (di Next.js 16 sebelumnya "middleware")
app/
  layout.tsx             root: <html>, css
  icon.svg               ikon generik (dikecualikan dari proxy)
  healthz/               liveness probe
  api/revalidate/        webhook invalidasi cache (POST, header x-revalidate-secret)
  manage/[site]/         admin per brand (login, daftar, tulis/ubah artikel); dibuka lewat /admin
  sites/[site]/          route internal per brand
    layout.tsx           memilih theme dari brand.themeId, metadata dasar brand
    page.tsx             beranda
    kategori/[category]/ halaman kategori
    berita/[slug]/       artikel (metadata, canonical, JSON-LD NewsArticle)
    sitemap.xml/  robots.txt/   dibuat per brand, tampil di /sitemap.xml dan /robots.txt tiap domain
themes/
  types.ts               kontrak theme: Layout, Home, Category, Article
  theme-a|b|c/           tiga layout berbeda
components/base/         Cover, ArticleBody, cards, Ticker, CategoryTabs, JsonLd (dipakai semua theme)
components/admin/        form login, form artikel, tombol konfirmasi (client components)
lib/
  admin/                 klien API admin, sesi (cookie httpOnly), refresh cache setelah simpan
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
- Gambar sampul memakai `next/image` bila `coverImageUrl` ada. Gambar yang diunggah (`/media/...`) dioptimasi oleh `next/image`; URL luar tidak dioptimasi (`unoptimized`) karena host-nya tidak bisa didaftarkan lebih dulu, jadi unggah gambar ke pustaka bila ukuran dan kecepatan penting. Seed demo memakai gradien.
- Sitemap demo memuat 100 artikel terbaru; pecah menjadi sitemap index sebelum satu brand melewati ~50 ribu URL.
