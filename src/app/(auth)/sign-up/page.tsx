"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BrandMark } from "@/components/layout/brand";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: "/",
    });
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message ?? "Failed to sign up");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="grid min-h-[calc(100vh-72px)] bg-[#F8F6F2] lg:grid-cols-2">
      <div className="relative hidden min-h-[560px] lg:block">
        <Image src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=80" alt="Editorial fashion portrait" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-[#141414]/15" />
        <div className="absolute bottom-12 left-12 max-w-sm text-[#F8F6F2]">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#F8F6F2]/75">Join ShopSphere</p>
          <h2 className="mt-4 font-heading text-5xl leading-[0.95]">Considered style, thoughtfully chosen.</h2>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center">
            <div className="bg-[#141414] px-6 py-5">
              <BrandMark variant="stacked" onDark className="h-36 w-36" />
            </div>
          </div>
          <h1 className="font-heading text-5xl leading-none text-[#141414]">Create Account</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#6E6A65]">A refined shopping experience, made for you.</p>

          <form onSubmit={onSubmit} className="mt-12 space-y-8">
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Full Name</span>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" className="w-full border-b border-[#E5E0D8] bg-transparent py-3 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]" />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Email Address</span>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className="w-full border-b border-[#E5E0D8] bg-transparent py-3 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]" />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Password</span>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="Minimum 8 characters" className="w-full border-b border-[#E5E0D8] bg-transparent py-3 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]" />
            </label>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <div className="space-y-4 pt-2">
              <button type="submit" disabled={loading} className="w-full border border-[#141414] bg-[#141414] px-6 py-3.5 text-[11px] uppercase tracking-[0.12em] text-white transition hover:bg-transparent hover:text-[#141414] disabled:opacity-40">
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </div>
          </form>
          <p className="mt-8 text-sm text-[#6E6A65]">
            Already have an account? <Link href="/sign-in" className="text-[#141414] underline underline-offset-4 decoration-[#A68A64]/60">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
