import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import MarketplaceSearch from "@/components/marketplace-search";
import { NIGERIAN_CITIES, NIGERIAN_STATES } from "@/lib/nigerian-locations";

export const dynamic = "force-dynamic";
export const metadata = { title: "Search products | Supah Store" };

type SearchParams = { q?: string; state?: string; city?: string; area?: string; category?: string };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().replace(/[,%()]/g, " ").replace(/\s+/g, " ").slice(0, 120);
  const state = (params.state ?? "").trim().slice(0, 100);
  const city = (params.city ?? "").trim().slice(0, 100);\n  const area = (params.area ?? "").trim().replace(/[,%()]/g, " ").replace(/\\s+/g, " ").slice(0, 120);\n  const category = (params.category ?? "").trim().toLowerCase().slice(0, 80);
  const supabase = await createClient();

  const categoryResult = category ? await supabase.from("categories").select("id").eq("slug", category).eq("is_active", true).maybeSingle() : { data: null, error: null };\n  const [{ data: locations }, productsResult] = await Promise.all([
    supabase.from("stores").select("state, city").eq("status", "approved"),
    (async () => {
      let query = supabase.from("products")
        .select("id, name, slug, description, price, compare_at_price, product_images(image_url, sort_order), stores!inner(store_name, slug, state, city, status)")
        .eq("availability", "available")
        .eq("stores.status", "approved")
        .order("created_at", { ascending: false })
        .limit(60);
      if (q) query = query.or("name.ilike.%"+q+"%,description.ilike.%"+q+"%");
      if (state) query = query.eq("stores.state", state);
      if (city) query = query.eq("stores.city", city);\n      if (area) query = query.ilike("stores.address", "%" + area + "%");\n      if (category && categoryResult.data?.id) query = query.eq("category_id", categoryResult.data.id);
      return query;
    })(),
  ]);

  const states = NIGERIAN_STATES;
  const locationPairs = [...NIGERIAN_CITIES, ...(locations ?? []).filter((item) => item.state && item.city)];
  const products = productsResult.data ?? [];

  return <main className="min-h-screen bg-[#f7f9f6]">
    <header className="border-b border-[var(--line)] bg-white"><div className="container flex min-h-[72px] items-center justify-between gap-4"><Link href="/" className="text-xl font-black">supah<span className="text-[var(--brand)]">store</span></Link><Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]"><ArrowLeft size={16}/> Home</Link></div></header>
    <div className="container py-10">
      <p className="eyebrow">FIND WHAT YOU NEED</p><h1 className="mt-2 text-3xl font-black">Search the marketplace</h1><p className="muted mt-2">Find products by name, state, city, and neighbourhood.</p>
      <div className="mt-6"><MarketplaceSearch states={states} locations={locationPairs} initialQuery={q} initialState={state} initialCity={city} initialArea={area}/></div>
      <div className="mt-9 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-black">{q ? 'Results for "' + q + '"' : "Available products"}</h2><p className="muted mt-1 text-sm">{[area, city, state].filter(Boolean).join(", ") || "All locations"} · {products.length} results shown</p></div></div>
      {productsResult.error ? <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Search failed: {productsResult.error.message}</p> : products.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white p-10 text-center"><Search className="mx-auto text-slate-400" size={28}/><p className="mt-3 font-bold">No matching products found</p><p className="muted mt-1 text-sm">Try another item or choose a different location.</p></div> : <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const store = Array.isArray(product.stores) ? product.stores[0] : product.stores;
          const photo = (product.product_images ?? []).sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url;
          return <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
            <Link href={"/store/" + store.slug} className="block">{photo ? <img src={photo} alt={product.name} className="h-52 w-full bg-[#eef2eb] object-cover"/> : <div className="grid h-52 place-items-center bg-[#eef2eb] text-sm text-slate-400">No product photo</div>}</Link>
            <div className="p-5"><h3 className="text-lg font-extrabold">{product.name}</h3>{product.description && <p className="muted mt-2 line-clamp-2 text-sm">{product.description}</p>}<p className="mt-3 text-lg font-black text-[var(--brand)]">₦{Number(product.price).toLocaleString("en-NG")}</p><Link href={"/store/" + store.slug} className="mt-3 block text-sm font-bold text-[var(--brand)]">{store.store_name} · {store.city}, {store.state}</Link></div>
          </article>;
        })}
      </div>}
    </div>
  </main>;
}
