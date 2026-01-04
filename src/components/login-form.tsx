"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { BookOpen, Loader2 } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error("Gagal Masuk", { description: error.message });
    } else {
      toast.success("Berhasil Masuk", {
        description: "Selamat datang kembali!",
      });
      router.push("/");
      router.refresh();
      // Keep loading true until redirect completes
      return;
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });

    if (error) {
      toast.error("Gagal Daftar", { description: error.message });
    } else {
      toast.success("Pendaftaran Berhasil", {
        description:
          "Silakan cek email Anda untuk verifikasi (jika diaktifkan).",
      });
    }
    setLoading(false);
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          {/* Left Side: Form */}
          <div className="p-6 md:p-8">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Masuk</TabsTrigger>
                <TabsTrigger value="register">Daftar</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin}>
                  <FieldGroup>
                    <div className="flex flex-col items-center gap-2 text-center mb-4">
                      <BookOpen className="h-10 w-10 text-primary" />
                      <h1 className="text-2xl font-bold">Selamat Datang</h1>
                      <p className="text-muted-foreground text-balance">
                        Masuk ke akun LMS Kampus Anda
                      </p>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="email">Email</FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        placeholder="nama@kampus.ac.id"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </Field>
                    <Field>
                      <div className="flex items-center">
                        <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
                        <a
                          href="#"
                          className="ml-auto text-sm underline-offset-2 hover:underline"
                        >
                          Lupa kata sandi?
                        </a>
                      </div>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </Field>
                    <Field>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          "Masuk"
                        )}
                      </Button>
                    </Field>
                  </FieldGroup>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister}>
                  <FieldGroup>
                    <div className="flex flex-col items-center gap-2 text-center mb-4">
                      <BookOpen className="h-10 w-10 text-primary" />
                      <h1 className="text-2xl font-bold">Buat Akun Baru</h1>
                      <p className="text-muted-foreground text-balance">
                        Daftar sebagai Mahasiswa atau Dosen
                      </p>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="r-email">Email</FieldLabel>
                      <Input
                        id="r-email"
                        type="email"
                        placeholder="nama@kampus.ac.id"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="r-password">Kata Sandi</FieldLabel>
                      <Input
                        id="r-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </Field>
                    <Field>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          "Daftar"
                        )}
                      </Button>
                    </Field>
                  </FieldGroup>
                </form>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Side: Image */}
          <div className="bg-primary relative hidden md:block">
            <div className="absolute inset-0 flex flex-col items-center justify-center text-primary-foreground p-8">
              <BookOpen className="h-24 w-24 mb-6 opacity-90" />
              <h2 className="text-3xl font-bold text-center mb-2">
                LMS Kampus
              </h2>
              <p className="text-lg text-center opacity-80 max-w-xs">
                Platform pembelajaran terpadu untuk mahasiswa dan dosen
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center text-xs">
        Dengan melanjutkan, Anda menyetujui <a href="#">Syarat Layanan</a> dan{" "}
        <a href="#">Kebijakan Privasi</a> kami.
      </FieldDescription>
    </div>
  );
}
