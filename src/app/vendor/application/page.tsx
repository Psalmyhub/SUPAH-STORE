import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitBusinessApplication } from "./actions";
import { NIGERIAN_LOCATIONS } from "@/lib/nigerian-locations";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vendor business application" };

export default async function VendorApplicationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");
  const [{ data: store, error: storeError }, { data: categories }] = await Promise.all([
    supabase.from("stores").select("id, store_name, status, rejection_reason").eq("owner_id", user.id).maybeSingle(),
    supabase.from("categories").select("id, name").eq("is_active", true).order("name")
  ]);
  if (storeError) throw new Error("We couldn't load your vendor application. Please try again.");
  if (!store) {
    return <main className="min-h-screen bg-[#f0f6ef] px-5 py-12"><section className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm sm:p-10">
      <p className="eyebrow">BUSINESS REGISTRATION</p><h1 className="mt-3 text-3xl font-black">Apply for your Supah Store</h1>
      <p className="muted mt-3 leading-7">Tell us about your business. Our team will review your details and social pages before approving your store. You can upload products after approval.</p>
      <form action={submitBusinessApplication} className="mt-8 space-y-7">
        <section className="space-y-4"><h2 className="text-lg font-extrabold">Business details</h2>
          <label className="block text-sm font-semibold">Business / store name *<input name="store_name" required maxLength={100} placeholder="e.g. Boma Fashion Hub" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="block text-sm font-semibold">Business description<textarea name="description" rows={4} maxLength={2000} placeholder="What products do you sell?" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="block text-sm font-semibold">Business category<select name="category_id" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"><option value="">Choose a category (optional)</option>{(categories ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">State *<select name="state" required className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"><option value="">Choose state</option>{NIGERIAN_LOCATIONS.map((item)=><option key={item.state} value={item.state}>{item.state === "FCT" ? "Federal Capital Territory (FCT)" : item.state}</option>)}</select></label>
            <label className="block text-sm font-semibold">City / capital *<input name="city" required maxLength={100} placeholder="e.g. Port Harcourt" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          </div>
          <label className="block text-sm font-semibold">Local area / neighbourhood *<input name="local_area" required maxLength={120} placeholder="e.g. GRA, Rumuola, Woji, Lekki Phase 1" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/><span className="mt-1 block text-xs font-normal text-slate-500">This helps customers find your business within their preferred area.</span></label>
          <label className="block text-sm font-semibold">Business address (optional)<input name="address" maxLength={300} placeholder="Street / building details" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">WhatsApp number *<input name="whatsapp_number" required inputMode="tel" placeholder="2348012345678" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/><span className="mt-1 block text-xs font-normal text-slate-500">Include country code, e.g. 234 for Nigeria.</span></label>
            <label className="block text-sm font-semibold">Business phone (optional)<input name="phone_number" inputMode="tel" placeholder="2348012345678" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          </div>
        </section>
        <section className="space-y-4 border-t border-[var(--line)] pt-6"><div><h2 className="text-lg font-extrabold">Owner’s social media</h2><p className="muted mt-1 text-sm">Provide a personal or professional account that helps us identify the business owner.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Platform *<select name="owner_social_platform" required className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"><option value="">Choose platform</option>{["Instagram","Facebook","TikTok","X","YouTube","LinkedIn","Other"].map((item)=><option key={item} value={item}>{item}</option>)}</select></label>
            <label className="block text-sm font-semibold">Owner’s handle / username *<input name="owner_social_handle" required maxLength={100} placeholder="@yourusername" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          </div>
        </section>
        <section className="space-y-4 border-t border-[var(--line)] pt-6"><div><h2 className="text-lg font-extrabold">Business social pages</h2><p className="muted mt-1 text-sm">At least two different public business social media page links are required for verification.</p></div>
          <label className="block text-sm font-semibold">Business social page link 1 *<input name="social_page_url_1" type="url" required placeholder="https://instagram.com/yourbusiness" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="block text-sm font-semibold">Business social page link 2 *<input name="social_page_url_2" type="url" required placeholder="https://facebook.com/yourbusiness" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
        </section>
        <p className="rounded-xl bg-[#f0f6ef] p-4 text-sm leading-6 text-slate-600">Your application will be submitted as pending. You cannot publish products until an administrator approves your business.</p>
        <button type="submit" className="w-full rounded-xl bg-[var(--brand)] px-5 py-4 font-bold text-white hover:bg-[var(--brand-dark)]">Submit business application</button>
      </form>
      <Link href="/" className="mt-6 inline-block font-bold text-[var(--brand)]">Back to marketplace →</Link>
    </section></main>;
  }
  const { data: warnings, error: warningsError } = store.status === "approved" ? await supabase.from("vendor_warnings").select("id, message, created_at").eq("store_id", store.id).order("created_at", { ascending: false }) : { data: [], error: null };
  const statusText = store.status === "approved" ? "Your store is approved." : store.status === "rejected" ? "Your application needs changes." : store.status === "suspended" ? "Your store is currently suspended." : "Your application is awaiting review.";
  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-12"><section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
    <p className="eyebrow">APPLICATION STATUS</p><h1 className="mt-3 text-3xl font-black">{store.store_name}</h1><p className="mt-5 rounded-xl bg-[#f0f6ef] p-4 font-semibold text-[var(--brand)]">{statusText}</p>
    {store.rejection_reason && <p className="mt-4 text-sm text-slate-600">Admin feedback: {store.rejection_reason}</p>}
    <p className="muted mt-5 text-sm">Store status: {store.status}</p>
    {store.status === "approved" && <div className="mt-6 flex flex-wrap gap-3"><Link href="/vendor/products" className="inline-flex rounded-xl bg-[var(--brand)] px-5 py-3 font-bold text-white">Manage products / Post a product →</Link><Link href="/vendor/store/edit" className="inline-flex rounded-xl border border-[var(--line)] px-5 py-3 font-bold text-[var(--brand)]">Edit store</Link></div>}
    {store.status === "approved" && <section className="mt-8 border-t border-[var(--line)] pt-6"><h2 className="text-lg font-extrabold">Store moderation notices</h2>{warningsError ? <p className="mt-3 text-sm text-rose-700">Moderation notices could not be loaded.</p> : warnings?.length ? <div className="mt-3 space-y-3">{warnings.map((warning)=><article key={warning.id} className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm leading-6 text-amber-950">{warning.message}</p><p className="mt-2 text-xs text-amber-800">{new Date(warning.created_at).toLocaleString("en-NG")}</p></article>)}</div> : <p className="muted mt-2 text-sm">No moderation notices.</p>}</section>}
    <Link href="/" className="mt-6 inline-block font-bold text-[var(--brand)]">Back to marketplace →</Link>
  </section></main>;
}
