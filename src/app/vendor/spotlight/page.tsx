import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { submitSpotlightProduct } from "./actions";

export const dynamic = "force-dynamic";
type SearchParams = { submitted?: string; error?: string };

export default async function VendorSpotlightPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");

  const [{ data: store }, { data: products, error: productsError }] = await Promise.all([
    supabase.from("stores").select("id,store_name,status,premium_until").eq("owner_id", user.id).maybeSingle(),
    supabase.from("products").select("id,name,price,availability,product_images(image_url,sort_order),stores!inner(owner_id,status)")
      .eq("stores.owner_id", user.id).eq("stores.status", "approved").eq("availability", "available")
      .order("created_at", { ascending: false }),
  ]);

  const premiumActive = Boolean(store?.premium_until && new Date(store.premium_until).getTime() > Date.now());
  const nextEligible = store?.id ? await supabase.from("premium_spotlight_submissions")
    .select("created_at").eq("store_id", store.id).order("created_at", { ascending: false }).limit(1).maybeSingle() : { data: null };
  const nextDate = nextEligible.data?.created_at ? new Date(new Date(nextEligible.data.created_at).getTime() + 7 * 24 * 60 * 60 * 1000) : null;
  const stillCoolingDown = Boolean(nextDate && nextDate.getTime() > Date.now());

  return <main className="min-h-screen bg-[#f7f9f6]">
    <header className="border-b border-[var(--line)] bg-white"><div className="container flex min-h-[72px] items-center justify-between gap-4"><Link href="/" className="text-xl font-black">supah<span className="text-[var(--brand)]">store</span></Link><Link href="/vendor/products" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]"><ArrowLeft size={16}/> My products</Link></div></header>
    <div className="container max-w-3xl py-10">
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff4dc] text-[#9a650c]"><Sparkles size={24}/></span>
        <p className="eyebrow mt-5">SUPAH PREMIUM</p><h1 className="mt-2 text-3xl font-black">Submit a Spotlight story</h1>
        <p className="muted mt-3 text-sm leading-6">Choose one of your published products. Once submitted, it appears in Premium Spotlight for 24 hours. You can submit again after seven days.</p>
        {params.submitted === "1" && <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">Your product has been added to Premium Spotlight for 24 hours.</p>}
        {params.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{params.error}</p>}
        {!store || store.status !== "approved" ? <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Your store must be approved before you can use Premium Spotlight.</p>
          : !premiumActive ? <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Premium Spotlight is reserved for vendors with an active Premium subscription. Payment activation will be connected in the later Premium payment phase.</p>
          : stillCoolingDown ? <p className="mt-6 rounded-xl bg-[#edf5ed] p-4 text-sm text-[#205a38]">Your next submission is available from {nextDate?.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}.</p>
          : productsError ? <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">We could not load your published products: {productsError.message}</p>
          : !products?.length ? <p className="mt-6 rounded-xl bg-[#f7f9f6] p-4 text-sm text-slate-600">Publish an available product first. Only your published products can be featured.</p>
          : <form action={submitSpotlightProduct} className="mt-6 space-y-4">
            <label className="block text-sm font-bold">Choose a product
              <select name="product_id" required className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white p-3 text-sm">
                <option value="">Select one of your products</option>
                {products.map((product) => <option key={product.id} value={product.id}>{product.name} — ₦{Number(product.price).toLocaleString("en-NG")}</option>)}
              </select>
            </label>
            <button className="w-full rounded-xl bg-[var(--brand)] px-5 py-3.5 text-sm font-extrabold text-white hover:bg-[var(--brand-dark)]">Publish 24-hour spotlight</button>
          </form>}
        <p className="muted mt-6 text-xs leading-5">Your selected product must remain published and available. Each vendor has one successful submission per rolling seven-day period.</p>
      </div>
    </div>
  </main>;
}
