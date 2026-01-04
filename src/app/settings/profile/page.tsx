"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [major, setMajor] = useState("");

  useEffect(() => {
    const getProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        toast.error("Gagal memuat profil");
      }

      if (data) {
        setFullName(data.full_name || "");
        setNim(data.nim || "");
        setMajor(data.major || "");
      }
      setLoading(false);
    };

    getProfile();
  }, [router, supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setUpdating(true);
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      nim: nim,
      major: major,
    });

    if (error) {
      toast.error("Gagal menyimpan profil", { description: error.message });
    } else {
      toast.success("Profil diperbarui", {
        description: "Data Anda telah tersimpan.",
      });
      router.refresh();
    }
    setUpdating(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">Memuat...</div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>Profil Akademik</CardTitle>
          <CardDescription>
            Lengkapi data diri Anda untuk keperluan akademik. NIM wajib diisi.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSave}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullname">Nama Lengkap</Label>
              <Input
                id="fullname"
                placeholder="Nama sesuai KTM"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nim">NIM / NIP</Label>
                <Input
                  id="nim"
                  placeholder="Contoh: 12345678"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="major">Jurusan / Prodi</Label>
                <Input
                  id="major"
                  placeholder="Contoh: Teknik Informatika"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button type="submit" disabled={updating}>
              {updating ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
