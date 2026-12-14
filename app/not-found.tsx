import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-neutral-600">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
      <Link href="/" className="mt-6 rounded bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-700">
        Kembali ke beranda
      </Link>
    </main>
  );
}
