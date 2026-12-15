'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login?next=/admin");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || profile?.role !== "admin") redirect("/");
  return { supabase, user };
}

export async function moderateStore(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const storeId = String(formData.get("store_id") || "");
  const status = String(formData.get("status") || "");
  const reason = String(formData.get("rejection_reason") || "").trim();

  if (!storeId || !["approved", "rejected", "suspended"].includes(status)) {
    throw new Error("Invalid store moderation request.");
  }
  if (status === "rejected" && !reason) {
    throw new Error("Please provide a reason when rejecting an application.");
  }

  const update = status === "approved"
    ? { status, approved_at: new Date().toISOString(), approved_by: user.id, rejection_reason: null }
    : status === "rejected"
      ? { status, approved_at: null, approved_by: user.id, rejection_reason: reason }
      : { status };

  const { error } = await supabase.from("stores").update(update).eq("id", storeId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/vendor/application");
}

export async function createCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const slug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!name || !slug) throw new Error("Enter a valid category name.");

  const { error } = await supabase.from("categories").insert({ name, slug, description: description || null, is_active: true });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function toggleCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("category_id") || "");
  const isActive = String(formData.get("is_active") || "") === "true";
  if (!id) throw new Error("Missing category.");
  const { error } = await supabase.from("categories").update({ is_active: !isActive }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function featureStore(formData: FormData) {
  const { supabase } = await requireAdmin();
  const storeId = String(formData.get("store_id") || "");
  if (!storeId) throw new Error("Select a store.");
  const { error } = await supabase.from("featured_stores").insert({ store_id: storeId, is_active: true });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function unfeatureStore(formData: FormData) {
  const { supabase } = await requireAdmin();
  const featuredId = String(formData.get("featured_id") || "");
  if (!featuredId) throw new Error("Missing featured store.");
  const { error } = await supabase.from("featured_stores").update({ is_active: false }).eq("id", featuredId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function moderateReport(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const reportId = String(formData.get("report_id") || "");
  const action = String(formData.get("moderation_action") || "");
  const status = String(formData.get("report_status") || "reviewing");
  const message = String(formData.get("warning_message") || "").trim();
  if (!reportId || !["none", "remove_product", "suspend_store", "warn_vendor"].includes(action) || !["open", "reviewing", "resolved", "dismissed"].includes(status)) {
    throw new Error("Invalid report moderation request.");
  }
  const { data: report, error: reportError } = await supabase.from("reports").select("id, product_id, store_id").eq("id", reportId).single();
  if (reportError || !report) throw new Error("The report could not be found.");
  let storeId = report.store_id as string | null;
  if (report.product_id) {
    const { data: product, error } = await supabase.from("products").select("id, store_id").eq("id", report.product_id).maybeSingle();
    if (error) throw new Error(error.message);
    if (product) storeId = product.store_id;
  }
  if (action === "remove_product") {
    if (!report.product_id) throw new Error("This report does not refer to a product.");
    const { error } = await supabase.from("products").update({ availability: "archived" }).eq("id", report.product_id);
    if (error) throw new Error(error.message);
  }
  if (action === "suspend_store") {
    if (!storeId) throw new Error("No store is associated with this report.");
    const { error } = await supabase.from("stores").update({ status: "suspended" }).eq("id", storeId);
    if (error) throw new Error(error.message);
  }
  if (action === "warn_vendor") {
    if (!storeId || !message || message.length > 2000) throw new Error("Enter a warning message of up to 2,000 characters.");
    const { error } = await supabase.from("vendor_warnings").insert({ store_id: storeId, admin_id: user.id, message });
    if (error) throw new Error(error.message);
  }
  const { error: updateError } = await supabase.from("reports").update({ status }).eq("id", reportId);
  if (updateError) throw new Error(updateError.message);
  revalidatePath("/admin");
  revalidatePath("/vendor/products");
  if (storeId) {
    const { data: store } = await supabase.from("stores").select("slug").eq("id", storeId).maybeSingle();
    if (store?.slug) revalidatePath("/store/" + store.slug);
  }
}
