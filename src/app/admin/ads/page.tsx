import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Eye, ImagePlus, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createHomepageAd, deleteHomepageAd, toggleHomepageAd } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homepage ads | Admin" };

export default async function AdminAdsPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login?next=/admin/ads");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");
  const { data: ads, error } = await supabase.from("homepage_ads").select("*").order("created_at", { ascending: false });

  return <main className="min-h-screen bg-[#f5f7f3]">
    <header className="border-b border-[var(--line)] bg-white"><div className="container flex min-h-[76px] items-center justify-between gap-4"><Link href="/admin" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]"><ArrowLeft size={17}/> Admin dashboard</Link><span className="font-black">Homepage advertising</span><Link href="/" className="text-sm font-bold text-[var(--brand)]">View homepage</Link></div></header>
    <div className="container py-10">
      <div><p className="eyebrow">MARKETING & PROMOTIONS</p><h1 className="mt-2 text-3xl font-black">Homepage ads</h1><p className="muted mt-2">Upload promotional images or videos, control what appears on the homepage, and monitor unique views.</p></div>
      {params.created === "1" && <p role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">Your advert has been uploaded.</p>}
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf5ed] text-[var(--brand)]"><ImagePlus size={21}/></span><div><h2 className="text-xl font-black">Create an advert</h2><p className="muted mt-1 text-xs">Images: JPG, PNG, WebP up to 5 MB. Videos: MP4 or WebM up to 50 MB.</p></div></div>
        <form action={createHomepageAd} encType="multipart/form-data" className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold md:col-span-2">Advert title *<input name="title" required maxLength={120} placeholder="e.g. End of year sales across Nigeria" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="text-sm font-semibold md:col-span-2">Short description<textarea name="description" rows={3} maxLength={500} placeholder="Add a short promotional message." className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="text-sm font-semibold md:col-span-2">Upload picture or video *<input name="media" type="file" required accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" className="mt-2 block w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm"/></label>
          <label className="text-sm font-semibold">Start date (optional)<input name="starts_at" type="datetime-local" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="text-sm font-semibold">End date (optional)<input name="ends_at" type="datetime-local" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3"/></label>
          <label className="flex items-center gap-2 text-sm font-semibold md:col-span-2"><input type="checkbox" name="is_active" defaultChecked className="h-4 w-4"/> Publish this advert when uploaded</label>
          <button className="rounded-xl bg-[var(--brand)] px-6 py-4 font-bold text-white hover:bg-[var(--brand-dark)] md:col-span-2">Upload advert</button>
        </form>
      </section>
      <section className="mt-9 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">ADVERT LIBRARY</p><h2 className="mt-2 text-xl font-black">All adverts</h2></div><span className="rounded-full bg-[#edf5ed] px-3 py-2 text-xs font-bold text-[var(--brand)]">{ads?.length ?? 0} total</span></div>
        {error ? <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Adverts could not be loaded: {error.message}</p> : !ads?.length ? <p className="muted mt-6 rounded-2xl bg-[#f7f9f6] p-8 text-center text-sm">No adverts have been uploaded yet.</p> : <div className="mt-6 space-y-4">
          {ads.map((ad) => <article key={ad.id} className="grid gap-4 rounded-2xl border border-[var(--line)] p-4 sm:grid-cols-[180px_1fr]">
            <div className="relative h-32 overflow-hidden rounded-xl bg-slate-100">{ad.media_type === "video" ? <video src={ad.media_url} controls className="h-full w-full object-cover"/> : <img src={ad.media_url} alt={ad.title} className="h-full w-full object-cover"/>}</div>
            <div className="min-w-0"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{ad.title}</h3>{ad.description && <p className="mt-1 text-sm text-slate-500">{ad.description}</p>}</div><span className={ad.is_active ? "rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800" : "rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"}>{ad.is_active ? "Active" : "Inactive"}</span></div>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Eye size={14}/> {Number(ad.view_count).toLocaleString("en-NG")} unique views</span><span className="inline-flex items-center gap-1">{ad.media_type === "video" ? <Video size={14}/> : <ImagePlus size={14}/>} {ad.media_type}</span><span>Added {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(ad.created_at))}</span></div>
              <div className="mt-4 flex flex-wrap gap-3"><form action={toggleHomepageAd}><input type="hidden" name="ad_id" value={ad.id}/><input type="hidden" name="is_active" value={String(ad.is_active)}/><button className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold text-[var(--brand)]">{ad.is_active ? "Deactivate" : "Activate"}</button></form><form action={deleteHomepageAd}><input type="hidden" name="ad_id" value={ad.id}/><button className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">Delete</button></form></div>
            </div>
          </article>)}
        </div>}
      </section>
    </div>
  </main>;
}
