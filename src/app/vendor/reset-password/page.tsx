"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    createClient().auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError || !data.session) {
        setError("This reset link is invalid or has expired. Please request a new password-reset email.");
      } else {
        setReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setNotice("Your password has been updated. Redirecting you to sign in…");
      window.setTimeout(() => router.replace("/vendor/login"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not update your password. Please request a new reset link.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-10">
    <div className="mx-auto max-w-[480px]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"><Store size={20}/></span>supah<span className="text-[var(--brand)]">store</span></Link>
      <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Choose a new password</h1>
        <p className="muted mt-3 text-sm leading-6">Create a new password for your Supah Store account.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
          <label className="block text-sm font-semibold">Confirm new password<input type="password" required minLength={8} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
          <button disabled={busy || !ready} className="w-full rounded-xl bg-[var(--brand)] px-5 py-3.5 font-bold text-white disabled:opacity-60">{busy ? "Updating…" : "Update password"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600"><Link href="/vendor/login" className="font-bold text-[var(--brand)]">Back to sign in</Link></p>
      </section>
    </div>
  </main>;
}
