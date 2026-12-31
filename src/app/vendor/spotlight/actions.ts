"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitSpotlightProduct(formData: FormData) {
  const productId = String(formData.get("product_id") ?? "").trim();
  if (!productId) redirect("/vendor/spotlight?error=Choose%20a%20product");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");

  const { error } = await supabase.rpc("submit_premium_spotlight_product", { p_product_id: productId });
  if (error) redirect("/vendor/spotlight?error=" + encodeURIComponent(error.message));

  revalidatePath("/");
  revalidatePath("/vendor/spotlight");
  redirect("/vendor/spotlight?submitted=1");
}
