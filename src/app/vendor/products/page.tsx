import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createProduct } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage products | Supah Store" };

export default async function VendorProductsPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");
  const { data: store, error: storeError } = await supabase.from("stores").select("id, store_name, slug, status").eq("owner_id", user.id).maybeSingle();
  if (storeError) throw new Error("We couldn't load your store: " + storeError.message);
  if (!store) redirect("/vendor/application");
  if (store.status !== "approved") redirect("/vendor/application");

  const [{ data: categories }, { data: products, error: productsError }] = await Promise.all([
    supabase.from("categories").select("id, name").eq("is_active", true).order("name"),
    supabase.from("products").select("id, name, price, compare_at_price, availability, created_at, product_images(image_url, sort_order)").eq("store_id", store.id).order("created_at", { ascending: false }),
  ]);

  return <main className="min-h-screen bg-[#f0f6ef] px-5 py-10"><div className="mx-auto max-w-5xl">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="eyebrow">VENDOR DASHBOARD</p><h1 className="mt-2 text-3xl font-black">Manage products</h1><p className="muted mt-2">{store.store_name}</p></div><div className="flex flex-wrap gap-3"><Link href="/vendor/store/edit" className="rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-bold text-[var(--brand)]">Edit store</Link><Link href={"/store/" + store.slug} className="rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-bold text-[var(--brand)]">View my store</Link><Link href="/" className="rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white">Marketplace</Link></div></header>
    {params.created === "1" && <p role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">Your product has been published successfully.</p>}
    <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm sm:p-8"><p className="eyebrow">NEW LISTING</p><h2 className="mt-2 text-2xl font-black">Post a product</h2><p className="muted mt-2 text-sm">Add product details and up to 8 photos.</p>
      <form action={createProduct} encType="multipart/form-data" className="mt-7 grid gap-5 md:grid-cols-2">
        <label className="block text-sm font-semibold md:col-span-2">Product name *<input name="name" required maxLength={120} placeholder="e.g. Smart LED table lamp" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
        <label className="block text-sm font-semibold">Price (₦) *<input name="price" required type="number" min="0" step="0.01" placeholder="25000" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
        <label className="block text-sm font-semibold">Previous price (₦)<input name="compare_at_price" type="number" min="0" step="0.01" placeholder="Optional" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
        <label className="block text-sm font-semibold">Category<select name="category_id" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"><option value="">Choose a category</option>{(categories ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className="block text-sm font-semibold">Availability<select name="availability" defaultValue="available" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"><option value="available">Available</option><option value="out_of_stock">Out of stock</option></select></label>
        <label className="block text-sm font-semibold md:col-span-2">Product description<textarea name="description" rows={4} maxLength={3000} placeholder="Describe the product, its features, size, colour, and other useful details." className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
        <label className="block text-sm font-semibold md:col-span-2">Product photos * (select up to 8 JPG, PNG or WebP images; max 5 MB each)<input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm"/></label>
        <button type="submit" className="rounded-xl bg-[var(--brand)] px-6 py-4 font-bold text-white hover:bg-[var(--brand-dark)] md:col-span-2">Publish product</button>
      </form>
    </section>
    <section className="mt-9 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm sm:p-8"><div className="flex items-center justify-between gap-3"><div><p className="eyebrow">YOUR CATALOGUE</p><h2 className="mt-2 text-2xl font-black">Your products</h2></div><span className="rounded-full bg-[#edf5ed] px-3 py-2 text-xs font-bold text-[var(--brand)]">{products?.length ?? 0} listed</span></div>
      {productsError ? <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Products could not be loaded: {productsError.message}</p> : !products?.length ? <p className="muted mt-6 rounded-2xl bg-[#f7f9f6] p-8 text-center text-sm">You have not posted any products yet. Use the form above to publish your first product.</p> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)]"><div className="grid grid-cols-2 gap-1">{(product.product_images ?? []).sort((a,b)=>a.sort_order-b.sort_order).slice(0,4).map((photo,i)=><img key={i} src={photo.image_url} alt={product.name + " photo " + (i+1)} className="h-32 w-full bg-[#f7f9f6] object-cover"/>)}{!product.product_images?.length && <div className="col-span-2 grid h-32 place-items-center bg-[#f7f9f6] text-sm text-slate-400">No product photo</div>}</div><div className="p-4"><h3 className="font-extrabold">{product.name}</h3><p className="mt-2 font-black text-[var(--brand)]">₦{Number(product.price).toLocaleString("en-NG")}</p><p className="mt-2 text-xs capitalize text-slate-500">{product.availability.replaceAll("_", " ")}</p></div></article>)}</div>}
    </section></div></main>;
}
