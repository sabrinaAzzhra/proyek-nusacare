import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-nc-bg">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-nc-pink-50 text-nc-pink-500 shadow-nc-md mb-6">
        <Compass className="h-10 w-10 animate-bounce" />
      </div>
      <h1 className="text-display font-black text-nc-navy">404</h1>
      <h2 className="mt-2 text-h3 font-bold text-nc-navy">
        Halaman Tidak Ditemukan
      </h2>
      <p className="mt-2 max-w-md text-body-sm text-nc-gray">
        Halaman yang Anda tuju mungkin telah dipindahkan, dihapus, atau tautan tidak valid.
      </p>

      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Kembali ke Beranda
          </Button>
        </Link>
      </div>
    </div>
  );
}
