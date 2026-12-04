"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BrandMark } from "@/components/layout/brand";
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
    <div className="grid min-h-[calc(100dvh-72px)] bg-[#F8F6F2] lg:h-[calc(100dvh-72px)] lg:grid-cols-2 lg:overflow-hidden">
      <div className="relative hidden lg:block">
        <Image src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=80" alt="Editorial fashion portrait" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-[#141414]/15" />
        <div className="absolute bottom-10 left-10 max-w-sm text-[#F8F6F2]">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#F8F6F2]/75">The Atelier</p>
          <h2 className="mt-3 font-heading text-4xl leading-[0.95] xl:text-5xl">A quieter approach to luxury.</h2>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-10 sm:px-10 lg:py-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex justify-center">
            <div className="bg-[#141414] px-5 py-4">
              <BrandMark variant="stacked" onDark className="h-24 w-24 sm:h-28 sm:w-28" />
            </div>
          </div>

          <div className="text-center">
            <h1 className="font-heading text-4xl leading-none text-[#141414] sm:text-[44px]">Sign In</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6E6A65]">Access your account, wishlist, and orders with ease.</p>
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Email Address</span>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className="w-full border-b border-[#E5E0D8] bg-transparent py-2.5 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]" />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Password</span>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" className="w-full border-b border-[#E5E0D8] bg-transparent py-2.5 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]" />
              <div className="mt-2 flex justify-end">
                <Link href="/forgot-password" className="text-xs text-[#6E6A65] underline underline-offset-4 decoration-[#A68A64]/60 transition hover:text-[#141414]">Forgot password?</Link>
              </div>
            </label>

            {error ? <p className="text-sm text-red-700">{error}</p> : null}

            <div className="space-y-3 pt-1">
              <button type="submit" disabled={loading} className="w-full border border-[#141414] bg-[#141414] px-6 py-3 text-[11px] uppercase tracking-[0.12em] text-white transition hover:bg-transparent hover:text-[#141414] disabled:opacity-40">
                {loading ? "Signing in..." : "Sign In"}
              </button>
              <Link href="/" className="block w-full border border-[#E5E0D8] px-6 py-3 text-center text-[11px] uppercase tracking-[0.12em] text-[#141414] transition hover:border-[#141414]">
                Continue as Guest
              </Link>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-[#6E6A65]">
            Don&apos;t have an account? <Link href="/sign-up" className="text-[#141414] underline underline-offset-4 decoration-[#A68A64]/60 transition hover:text-[#A68A64]">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
