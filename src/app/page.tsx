import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MarketplaceSearch from "@/components/marketplace-search";
import PremiumSpotlight from "@/components/premium-spotlight";
import CategoryChips from "@/components/category-chips";
import LatestProductFeed from "@/components/latest-product-feed";
import { NIGERIAN_CITIES, NIGERIAN_STATES } from "@/lib/nigerian-locations";

export const dynamic = "force-dynamic";

type SearchParams = { category?: string };

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const selectedCategory = (params.category ?? "").trim().toLowerCase().slice(0, 80);
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [{ data: locations }, { data: categories }, { data: spotlights }] = await Promise.all([
    supabase.from("stores").select("state, city, local_area").eq("status", "approved"),
    supabase.from("categories").select("id, name, slug").eq("is_active", true).order("name"),
    supabase.from("premium_spotlight_submissions")
      .select("id, starts_at, ends_at, products!inner(name, slug, description, price, product_images(image_url, sort_order), stores!inner(store_name, slug, state, city, whatsapp_number, status, premium_until))")
      .lte("starts_at", now).gt("ends_at", now).order("created_at", { ascending: false }).limit(40)
  ]);

  const category = selectedCategory ? (categories ?? []).find((item) => item.slug === selectedCategory) : null;
  let productQuery = supabase.from("products")
    .select("id, name, slug, description, price, compare_at_price, category_id, created_at, product_images(image_url, sort_order), stores!inner(store_name, slug, state, city, status)")
    .eq("availability", "available")
    .eq("stores.status", "approved")
    .order("created_at", { ascending: false })
    .limit(48);
  if (category) productQuery = productQuery.eq("category_id", category.id);
  const { data: products, error: productsError } = await productQuery;

  const locationPairs = [...NIGERIAN_CITIES, ...(locations ?? []).filter((item) => item.state && item.city)];
  const activeSpotlights = (spotlights ?? []).filter((item) => {
    const product = Array.isArray(item.products) ? item.products[0] : item.products;
    const store = product && (Array.isArray(product.stores) ? product.stores[0] : product.stores);
    return store?.status === "approved" && store?.premium_until && new Date(store.premium_until).getTime() > Date.now();
  });

  return <main className="min-h-screen bg-[#f7f9f6]">
    <header className="border-b border-[var(--line)] bg-white">
      <div className="container flex min-h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="Supah Store home" className="text-[21px] font-black tracking-[-1px]">supah<span className="text-[var(--brand)]">store</span></Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 sm:flex"><Link href="/stores">Vendors</Link><Link href="/search">Explore products</Link></nav>
        <div className="flex items-center gap-3"><Link href="/vendor/login" className="hidden text-sm font-bold sm:block">Vendor login</Link><Link href="/vendor/register" className="rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white">Open a store</Link></div>
      </div>
    </header>

    <section className="bg-[#f0f6ef] py-8 sm:py-11">
      <div className="container">
        <p className="eyebrow">DISCOVER NIGERIAN BUSINESSES</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Find what you love, <span className="text-[var(--brand)]">close to home.</span></h1>
        <p className="muted mt-3 max-w-2xl">Search products by name, state, city and neighbourhood.</p>
        <div className="mt-6"><MarketplaceSearch states={NIGERIAN_STATES} locations={locationPairs} compact /></div>
      </div>
    </section>

    <CategoryChips categories={categories ?? []} selected={selectedCategory} />

    <section className="container pb-8">
      <PremiumSpotlight submissions={activeSpotlights ?? []} />
    </section>

    <LatestProductFeed products={products ?? []} categories={categories ?? []} selectedCategory={selectedCategory} error={productsError?.message ?? null} />

    <footer className="border-t border-[var(--line)] bg-white py-8">
      <div className="container flex flex-wrap items-center justify-between gap-4">
        <p className="font-black">supah<span className="text-[var(--brand)]">store</span></p>
        <div className="flex gap-5 text-xs font-semibold text-slate-500"><Link href="/stores">Vendors</Link><Link href="/vendor/register">Become a vendor</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link></div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} Supah Store</p>
      </div>
    </footer>
  </main>;
}
