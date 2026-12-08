import Link from "next/link";
import { Store } from "lucide-react";
import { VendorAuthForm } from "@/components/vendor/auth-form";
export const metadata = { title: "Vendor login" };
export default function VendorLoginPage() {
  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-10">
    <div className="mx-auto max-w-[480px]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"><Store size={20}/></span>supah<span className="text-[var(--brand)]">store</span></Link>
      <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
        <p className="eyebrow">WELCOME BACK</p><h1 className="mt-3 text-3xl font-black tracking-tight">Vendor sign in</h1>
        <p className="muted mt-3 text-sm leading-6">Sign in to continue your store application or manage your approved store.</p>
        <div className="mt-7"><VendorAuthForm mode="login"/></div>
      </section>
    </div>
  </main>;
}