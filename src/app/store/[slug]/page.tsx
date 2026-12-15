import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitProductReport } from "./actions";

export const dynamic = "force-dynamic";

export default async function PublicStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: store, error } = await supabase.from("stores")
    .select("id, store_name, slug, description, logo_url, banner_url, whatsapp_number, phone_number, state, city, address, social_page_url_1, social_page_url_2")
    .eq("slug", slug).eq("status", "approved").maybeSingle();

  if (error || !store) notFound();

  const { data: products, error: productsError } = await supabase.from("products")
    .select("id, name, slug, description, price, compare_at_price, availability, product_images(image_url, sort_order)")
    .eq("store_id", store.id).eq("availability", "available").order("created_at", { ascending: false });

  const location = [store.city, store.state].filter(Boolean).join(", ");
  const whatsapp = String(store.whatsapp_number).replace(/\D/g, "");

  return <main className="min-h-screen bg-[#f7f9f6]">
    <header className="border-b border-[var(--line)] bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
      <Link href="/" className="text-xl font-black tracking-tight">supah<span className="text-[var(--brand)]">store</span></Link>
      <Link href="/stores" className="text-sm font-bold text-[var(--brand)]">Explore other stores →</Link>
    </div></header>
    <div className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-sm">
        {store.banner_url ? <img src={store.banner_url} alt={store.store_name + " banner"} className="h-48 w-full object-cover sm:h-64"/> : <div className="h-32 bg-gradient-to-r from-[#e3eee3] to-[#f2f0e5] sm:h-44"/>}
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:p-8">
          {store.logo_url ? <img src={store.logo_url} alt={store.store_name + " logo"} className="-mt-16 h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-sm"/> : <div className="-mt-14 grid h-24 w-24 place-items-center rounded-2xl border-4 border-white bg-[#eaf3eb] text-3xl font-black text-[var(--brand)]">{store.store_name.slice(0,1).toUpperCase()}</div>}
          <div className="min-w-0 flex-1"><p className="eyebrow">APPROVED SUPAH STORE</p><h1 className="mt-2 text-3xl font-black">{store.store_name}</h1>{location && <p className="muted mt-2 text-sm">{location}</p>}</div>
          <a href={"https://wa.me/" + whatsapp + "?text=" + encodeURIComponent("Hello " + store.store_name + ", I found your store on Supah Store and would like to make an enquiry.")} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-xl bg-[var(--brand)] px-5 py-3 font-bold text-white">Chat with store on WhatsApp</a>
        </div>
        {(store.description || store.address || store.phone_number || store.social_page_url_1 || store.social_page_url_2) && <div className="grid gap-5 border-t border-[var(--line)] p-6 sm:grid-cols-2 sm:p-8">
          {store.description && <div><h2 className="font-extrabold">About this store</h2><p className="muted mt-2 whitespace-pre-wrap text-sm leading-7">{store.description}</p></div>}
          <div><h2 className="font-extrabold">Store information</h2>{store.address && <p className="muted mt-2 text-sm">{store.address}</p>}{store.phone_number && <p className="muted mt-2 text-sm">Phone: {store.phone_number}</p>}<div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-[var(--brand)]">{store.social_page_url_1 && <a href={store.social_page_url_1} target="_blank" rel="noreferrer">Social page 1 ↗</a>}{store.social_page_url_2 && <a href={store.social_page_url_2} target="_blank" rel="noreferrer">Social page 2 ↗</a>}</div></div>
        </div>}
      </section>

      <section className="mt-10"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">SHOP THIS STORE</p><h2 className="mt-2 text-2xl font-black">Available products</h2></div><p className="muted text-sm">{products?.length ?? 0} products</p></div>
        {productsError ? <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">We couldn't load this store's products. Please try again later.</p> : !products?.length ? <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white p-10 text-center"><p className="font-bold">This store hasn't listed any available products yet.</p><p className="muted mt-2 text-sm">Please check back soon.</p></div> : <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => {
          const photos = (product.product_images ?? []).sort((a,b)=>a.sort_order-b.sort_order);
          const message = "Hello " + store.store_name + ", I am interested in this product on Supah Store.\\n\\nProduct: " + product.name + "\\nPrice: ₦" + Number(product.price).toLocaleString("en-NG") + "\\nDescription: " + (product.description || "Not provided") + "\\nStore: " + store.store_name + "\\nLocation: " + location + "\\nStore page: " + (typeof window === "undefined" ? "https://supahstore.com/store/" + store.slug : "https://supahstore.com/store/" + store.slug) + "\\n\\nPlease confirm availability and delivery details.";
          return <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
            {photos[0]?.image_url ? <img src={photos[0].image_url} alt={product.name} className="h-56 w-full bg-[#f1f4ef] object-cover"/> : <div className="grid h-56 place-items-center bg-[#eef2eb] text-sm text-slate-400">No product photo</div>}
            {photos.length > 1 && <div className="grid grid-cols-4 gap-1 bg-white p-2">{photos.slice(1,5).map((photo,i)=><img key={i} src={photo.image_url} alt={product.name + " photo " + (i+2)} className="h-16 w-full rounded object-cover"/>)} </div>}
            <div className="p-5"><h3 className="text-lg font-extrabold">{product.name}</h3>{product.description && <p className="muted mt-2 line-clamp-3 text-sm leading-6">{product.description}</p>}<div className="mt-4 flex items-center gap-2"><p className="text-lg font-black text-[var(--brand)]">₦{Number(product.price).toLocaleString("en-NG")}</p>{product.compare_at_price !== null && <p className="text-sm text-slate-400 line-through">₦{Number(product.compare_at_price).toLocaleString("en-NG")}</p>}</div><a href={"https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message)} target="_blank" rel="noreferrer" className="mt-5 block rounded-xl bg-[var(--brand)] px-4 py-3 text-center text-sm font-bold text-white">Order on WhatsApp</a><details className="mt-3 rounded-xl border border-[var(--line)] p-3"><summary className="cursor-pointer text-center text-xs font-bold text-slate-600">Report this product</summary><form action={submitProductReport} className="mt-3 space-y-2"><input type="hidden" name="product_id" value={product.id}/><select name="reason" required className="w-full rounded-lg border p-2 text-sm"><option value="">Select a reason</option><option>Misleading listing</option><option>Prohibited or unsafe item</option><option>Counterfeit or suspected fraud</option><option>Spam or duplicate listing</option><option>Other</option></select><textarea name="description" maxLength={1000} rows={2} placeholder="Additional details (optional)" className="w-full rounded-lg border p-2 text-sm"/><button className="w-full rounded-lg border border-rose-200 px-3 py-2 text-sm font-bold text-rose-700">Submit report</button></form></details></div>
          </article>;
        })}</div>}
      </section>
      <footer className="py-12 text-center text-xs text-slate-400">Storefront powered by Supah Store · <Link href="/" className="font-bold text-[var(--brand)]">Visit marketplace</Link></footer>
    </div>
  </main>;
}
