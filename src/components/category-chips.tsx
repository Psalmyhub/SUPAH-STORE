import Link from "next/link";
import { Sparkles, Shirt, Watch, Smartphone, Heart, Package, Tag } from "lucide-react";

type Category = { id: string; name: string; slug: string };
function iconFor(slug: string) {
  if (slug.includes("fashion")) return Shirt;
  if (slug.includes("perfume") || slug.includes("beauty")) return Sparkles;
  if (slug.includes("watch")) return Watch;
  if (slug.includes("elect")) return Smartphone;
  if (slug.includes("health")) return Heart;
  return Tag;
}

export default function CategoryChips({ categories, selected = "" }: { categories: Category[]; selected?: string }) {
  return <section className="container py-6" aria-label="Browse product categories">
    <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">SHOP YOUR INTERESTS</p><h2 className="mt-1 text-xl font-black">Browse categories</h2></div><Link href="/categories" className="text-sm font-bold text-[var(--brand)]">View all</Link></div>
    <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
      <Link href="/" aria-current={!selected ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-3 text-sm font-bold shadow-sm ${!selected ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[var(--line)] bg-white text-[#33463a]"}`}><Package size={17}/>All</Link>
      {categories.map((category) => { const Icon = iconFor(category.slug); const active = selected === category.slug; return <Link key={category.id} href={"/?category=" + encodeURIComponent(category.slug) + "#latest-products"} aria-current={active ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-3 text-sm font-bold shadow-sm ${active ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[var(--line)] bg-white text-[#33463a]"}`}><Icon size={17}/>{category.name}</Link>; })}
    </div>
  </section>;
}
