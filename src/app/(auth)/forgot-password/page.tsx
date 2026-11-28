"use client";

import Link from "next/link";
import { useState } from "react";

import { BrandMark } from "@/components/layout/brand";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: resetError } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message ?? "Unable to send reset link");
      return;
    }
    setSent(true);
  }

  return (
    <div className="grid min-h-[calc(100vh-72px)] bg-[#F8F6F2] lg:grid-cols-2">
      <div className="relative hidden min-h-[560px] lg:block">
        <div className="absolute inset-0 bg-[#141414]" />
        <div className="absolute inset-0 flex items-center justify-center p-16">
          <p className="max-w-sm font-heading text-5xl leading-[0.95] text-[#F8F6F2]">A quieter approach to luxury.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center">
            <div className="bg-[#141414] px-6 py-5">
              <BrandMark variant="stacked" onDark className="h-36 w-36" />
            </div>
          </div>
          <h1 className="font-heading text-5xl leading-none text-[#141414]">Reset Password</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#6E6A65]">
            Enter your email and we&apos;ll send you a link to choose a new password.
          </p>

          {sent ? (
            <div className="mt-10 border border-[#E5E0D8] bg-white p-6">
              <p className="text-sm text-[#141414]">If an account exists for {email}, a reset link is on its way.</p>
              <p className="mt-3 text-xs leading-relaxed text-[#6E6A65]">
                Without an email provider configured, development links are printed in the server console.
              </p>
              <Link href="/sign-in" className="mt-5 inline-block text-[11px] uppercase tracking-[0.12em] text-[#141414] underline underline-offset-4 decoration-[#A68A64]/60">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-12 space-y-8">
              <label className="block">
                <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Email Address</span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full border-b border-[#E5E0D8] bg-transparent py-3 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]"
                />
              </label>
              {error ? <p className="text-sm text-red-700">{error}</p> : null}
              <div className="space-y-4 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full border border-[#141414] bg-[#141414] px-6 py-3.5 text-[11px] uppercase tracking-[0.12em] text-white transition hover:bg-transparent hover:text-[#141414] disabled:opacity-40"
                >
                  {loading ? "Sending..." : "Send reset link"}
                </button>
                <Link href="/sign-in" className="block w-full border border-[#E5E0D8] px-6 py-3.5 text-center text-[11px] uppercase tracking-[0.12em] text-[#141414] transition hover:border-[#141414]">
                  Back to sign in
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
