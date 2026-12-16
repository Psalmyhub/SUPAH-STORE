import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"Approved vendors | Supah Store"};
export default async function StoresPage(){
 const supabase=await createClient();
 const {data:stores,error}=await supabase.from("stores").select("id,store_name,slug,description,logo_url,banner_url,state,city").eq("status","approved").order("created_at",{ascending:false});
 return <main className="min-h-screen bg-[#f7f9f6]">
  <header className="border-b border-[var(--line)] bg-white"><div className="container flex min-h-[72px] items-center justify-between gap-4"><Link href="/" className="text-xl font-black">supah<span className="text-[var(--brand)]">store</span></Link><Link href="/" className="text-sm font-bold text-[var(--brand)]">Home</Link></div></header>
  <div className="container py-10"><p className="eyebrow">TRUSTED MARKETPLACE SELLERS</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Explore approved vendors</h1><p className="muted mt-3 max-w-2xl text-sm leading-6">Discover qualified businesses whose storefronts have been reviewed and approved by Supah Store.</p>
   {error?<p role="alert" className="mt-7 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Vendor directory could not be loaded: {error.message}</p>:!stores?.length?<div className="mt-8 rounded-2xl border border-dashed border-[var(--line)] bg-white p-10 text-center"><Store className="mx-auto text-slate-400" size={30}/><p className="mt-3 font-bold">No approved vendors listed yet</p><p className="muted mt-1 text-sm">Please check back soon.</p></div>:<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{stores.map(store=><article key={store.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
    {store.banner_url?<img src={store.banner_url} alt="" className="h-32 w-full object-cover"/>:<div className="h-24 bg-gradient-to-r from-[#e3eee3] to-[#f2f0e5]"/>}
    <div className="p-5"><div className="-mt-12 mb-3 grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-[#eaf3eb] text-xl font-black text-[var(--brand)]">{store.logo_url?<img src={store.logo_url} alt={store.store_name+" logo"} className="h-full w-full object-cover"/>:store.store_name.slice(0,1).toUpperCase()}</div>
     <span className="rounded-full bg-[#edf5ed] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[var(--brand)]">Approved vendor</span><h2 className="mt-3 text-lg font-extrabold">{store.store_name}</h2><p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={14}/>{[store.city,store.state].filter(Boolean).join(", ")}</p>{store.description&&<p className="muted mt-3 line-clamp-3 text-sm leading-6">{store.description}</p>}<Link href={"/store/"+store.slug} className="mt-5 block rounded-xl bg-[var(--brand)] px-4 py-3 text-center text-sm font-bold text-white">Visit store</Link>
    </div></article>)}</div>}
  </div>
 </main>;
}
