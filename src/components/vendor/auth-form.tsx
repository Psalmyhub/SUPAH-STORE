"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "register" | "login";

export function VendorAuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const email = String(form.get("email") || "").trim().toLowerCase();
      const password = String(form.get("password") || "");
      const supabase = createClient();

      if (mode === "register") {
        const fullName = String(form.get("fullName") || "").trim();
        const phone = String(form.get("phone") || "").trim();
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/vendor/application`,
          },
        });
        if (authError) throw authError;

        if (!data.session) {
          setNotice("Account created. We’ve sent you a confirmation email. Open the link in that email to confirm your address and continue your application. If you don’t see it, check your spam folder.");
        } else {
          router.push("/vendor/application");
          router.refresh();
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.push("/vendor/application");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="space-y-4">
    {mode === "register" && <>
      <label className="block text-sm font-semibold">Full name<input name="fullName" required autoComplete="name" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
      <label className="block text-sm font-semibold">WhatsApp / phone number<input name="phone" required autoComplete="tel" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
    </>}
    <label className="block text-sm font-semibold">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/></label>
    <label className="block text-sm font-semibold">Password<input name="password" type="password" required minLength={8} autoComplete={mode === "register" ? "new-password" : "current-password"} className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--brand)]"/>{mode === "register" && <span className="mt-1 block text-xs font-normal text-slate-500">Use at least 8 characters.</span>}</label>
    {mode === "login" && <div className="text-right"><Link href="/vendor/forgot-password" className="text-sm font-semibold text-[var(--brand)] hover:underline">Forgot password?</Link></div>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-[var(--brand)] px-5 py-3.5 font-bold text-white transition hover:bg-[var(--brand-dark)] disabled:opacity-60">{busy ? "Please wait…" : mode === "register" ? "Create vendor account" : "Sign in"}</button>
    <p className="text-center text-sm text-slate-600">{mode === "register" ? "Already registered?" : "New to Supah Store?"} <Link className="font-bold text-[var(--brand)]" href={mode === "register" ? "/vendor/login" : "/vendor/register"}>{mode === "register" ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
