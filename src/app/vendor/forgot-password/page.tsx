"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/vendor/reset-password`,
      });
      if (resetError) throw resetError;
      setNotice("If an account exists for that email address, a password-reset link has been sent. Check your inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send the reset email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-10">
    <div className="mx-auto max-w-[480px]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"><Store size={20}/></span>supah<span className="text-[var(--brand)]">store</span></Link>
      <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Forgot your password?</h1>
        <p className="muted mt-3 text-sm leading-6">Enter the email address you used to register. We’ll send you a secure link to choose a new password.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">Email address<input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[var(--brand)] px-5 py-3.5 font-bold text-white disabled:opacity-60">{busy ? "Sending…" : "Send password reset link"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600"><Link href="/vendor/login" className="font-bold text-[var(--brand)]">Back to sign in</Link></p>
      </section>
    </div>
  </main>;
}
