import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

export function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <div className="max-w-3xl space-y-6">
        <BookOpen className="h-20 w-20 text-primary mx-auto mb-6" />
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
          Platform Belajar <span className="text-primary">Kampus Modern</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Akses materi kuliah, kerjakan tugas, dan pantau nilai akademik Anda
          dalam satu tempat yang terintegrasi.
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <Link href="/login">
            <Button size="lg" className="text-lg px-8 py-6">
              Masuk Sekarang
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="text-lg px-8 py-6">
            Pelajari Lebih Lanjut
          </Button>
        </div>
      </div>
    </div>
  );
}
