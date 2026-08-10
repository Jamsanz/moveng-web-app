"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Logo } from "@/components/shared/logo";
import Image from "next/image";

type LoginMode = "email" | "phone";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [mode, setMode] = useState<LoginMode>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ identifier: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.identifier.trim() || !form.password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ accessToken: string; refreshToken: string }>("/auth/login", {
        identifier: form.identifier,
        password: form.password,
      });
      await login(res.data.accessToken, res.data.refreshToken);
      router.push("/app");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-border/50 shadow-xl shadow-primary/5 py-6">
      <CardHeader className="text-center space-y-2 pb-6">
        <div className="mx-auto">
          <Image
            src="/logo.png"
            alt="MoveNG Logo"
            width={48}
            height={48}
            className="rounded-xl"
          />
        </div>
        <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
        <CardDescription>Sign in to your MoveNG account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Login mode toggle */}
          <div className="flex bg-muted rounded-lg p-1">
            <button
              type="button"
              onClick={() => { setMode("email"); setForm({ ...form, identifier: "" }); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${mode === "email"
                ? "bg-card text-foreground shadow-sm dark:bg-[#334155] dark:text-white"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <Mail className="w-4 h-4" />
              Email
            </button>
            <button
              type="button"
              onClick={() => { setMode("phone"); setForm({ ...form, identifier: "" }); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${mode === "phone"
                ? "bg-card text-foreground shadow-sm dark:bg-[#334155] dark:text-white"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <Phone className="w-4 h-4" />
              Phone
            </button>
          </div>

          {/* Identifier input */}
          <div className="space-y-2">
            <Label htmlFor="login-identifier">
              {mode === "email" ? "Email Address" : "Phone Number"}
            </Label>
            <Input
              id="login-identifier"
              type={mode === "email" ? "email" : "tel"}
              placeholder={mode === "email" ? "you@example.com" : "080XXXXXXXX"}
              value={form.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
              className="h-11"
              autoComplete={mode === "email" ? "email" : "tel"}
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Password</Label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-primary hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="h-11 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive font-medium">{error}</p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full h-11 font-semibold cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="text-primary font-semibold hover:underline">
            Sign Up
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
