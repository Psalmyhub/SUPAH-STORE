import Link from "next/link";
import { Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import HomepageAdBanner from "@/components/homepage-ad-banner";
import PremiumSpotlight from "@/components/premium-spotlight";
import CategoryChips from "@/components/category-chips";
import LatestProductFeed from "@/components/latest-product-feed";
import MarketplaceSearch from "@/components/marketplace-search";
import { NIGERIAN_CITIES, NIGERIAN_STATES } from "@/lib/nigerian-locations";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: locations }, { data: ads }, { data: products }, { data: categories }, { data: spotlights }] = await Promise.all([
    supabase.from("stores").select("state, city").eq("status", "approved"),
    supabase.from("homepage_ads").select("id, title, description, media_url, media_type")
      .eq("is_active", true)
      .lte("starts_at", new Date().toISOString())
      .or("ends_at.is.null,ends_at.gt." + new Date().toISOString())
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("products").select("id, name, slug, description, price, compare_at_price, category_id, created_at, product_images(image_url, sort_order), stores!inner(id, store_name, slug, state, city, status)")
      .eq("availability", "available").eq("stores.status", "approved").order("created_at", { ascending: false }).limit(48),
    supabase.from("categories").select("id,name,slug").eq("is_active", true).order("name"),
    supabase.from("premium_spotlight_submissions").select("id,starts_at,ends_at,products!inner(name,slug,description,price,product_images(image_url,sort_order),stores!inner(store_name,slug,state,city,whatsapp_number,status,premium_until))").lte("starts_at", new Date().toISOString()).gt("ends_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(30)
  ]);
  const states = NIGERIAN_STATES;
  const locationPairs = [...NIGERIAN_CITIES, ...(locations ?? []).filter((item) => item.state && item.city)];
  const activeSpotlights = (spotlights ?? []).filter((item) => {
    const product = Array.isArray(item.products) ? item.products[0] : item.products;
    const store = product && (Array.isArray(product.stores) ? product.stores[0] : product.stores);
    return store?.status === "approved" && store?.premium_until && new Date(store.premium_until).getTime() > Date.now();
  });
  return <main>
    <header className="border-b border-[var(--line)] bg-white"><div className="container flex h-[72px] items-center justify-between gap-4"><Link href="/" className="text-[21px] font-black tracking-[-1px]">supah<span className="text-[var(--brand)]">store</span></Link><nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 sm:flex"><Link href="/stores">Vendors</Link><Link href="/search">Explore products</Link></nav><div className="flex items-center gap-3"><Link href="/vendor/login" className="hidden text-sm font-bold sm:block">Vendor login</Link><Link href="/vendor/register" className="rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white">Open a store</Link></div></div></header>
    <section className="bg-[#f0f6ef] py-9 sm:py-12"><div className="container"><p className="eyebrow">DISCOVER NIGERIAN BUSINESSES</p><h1 className="mt-2 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Find what you love, <span className="text-[var(--brand)]">close to home.</span></h1><p className="muted mt-3 max-w-2xl">Search products by name, state, city and neighbourhood.</p><div className="mt-6"><MarketplaceSearch states={states} locations={locationPairs} compact/></div></div></section>
    <CategoryChips/>
    <section className="container pb-8"><PremiumSpotlight submissions={activeSpotlights ?? []}/></section>
    <div className="container pb-8"><HomepageAdBanner ads={ads ?? []}/></div>
    <LatestProductFeed products={products ?? []} categories={categories ?? []}/>
    <footer className="border-t border-[var(--line)] bg-white py-8"><div className="container flex flex-wrap items-center justify-between gap-4"><p className="font-black">supah<span className="text-[var(--brand)]">store</span></p><div className="flex gap-5 text-xs font-semibold text-slate-500"><Link href="/stores">Vendors</Link><Link href="/vendor/register">Become a vendor</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} Supah Store</p></div></footer>  </main>;
}