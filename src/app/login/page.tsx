"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError("Email dan password wajib diisi");
      setLoading(false);
      return;
    }

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem, silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-900 text-slate-100">
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />
      <div className="absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo / Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/35 mb-3">
            <Heart className="h-6 w-6 text-white fill-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Undangan Admin</h2>
          <p className="text-sm text-slate-400">Masuk untuk mengelola 14+ modul undangan digital</p>
        </div>

        {/* Card */}
        <Card className="border-slate-800 bg-slate-950/65 backdrop-blur-xl text-slate-100 shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl text-center text-slate-100">Selamat Datang Kembali</CardTitle>
            <CardDescription className="text-slate-400 text-center">
              Masukkan kredensial admin Anda untuk login
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-center gap-2.5 bg-rose-500/10 border border-rose-500/35 text-rose-200 text-sm p-3.5 rounded-xl animate-shake">
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Demo Mode Info */}
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-3.5 text-xs text-slate-300">
                <span className="font-semibold text-violet-400 block mb-1">Catatan Uji Coba:</span>
                Jika database offline, Anda akan secara otomatis masuk ke panel demo. Gunakan email <code className="text-indigo-300 font-mono">admin@wedding.com</code> & password <code className="text-indigo-300 font-mono">admin123</code>.
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-violet-500"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Password</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-violet-500"
                    disabled={loading}
                    required
                  />
                </div>
              </div>
            </CardContent>
            
            <CardFooter>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium py-2.5 rounded-xl shadow-lg shadow-indigo-600/15"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <span>Masuk</span>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
