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
