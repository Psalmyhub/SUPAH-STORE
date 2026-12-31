"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, MapPin, Sparkles } from "lucide-react";

type Store = {
  store_name: string;
  slug: string;
  state: string;
  city: string;
  whatsapp_number: string;
};
type Product = {
  name: string;
  slug: string;
  description: string | null;
  price: number | string;
  product_images: { image_url: string; sort_order: number }[];
  stores: Store | Store[];
};
export type SpotlightSubmission = {
  id: string;
  starts_at: string;
  ends_at: string;
  products: Product | Product[];
};

function one<T>(value: T | T[]): T {
  return Array.isArray(value) ? value[0] : value;
}

export default function PremiumSpotlight({ submissions }: { submissions: SpotlightSubmission[] }) {
  const [active, setActive] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const current = active === null ? null : submissions[active];
  const product = current ? one(current.products) : null;
  const store = product ? one(product.stores) : null;
  const photo = product?.product_images?.slice().sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url;

  function move(direction: -1 | 1) {
    setActive((currentIndex) => currentIndex === null || submissions.length < 2
      ? currentIndex
      : (currentIndex + direction + submissions.length) % submissions.length);
  }

  if (!submissions.length) {
    return <section className="rounded-3xl border border-dashed border-[#cbdacb] bg-white px-6 py-10 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#edf5ed] text-[var(--brand)]"><Sparkles size={23}/></span>
      <h2 className="mt-3 text-lg font-extrabold">Premium Spotlight</h2>
      <p className="muted mt-1 text-sm">Featured products from Premium vendors will appear here.</p>
    </section>;
  }

  return <>
    <section aria-label="Premium vendor stories" className="rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="eyebrow">SUPAH PREMIUM</p><h2 className="mt-1 text-2xl font-black">Premium Spotlight</h2><p className="muted mt-1 text-sm">Swipe through stories or tap a vendor to explore their featured product.</p></div>
        <span className="rounded-full bg-[#fff4dc] px-3 py-1.5 text-xs font-extrabold text-[#8a5a08]">{submissions.length} active {submissions.length === 1 ? "spotlight" : "spotlights"}</span>
      </div>
      <div className="mt-5 flex snap-x gap-4 overflow-x-auto pb-2">
        {submissions.map((submission, index) => {
          const item = one(submission.products);
          const vendor = one(item.stores);
          const image = item.product_images?.slice().sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url;
          return <button type="button" key={submission.id} onClick={() => setActive(index)} className="flex w-[82px] shrink-0 snap-start flex-col items-center gap-2 text-center" aria-label={"View " + vendor.store_name + " spotlight"}>
            <span className="rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-fuchsia-600 p-[3px]">
              <span className="block rounded-full bg-white p-[2px]">{image ? <img src={image} alt="" className="h-[68px] w-[68px] rounded-full object-cover"/> : <span className="grid h-[68px] w-[68px] place-items-center rounded-full bg-[#edf5ed] text-xl">✦</span>}</span>
            </span>
            <span className="w-full truncate text-xs font-bold">{vendor.store_name}</span>
          </button>;
        })}
      </div>
    </section>

    {current && product && store && <div role="dialog" aria-modal="true" aria-label={product.name} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-6" onClick={() => setActive(null)}>
      <div className="relative flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-[#111a14] text-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          const endX = event.changedTouches[0]?.clientX;
          if (touchStartX.current === null || endX === undefined) return;
          const delta = endX - touchStartX.current;
          if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
          touchStartX.current = null;
        }}>
        <div className="absolute left-4 right-4 top-4 z-10 flex gap-1.5">{submissions.map((item, index) => <span key={item.id} className="h-1 flex-1 rounded-full" style={{ background: index === active ? "#f5b942" : "rgba(255,255,255,.4)" }}/>)}</div>
        <button type="button" aria-label="Close spotlight" onClick={() => setActive(null)} className="absolute right-4 top-8 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/45"><X size={20}/></button>
        <div className="relative min-h-[260px] flex-1 bg-black sm:min-h-[360px]">
          {photo ? <img src={photo} alt={product.name} className="absolute inset-0 h-full w-full object-contain"/> : <div className="grid h-full min-h-[300px] place-items-center text-5xl">✦</div>}
          <button type="button" aria-label="Previous story" onClick={() => move(-1)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45"><ChevronLeft/></button>
          <button type="button" aria-label="Next story" onClick={() => move(1)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45"><ChevronRight/></button>
        </div>
        <div className="space-y-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><span className="text-xs font-extrabold tracking-widest text-amber-300">SUPAH PREMIUM · {store.store_name}</span><span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold">24-hour spotlight</span></div>
          <h3 className="text-2xl font-black">{product.name}</h3>
          <p className="text-xl font-extrabold text-amber-300">₦{Number(product.price).toLocaleString("en-NG")}</p>
          {product.description && <p className="line-clamp-3 text-sm leading-6 text-white/75">{product.description}</p>}
          <p className="flex items-center gap-2 text-xs text-white/65"><MapPin size={14}/>{store.city}, {store.state}</p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <a href={"/store/" + store.slug} className="rounded-xl border border-white/30 px-4 py-3 text-center text-sm font-bold">View store</a>
            <a href={"https://wa.me/" + store.whatsapp_number.replace(/\D/g, "") + "?text=" + encodeURIComponent("Hello " + store.store_name + ", I saw " + product.name + " on the Supah Store Premium Spotlight. Is it available?")} target="_blank" rel="noreferrer" className="rounded-xl bg-[#f5b942] px-4 py-3 text-center text-sm font-extrabold text-[#182016]">Contact vendor</a>
          </div>
          <div className="flex justify-between pt-1"><button type="button" onClick={() => move(-1)} className="text-xs font-bold text-white/70">← Previous vendor</button><button type="button" onClick={() => move(1)} className="text-xs font-bold text-white/70">Next vendor →</button></div>
        </div>
      </div>
    </div>}
  </>;
}
