import Link from "next/link";
import { ArrowRight, Store, ShieldCheck, MessageCircle, Smartphone, Shirt, House, Sparkles, Watch, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import HomepageAdBanner from "@/components/homepage-ad-banner";
import MarketplaceSearch from "@/components/marketplace-search";
import { NIGERIAN_CITIES, NIGERIAN_STATES } from "@/lib/nigerian-locations";

const categories = [
  { name: "Electronics", detail: "Gadgets & accessories", icon: Smartphone },
  { name: "Fashion", detail: "Clothing & footwear", icon: Shirt },
  { name: "Home & Living", detail: "Decor & essentials", icon: House },
  { name: "Beauty", detail: "Care & cosmetics", icon: Sparkles },
  { name: "Watches", detail: "Timepieces & more", icon: Watch },
  { name: "Other products", detail: "Explore everything", icon: Package }
];
const benefits = [
  { icon: Store, title: "Real local businesses", text: "Discover independent Nigerian stores and the products they have available." },
  { icon: MessageCircle, title: "Order on WhatsApp", text: "Talk directly with the seller to confirm availability, payment and delivery." },
  { icon: ShieldCheck, title: "Approved storefronts", text: "Every public store goes through an approval process before it is listed." }
];
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: locations }, { data: ads }, { data: products, error: productsError }] = await Promise.all([
    supabase.from("stores").select("state, city").eq("status", "approved"),
    supabase.from("homepage_ads").select("id, title, description, media_url, media_type")
      .eq("is_active", true)
      .lte("starts_at", new Date().toISOString())
      .or("ends_at.is.null,ends_at.gt." + new Date().toISOString())
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("products").select("id, name, slug, description, price, compare_at_price, created_at, product_images(image_url, sort_order), stores!inner(id, store_name, slug, state, city, status)")
      .eq("availability", "available").eq("stores.status", "approved").order("created_at", { ascending: false }).limit(48)
  ]);
  const states = NIGERIAN_STATES;
  const locationPairs = [...NIGERIAN_CITIES, ...(locations ?? []).filter((item) => item.state && item.city)];
  return <main>
    <header className="border-b border-[var(--line)] bg-white">
      <div className="container flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Supah Store home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"><Store size={21}/></span>
          <span className="text-[21px] font-black tracking-[-1px]">supah<span className="text-[var(--brand)]">store</span></span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          <Link href="/stores" className="hover:text-[var(--brand)]">Explore stores</Link>
          <a href="#categories" className="hover:text-[var(--brand)]">Categories</a>
          <a href="#how-it-works" className="hover:text-[var(--brand)]">How it works</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/vendor/login" className="hidden text-sm font-bold text-slate-700 sm:block">Vendor login</Link>
          <Link href="/vendor/register" className="rounded-full bg-[var(--brand)] px-5 py-3 text-sm font-bold text-white hover:bg-[var(--brand-dark)]">Open a store</Link>
        </div>
      </div>
    </header>
    <div className="container pt-7"><HomepageAdBanner ads={ads ?? []} /></div>
    <section className="container py-12" aria-labelledby="latest-products-heading">\n      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">FRESH FROM OUR VENDORS</p><h2 id="latest-products-heading" className="section-title mt-2">Latest products</h2><p className="muted mt-2">New listings from approved Nigerian businesses.</p></div><Link href="/search" className="text-sm font-bold text-[var(--brand)]">Explore all products <ArrowRight size={16} className="inline"/></Link></div>\n      {productsError ? <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Products could not be loaded: {productsError.message}</p> : !products?.length ? <p className="muted mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white p-10 text-center text-sm">New vendor products will appear here as soon as they are published.</p> : <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => { const store = Array.isArray(product.stores) ? product.stores[0] : product.stores; const photo = (product.product_images ?? []).sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url; return <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm"><Link href={"/store/"+store.slug} className="block">{photo ? <img src={photo} alt={product.name} className="h-52 w-full bg-[#eef2eb] object-cover"/> : <div className="grid h-52 place-items-center bg-[#eef2eb] text-sm text-slate-400">No product photo</div>}</Link><div className="p-4"><p className="text-xs font-semibold text-slate-500">{store.store_name} · {store.city}, {store.state}</p><h3 className="mt-2 line-clamp-2 font-extrabold">{product.name}</h3>{product.description && <p className="muted mt-2 line-clamp-2 text-sm">{product.description}</p>}<p className="mt-3 text-lg font-black text-[var(--brand)]">₦{Number(product.price).toLocaleString("en-NG")}</p><Link href={"/store/"+store.slug} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--brand)]">View product <ArrowRight size={14}/></Link></div></article>;})}</div>}\n    </section>\n    <section className="overflow-hidden bg-[#f0f6ef]">
      <div className="container grid min-h-[570px] items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-20">
        <div>
          <div className="mb-7"><MarketplaceSearch states={states} locations={locationPairs} compact /></div>
          <h1 className="max-w-[650px] text-[clamp(44px,6vw,72px)] font-black leading-[.99] tracking-[-.065em] text-[#17251c]">Your next great find is <span className="text-[var(--brand)]">closer than you think.</span></h1>
          <p className="mt-7 max-w-[510px] text-lg leading-8 text-[#59665d]">Discover products from businesses across Nigeria. Find a store you love and order directly from the people behind it.</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#657168]"><span>✓ Browse without an account</span><span>✓ Chat with sellers directly</span><span>✓ Prices in naira</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[500px]">
          <div className="absolute -left-8 top-8 h-28 w-28 rounded-full bg-[#dcebdc]"/>
          <div className="absolute -right-4 bottom-2 h-36 w-36 rounded-full bg-[#e5e7c9]"/>
          <div className="relative rounded-[34px] border border-white bg-white p-4 shadow-[0_30px_80px_rgba(30,65,42,.13)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-2 pb-4"><div><p className="text-xs font-bold text-[var(--brand)]">SUPAH FINDS</p><p className="mt-1 text-lg font-extrabold">Picked for you</p></div><span className="rounded-full bg-[#edf5ed] px-3 py-1.5 text-[10px] font-bold text-[var(--brand)]">LOCAL STORES</span></div>
            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="rounded-2xl bg-[#f5eee4] p-4"><div className="grid h-32 place-items-center rounded-xl bg-[#eadbc8] text-5xl">🎧</div><p className="mt-3 text-sm font-bold">Everyday tech</p><p className="mt-1 text-xs text-slate-500">Gadgets & accessories</p></div>
              <div className="rounded-2xl bg-[#edf1e8] p-4"><div className="grid h-32 place-items-center rounded-xl bg-[#dce5d5] text-5xl">⌚</div><p className="mt-3 text-sm font-bold">Style essentials</p><p className="mt-1 text-xs text-slate-500">Find your next favourite</p></div>
              <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-[#f7f7f2] p-4"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#dcebdc] text-xl">💬</span><div className="flex-1"><p className="text-sm font-bold">Found something you love?</p><p className="mt-1 text-xs text-slate-500">Connect with the seller on WhatsApp.</p></div><ArrowRight size={19} className="text-[var(--brand)]"/></div>
            </div>
          </div>
          <div className="absolute -left-8 bottom-12 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl sm:flex"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#e5f2e7] text-[var(--brand)]"><MessageCircle size={19}/></span><div><p className="text-xs font-extrabold">Direct seller connection</p><p className="mt-1 text-[10px] text-slate-500">No complicated checkout</p></div></div>
        </div>
      </div>
    </section>
    <section id="categories" className="container py-20">
      <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">EXPLORE THE MARKETPLACE</p><h2 className="section-title mt-3">Browse by category</h2><p className="muted mt-3">A good find is just a few clicks away.</p></div><Link href="/categories" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]">All categories <ArrowRight size={17}/></Link></div>
      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map(({name,detail,icon:Icon})=><Link key={name} href={`/category/${name.toLowerCase().replaceAll(" ","-")}`} className="group rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:-translate-y-1 hover:border-[#b8d4bd] hover:shadow-lg"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf5ed] text-[var(--brand)] group-hover:bg-[var(--brand)] group-hover:text-white"><Icon size={22}/></span><p className="mt-5 text-sm font-extrabold">{name}</p><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p></Link>)}
      </div>
    </section>
    <section id="how-it-works" className="bg-white py-20"><div className="container">
      <div className="mx-auto max-w-[620px] text-center"><p className="eyebrow">SIMPLE BY DESIGN</p><h2 className="section-title mt-3">Discover. Connect. Order.</h2><p className="muted mt-4 leading-7">We make it easier to find Nigerian businesses and start a real conversation with the people selling what you need.</p></div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">{benefits.map(({icon:Icon,title,text},i)=><div key={title} className="rounded-3xl border border-[var(--line)] bg-[#fdfdfb] p-7"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf3eb] text-[var(--brand)]"><Icon size={23}/></span><span className="text-sm font-black text-[#c4cec5]">0{i+1}</span></div><h3 className="mt-6 text-lg font-extrabold">{title}</h3><p className="muted mt-3 text-sm leading-6">{text}</p></div>)}</div>
    </div></section>
    <section className="container py-20"><div className="overflow-hidden rounded-[32px] bg-[#176b45] px-7 py-12 text-white md:px-14 md:py-16"><div className="grid items-center gap-8 md:grid-cols-[1fr_auto]"><div><p className="text-xs font-extrabold tracking-[.16em] text-[#c8e6cf]">GOT A BUSINESS?</p><h2 className="mt-3 max-w-[620px] text-3xl font-black tracking-[-.04em] md:text-4xl">Give your products a place to be discovered.</h2><p className="mt-4 max-w-[570px] text-sm leading-7 text-[#e0eee3]">Create your store, submit your business for review and reach customers looking for what you sell.</p></div><Link href="/vendor/register" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-extrabold text-[var(--brand)] hover:bg-[#edf5ed]">Become a vendor <ArrowRight size={18}/></Link></div></div></section>
    <footer className="border-t border-[var(--line)] bg-white py-10"><div className="container flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><p className="text-lg font-black tracking-[-1px]">supah<span className="text-[var(--brand)]">store</span></p><p className="mt-2 text-xs text-slate-500">Discover businesses. Shop local.</p></div><div className="flex flex-wrap gap-6 text-xs font-semibold text-slate-500"><Link href="/stores">Explore stores</Link><Link href="/vendor/register">Become a vendor</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} Supah Store</p></div></footer>
  </main>;
}