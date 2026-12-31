"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | string;
  category_id: string | null;
  product_images: { image_url: string; sort_order: number }[];
  stores: { store_name: string; slug: string; city: string; state: string } | { store_name: string; slug: string; city: string; state: string }[];
};
type Category = { id: string; name: string; slug: string };

export default function LatestProductFeed({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [selected, setSelected] = useState("all");
  const filtered = useMemo(() => selected === "all" ? products : products.filter((product) => product.category_id === selected), [products, selected]);
  return <section className="container py-12" aria-labelledby="latest-products-heading">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">FRESH FROM OUR VENDORS</p><h2 id="latest-products-heading" className="section-title mt-2">Latest products</h2><p className="muted mt-2">New listings from approved Nigerian businesses.</p></div>
      <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]">Explore all products <ArrowRight size={16}/></Link>
    </div>
    <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
      <button type="button" onClick={() => setSelected("all")} aria-pressed={selected === "all"} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${selected === "all" ? "bg-[var(--brand)] text-white" : "border border-[var(--line)] bg-white text-slate-600"}`}>All</button>
      {categories.map((category) => <button key={category.id} type="button" onClick={() => setSelected(category.id)} aria-pressed={selected === category.id} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${selected === category.id ? "bg-[var(--brand)] text-white" : "border border-[var(--line)] bg-white text-slate-600"}`}>{category.name}</button>)}
    </div>
    {!filtered.length ? <p className="muted mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white p-10 text-center text-sm">{selected === "all" ? "New vendor products will appear here as soon as they are published." : "No products are listed in this category yet."}</p> : <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {filtered.map((product) => { const store = Array.isArray(product.stores) ? product.stores[0] : product.stores; const photo = product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url; return <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
        <Link href={"/store/"+store.slug} className="block">{photo ? <img src={photo} alt={product.name} className="h-52 w-full bg-[#eef2eb] object-cover"/> : <div className="grid h-52 place-items-center bg-[#eef2eb] text-sm text-slate-400">No product photo</div>}</Link>
        <div className="p-4"><p className="text-xs font-semibold text-slate-500">{store.store_name} · {store.city}, {store.state}</p><h3 className="mt-2 line-clamp-2 font-extrabold">{product.name}</h3>{product.description && <p className="muted mt-2 line-clamp-2 text-sm">{product.description}</p>}<p className="mt-3 text-lg font-black text-[var(--brand)]">₦{Number(product.price).toLocaleString("en-NG")}</p><Link href={"/store/"+store.slug} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--brand)]">View product <ArrowRight size={14}/></Link></div>
      </article>;})}
    </div>}
  </section>;
}
