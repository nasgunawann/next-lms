"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { PlusCircle } from "lucide-react";

export function DashboardActions({ userId }: { userId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Join State
  const [joinCode, setJoinCode] = useState("");

  // Create State
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [sks, setSks] = useState("3");

  const handleJoin = async () => {
    setLoading(true);
    // 1. Find Course
    const { data: course, error: findError } = await supabase
      .from("courses")
      .select("id")
      .eq("code", joinCode)
      .single();

    if (findError || !course) {
      toast.error("Kelas tidak ditemukan", {
        description: "Periksa kembali kode kelas.",
      });
      setLoading(false);
      return;
    }

    // 2. Enroll
    const { error: enrollError } = await supabase.from("enrollments").insert({
      course_id: course.id,
      student_id: userId,
    });

    if (enrollError) {
      if (enrollError.code === "23505") {
        // Unique violation
        toast.info("Anda sudah terdaftar di kelas ini");
      } else {
        toast.error("Gagal bergabung", { description: enrollError.message });
      }
    } else {
      toast.success("Berhasil bergabung ke kelas");
      setOpen(false);
      router.refresh();
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    setLoading(true);
    const { error } = await supabase.from("courses").insert({
      name,
      code,
      sks: parseInt(sks),
      instructor_id: userId,
      semester: "Ganjil 2025/2026", // Default for now
    });

    if (error) {
      toast.error("Gagal membuat kelas", { description: error.message });
    } else {
      toast.success("Kelas berhasil dibuat");
      setOpen(false);
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Kelas
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-100">
        <Tabs defaultValue="join" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="join">Gabung Kelas</TabsTrigger>
            <TabsTrigger value="create">Buat Kelas Baru</TabsTrigger>
          </TabsList>

          <TabsContent value="join" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="code">Kode Kelas</Label>
              <Input
                id="code"
                placeholder="Minta kode ke Dosen..."
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleJoin} disabled={loading}>
              {loading ? "Memproses..." : "Gabung"}
            </Button>
          </TabsContent>

          <TabsContent value="create" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="c-name">Nama Mata Kuliah</Label>
              <Input
                id="c-name"
                placeholder="Contoh: Algoritma Pemrograman"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-code">Kode Mata Kuliah</Label>
                <Input
                  id="c-code"
                  placeholder="IF302"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-sks">SKS</Label>
                <Input
                  id="c-sks"
                  type="number"
                  value={sks}
                  onChange={(e) => setSks(e.target.value)}
                />
              </div>
            </div>
            <Button
              className="w-full"
              onClick={handleCreate}
              disabled={loading}
            >
              {loading ? "Membuat..." : "Buat Kelas"}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
