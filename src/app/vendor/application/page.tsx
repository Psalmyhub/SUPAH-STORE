import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "Vendor application" };
export default async function VendorApplicationPage() {
  let user = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch { redirect("/vendor/login"); }
  if (!user) redirect("/vendor/login");
  const supabase = await createClient();
  const { data: store } = await supabase.from("stores").select("store_name, status, rejection_reason").eq("owner_id", user.id).maybeSingle();
  if (!store) {
    return <main className="min-h-screen bg-[#f0f6ef] px-5 py-12"><section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
      <p className="eyebrow">YOUR VENDOR ACCOUNT</p><h1 className="mt-3 text-3xl font-black">Let’s set up your store</h1>
      <p className="muted mt-3 leading-7">Your account is ready. The next step is to submit your business name, WhatsApp contact and location for administrator review.</p>
      <div className="mt-6 rounded-2xl bg-[#f0f6ef] p-5 text-sm leading-6">The business application form is the next feature being implemented. Product uploads stay locked until an administrator approves your store.</div>
      <Link href="/" className="mt-6 inline-block font-bold text-[var(--brand)]">Back to marketplace →</Link>
    </section></main>;
  }
  const statusText = store.status === "approved" ? "Your store is approved." : store.status === "rejected" ? "Your application needs changes." : store.status === "suspended" ? "Your store is currently suspended." : "Your application is awaiting review.";
  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-12"><section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
    <p className="eyebrow">APPLICATION STATUS</p><h1 className="mt-3 text-3xl font-black">{store.store_name}</h1>
    <p className="mt-5 rounded-xl bg-[#f0f6ef] p-4 font-semibold text-[var(--brand)]">{statusText}</p>
    {store.rejection_reason && <p className="mt-4 text-sm text-slate-600">Admin feedback: {store.rejection_reason}</p>}
    <p className="muted mt-5 text-sm">Store status: {store.status}</p><Link href="/" className="mt-6 inline-block font-bold text-[var(--brand)]">Back to marketplace →</Link>
  </section></main>;
}