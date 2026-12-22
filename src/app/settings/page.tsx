import Link from "next/link";
import { CreditCard, ChevronRight, ShieldCheck, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ThemeToggle from "@/components/theme-toggle";
export const dynamic="force-dynamic";
export const metadata={title:"Settings"};
export default async function SettingsPage(){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
 return <main className="min-h-screen bg-[#f7f9f6]"><header className="border-b border-[var(--line)] bg-white"><div className="container flex min-h-[72px] items-center justify-between"><Link href="/" className="text-xl font-black">supah<span className="text-[var(--brand)]">store</span></Link><Link href="/" className="text-sm font-bold text-[var(--brand)]">Home</Link></div></header>
 <div className="container max-w-3xl py-10"><p className="eyebrow">PREFERENCES & ACCOUNT</p><h1 className="mt-2 text-3xl font-black">Settings</h1><p className="muted mt-2 text-sm">Manage your Supah Store experience.</p>
  <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7"><h2 className="mb-4 text-lg font-extrabold">Appearance</h2><ThemeToggle/></section>
  <section className="mt-5 rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold">Premium membership</h2><p className="muted mt-2 text-sm leading-6">Explore upcoming premium tools and membership benefits for customers and vendors.</p><Link href="/settings/premium" className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--line)] p-4 hover:border-[var(--brand)]"><span className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ed] text-[var(--brand)]"><CreditCard size={20}/></span><span><span className="block font-bold">Premium plans & payments</span><span className="mt-1 block text-xs text-slate-500">Membership details and payment availability</span></span></span><ChevronRight size={18}/></Link></section>
  <section className="mt-5 rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold">Account</h2>{user?<div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#f7f9f6] p-4"><UserRound size={20} className="text-[var(--brand)]"/><div className="min-w-0"><p className="text-sm font-bold">Signed in</p><p className="truncate text-xs text-slate-500">{user.email}</p></div></div>:<div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#f7f9f6] p-4"><ShieldCheck size={20} className="text-[var(--brand)]"/><p className="text-sm text-slate-600">You are browsing as a guest.</p></div>}<Link href={user?"/vendor/application":"/vendor/login"} className="mt-4 inline-flex text-sm font-bold text-[var(--brand)]">{user?"Manage vendor account":"Sign in or create an account"} →</Link></section>
 </div></main>;
}
