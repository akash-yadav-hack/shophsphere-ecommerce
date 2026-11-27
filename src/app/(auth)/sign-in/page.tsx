"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/",
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message ?? "Failed to sign in");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-[75vh] w-full max-w-md items-center px-4 py-14">
      <Card className="w-full border-[#DED7CB] bg-white shadow-none">
        <CardHeader className="space-y-2 pb-2 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#78816B]">Welcome Back</p>
          <CardTitle className="font-heading text-4xl font-semibold tracking-tight text-[#29251F]">Sign in</CardTitle>
          <CardDescription className="text-[#625F59]">Access your account, wishlist, and orders.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11 border-[#DED7CB] bg-[#F5F1E9]/40" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-11 border-[#DED7CB] bg-[#F5F1E9]/40" />
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="h-11 w-full rounded-full bg-[#29251F] text-white hover:bg-[#29251F]/90" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-[#625F59]">
            Don&apos;t have an account? <Link href="/sign-up" className="font-medium text-[#29251F] underline underline-offset-4">Sign up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
