import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, Boxes, CircleAlert, Clock3, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createCategory, featureStore, moderateStore, moderateReport, toggleCategory, unfeatureStore } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin dashboard" };

const date = (value: string) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(value));

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login?next=/admin");

  const { data: profile } = await supabase.from("profiles").select("role, full_name, email").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  const [
    storesResult, categoriesResult, productsCount, reportsResult, featuredResult
  ] = await Promise.all([
    supabase.from("stores").select("*").order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name"),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(8),
    supabase.from("featured_stores").select("id, store_id, is_active, starts_at, stores(store_name, slug)").eq("is_active", true).order("starts_at", { ascending: false })
  ]);

  // Do not silently turn a Supabase/RLS failure into an empty dashboard.
  const storesLoadError = storesResult.error?.message ?? null;
  const stores = storesResult.data ?? [];
  const categories = categoriesResult.data ?? [];
  const pending = stores.filter((store) => store.status === "pending");
  const approved = stores.filter((store) => store.status === "approved");
  const ownerIds = [...new Set(stores.map((store) => store.owner_id))];
  const { data: owners } = ownerIds.length
    ? await supabase.from("profiles").select("id, full_name, email").in("id", ownerIds)
    : { data: [] as { id: string; full_name: string; email: string | null }[] };
  const ownerMap = new Map((owners ?? []).map((owner) => [owner.id, owner]));
  const featuredStoreIds = new Set((featuredResult.data ?? []).map((item) => item.store_id));

  const stats = [
    { label: "Vendor applications", value: stores.length, detail: "All submitted stores", icon: Store },
    { label: "Awaiting review", value: pending.length, detail: "Need your attention", icon: Clock3 },
    { label: "Approved stores", value: approved.length, detail: "Visible on marketplace", icon: BadgeCheck },
    { label: "Products listed", value: productsCount.count ?? 0, detail: "Across all stores", icon: Boxes }
  ];

  return <main className="min-h-screen bg-[#f5f7f3]">
    <header className="border-b border-[var(--line)] bg-white">
      <div className="container flex min-h-[76px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"><Store size={20}/></span>supah<span className="text-[var(--brand)]">store</span><span className="ml-2 rounded-full bg-[#edf5ed] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand)]">Admin</span></Link>
        <div className="flex items-center gap-4 text-sm"><span className="hidden text-slate-500 sm:inline">{profile.full_name || profile.email}</span><Link href="/" className="inline-flex items-center gap-2 font-bold text-[var(--brand)]"><ArrowLeft size={16}/> Marketplace</Link><Link href="/admin/ads" className="font-bold text-[var(--brand)]">Homepage ads</Link></div>
      </div>
    </header>
    <div className="container py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">MARKETPLACE CONTROL CENTRE</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Admin dashboard</h1><p className="muted mt-2">Review vendors, manage categories and curate featured stores.</p></div>
        <span className="rounded-full border border-[#d8e8d9] bg-white px-4 py-2 text-xs font-bold text-[var(--brand)]">Signed in as administrator</span>
      </div>

      {storesLoadError && <section role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-extrabold">Vendor applications could not be loaded</h2><p className="mt-2">Supabase returned an error while reading the stores table. The dashboard was previously hiding this error and displaying an empty list.</p><p className="mt-2 break-words font-mono text-xs">{storesLoadError}</p><p className="mt-2">Please share this exact error so the database permission or schema issue can be corrected.</p></section>}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({label,value,detail,icon:Icon}) => <article key={label} className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-500">{label}</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ed] text-[var(--brand)]"><Icon size={19}/></span></div><p className="mt-4 text-3xl font-black tabular-nums">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></article>)}
      </section>

      <section className="mt-9 rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">VENDOR APPROVALS</p><h2 className="mt-2 text-xl font-black">Applications awaiting review</h2></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">{pending.length} pending</span></div>
        {storesLoadError ? <p className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">Pending applications are unavailable until the database read error above is fixed.</p> : pending.length === 0 ? <div className="mt-6 rounded-2xl bg-[#f7f9f6] p-8 text-center"><BadgeCheck className="mx-auto text-[var(--brand)]" size={30}/><p className="mt-3 font-bold">You&apos;re all caught up</p><p className="muted mt-1 text-sm">New vendor applications will appear here.</p></div> : <div className="mt-6 space-y-4">
          {pending.map((store) => { const owner = ownerMap.get(store.owner_id); return <article key={store.id} className="rounded-2xl border border-[var(--line)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-extrabold">{store.store_name}</h3><p className="mt-1 text-sm text-slate-500">{owner?.full_name || "Vendor"} · {owner?.email || "No email"}</p><p className="mt-1 text-xs text-slate-500">{store.city}, {store.state} · Submitted {date(store.created_at)}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Pending</span></div>
            {store.description && <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">{store.description}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm"><span><strong>WhatsApp:</strong> {store.whatsapp_number}</span>{store.phone_number && <span><strong>Phone:</strong> {store.phone_number}</span>}</div>
            <div className="mt-4 rounded-xl bg-[#f7f9f6] p-4 text-sm">
              <p className="font-bold">Owner social profile</p>
              <p className="mt-1 text-slate-600">{store.owner_social_platform || "Platform not provided"} · {store.owner_social_handle ? `@${store.owner_social_handle}` : "Handle not provided"}</p>
              <p className="mt-3 font-bold">Business social pages</p>
              <div className="mt-1 flex flex-col gap-1">
                {store.social_page_url_1 && <a href={store.social_page_url_1} target="_blank" rel="noopener noreferrer" className="break-all text-[var(--brand)] underline">Business page 1 ↗</a>}
                {store.social_page_url_2 && <a href={store.social_page_url_2} target="_blank" rel="noopener noreferrer" className="break-all text-[var(--brand)] underline">Business page 2 ↗</a>}
              </div>
            </div>
            <div className="mt-5 grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-[1fr_auto_auto]">
              <form action={moderateStore} className="flex min-w-0 flex-col gap-2 sm:flex-row"><input type="hidden" name="store_id" value={store.id}/><input type="hidden" name="status" value="rejected"/><input name="rejection_reason" required placeholder="Reason if rejecting" className="min-w-0 flex-1 rounded-xl border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"/><button className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50">Reject</button></form>
              <form action={moderateStore}><input type="hidden" name="store_id" value={store.id}/><input type="hidden" name="status" value="approved"/><button className="w-full rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-dark)]">Approve store</button></form>
            </div>
          </article>; })}
        </div>}
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
        <div><p className="eyebrow">STORE DIRECTORY</p><h2 className="mt-2 text-xl font-black">All vendor stores</h2></div>
        <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b border-[var(--line)] text-xs uppercase tracking-wide text-slate-500"><th className="py-3 pr-4">Store</th><th className="py-3 pr-4">Owner</th><th className="py-3 pr-4">Location</th><th className="py-3 pr-4">Status</th><th className="py-3">Action</th></tr></thead><tbody>
          {stores.map((store) => { const owner = ownerMap.get(store.owner_id); return <tr key={store.id} className="border-b border-[var(--line)] last:border-0"><td className="py-4 pr-4"><p className="font-bold">{store.store_name}</p><p className="mt-1 text-xs text-slate-500">/{store.slug}</p></td><td className="py-4 pr-4">{owner?.full_name || owner?.email || "—"}</td><td className="py-4 pr-4">{store.city}, {store.state}</td><td className="py-4 pr-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize">{store.status}</span></td><td className="py-4">{store.status === "approved" ? <form action={moderateStore}><input type="hidden" name="store_id" value={store.id}/><input type="hidden" name="status" value="suspended"/><button className="font-bold text-rose-700 hover:underline">Suspend</button></form> : store.status === "suspended" ? <form action={moderateStore}><input type="hidden" name="store_id" value={store.id}/><input type="hidden" name="status" value="approved"/><button className="font-bold text-[var(--brand)] hover:underline">Restore</button></form> : store.status === "rejected" ? <span className="text-xs text-slate-400">Awaiting resubmission</span> : <span className="text-xs text-slate-400">Review above</span>}</td></tr>; })}
          {stores.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">{storesLoadError ? "Store list unavailable because the database query failed." : "No vendor stores have been submitted yet."}</td></tr>}
        </tbody></table></div>
      </section>

      <section className="mt-8 grid gap-8 xl:grid-cols-[1.05fr_.95fr]">
        <div className="rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
          <p className="eyebrow">CATALOGUE</p><h2 className="mt-2 text-xl font-black">Product categories</h2>
          <form action={createCategory} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input name="name" required placeholder="Category name" className="rounded-xl border border-[var(--line)] px-3 py-3 text-sm outline-none focus:border-[var(--brand)]"/><input name="description" placeholder="Short description" className="rounded-xl border border-[var(--line)] px-3 py-3 text-sm outline-none focus:border-[var(--brand)]"/><button className="rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white">Add category</button></form>
          <div className="mt-5 divide-y divide-[var(--line)]">{categories.map((category) => <div key={category.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{category.name}</p><p className="text-xs text-slate-500">{category.slug} · {category.is_active ? "Active" : "Hidden"}</p></div><form action={toggleCategory}><input type="hidden" name="category_id" value={category.id}/><input type="hidden" name="is_active" value={String(category.is_active)}/><button className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold">{category.is_active ? "Deactivate" : "Activate"}</button></form></div>)}</div>
        </div>

        <div className="rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
          <p className="eyebrow">MARKETPLACE CURATION</p><h2 className="mt-2 text-xl font-black">Featured stores</h2>
          <form action={featureStore} className="mt-5 flex gap-2"><select name="store_id" required className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"><option value="">Choose approved store</option>{approved.filter((store) => !featuredStoreIds.has(store.id)).map((store) => <option key={store.id} value={store.id}>{store.store_name}</option>)}</select><button className="rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white">Feature</button></form>
          <div className="mt-5 divide-y divide-[var(--line)]">{(featuredResult.data ?? []).map((item) => <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{item.stores?.[0]?.store_name || "Store"}</p><p className="text-xs text-slate-500">Featured since {date(item.starts_at)}</p></div><form action={unfeatureStore}><input type="hidden" name="featured_id" value={item.id}/><button className="text-xs font-bold text-rose-700">Remove</button></form></div>)}{(featuredResult.data ?? []).length === 0 && <p className="py-5 text-sm text-slate-500">No featured stores yet.</p>}</div>
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-3"><CircleAlert className="text-[var(--brand)]" size={20}/><div><p className="eyebrow">CUSTOMER SUPPORT</p><h2 className="mt-1 text-xl font-black">Recent reports</h2></div></div>
        {(reportsResult.data ?? []).length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-[var(--line)] text-xs uppercase text-slate-500"><th className="py-3">Reason</th><th className="py-3">Details</th><th className="py-3">Status</th><th className="py-3">Received</th></tr></thead><tbody>{(reportsResult.data ?? []).map((report) => <tr key={report.id} className="border-b border-[var(--line)] last:border-0 align-top"><td className="py-3 font-semibold">{report.reason}</td><td className="py-3 text-slate-600">{report.description || "—"}</td><td className="py-3 capitalize">{report.status}</td><td className="py-3 text-slate-500">{date(report.created_at)}<form action={moderateReport} className="mt-3 min-w-[220px] space-y-2"><input type="hidden" name="report_id" value={report.id}/><select name="moderation_action" defaultValue="none" className="w-full rounded-lg border p-2 text-xs"><option value="none">No product/store action</option><option value="remove_product">Remove product</option><option value="warn_vendor">Warn vendor</option><option value="suspend_store">Suspend store</option></select><textarea name="warning_message" rows={2} maxLength={2000} placeholder="Warning message (if warning)" className="w-full rounded-lg border p-2 text-xs"/><select name="report_status" defaultValue={report.status} className="w-full rounded-lg border p-2 text-xs"><option value="open">Open</option><option value="reviewing">Reviewing</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select><button className="rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-bold text-white">Apply moderation</button></form></td></tr>)}</tbody></table></div> : <p className="muted mt-4 text-sm">No customer reports have been submitted.</p>}
      </section>
      <p className="muted mt-8 text-center text-xs">Supah Store administration · Private to authorised administrators</p>
    </div>
  </main>;
}