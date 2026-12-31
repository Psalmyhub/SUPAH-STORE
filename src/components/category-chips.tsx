import Link from "next/link";
import { Sparkles, Shirt, Watch, Smartphone, Heart, Package } from "lucide-react";
const featured = [
  { label: "All products", href: "/search", icon: Package },
  { label: "Fashion", href: "/search?category=fashion", icon: Shirt },
  { label: "Perfume", href: "/search?category=perfume", icon: Sparkles },
  { label: "Wristwatches", href: "/search?category=wristwatches", icon: Watch },
  { label: "Electronics", href: "/search?category=electronics", icon: Smartphone },
  { label: "Beauty", href: "/search?category=beauty", icon: Heart },
];
export default function CategoryChips() {
  return <section className="container py-7" aria-label="Browse categories">
    <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">SHOP YOUR INTERESTS</p><h2 className="mt-1 text-xl font-black">Browse categories</h2></div><Link href="/categories" className="text-sm font-bold text-[var(--brand)]">View all</Link></div>
    <div className="mt-4 flex gap-3 overflow-x-auto pb-2">{featured.map(({label,href,icon:Icon})=><Link key={label} href={href} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-bold text-[#33463a] shadow-sm hover:border-[#9fc5a7] hover:text-[var(--brand)]"><Icon size={17}/>{label}</Link>)}</div>
  </section>;
}
