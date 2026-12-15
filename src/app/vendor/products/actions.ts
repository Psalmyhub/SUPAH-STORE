'use server';
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createProduct(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");
  const { data: store, error: storeError } = await supabase.from("stores").select("id, slug, status").eq("owner_id", user.id).maybeSingle();
  if (storeError) throw new Error("We couldn't load your store. Please try again.");
  if (!store) redirect("/vendor/application");
  if (store.status !== "approved") throw new Error("Your store must be approved before publishing products.");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceText = String(formData.get("price") ?? "").trim();
  const compareText = String(formData.get("compare_at_price") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim() || null;
  const availability = String(formData.get("availability") ?? "available");
  if (!name || name.length > 120) throw new Error("Enter a product name (maximum 120 characters).");
  if (description.length > 3000) throw new Error("Product description is too long.");
  if (!/^\d+(\.\d{1,2})?$/.test(priceText) || !Number.isFinite(Number(priceText))) throw new Error("Enter a valid product price.");
  const price = Number(priceText);
  let compareAtPrice: number | null = null;
  if (compareText) {
    if (!/^\d+(\.\d{1,2})?$/.test(compareText) || Number(compareText) < price) throw new Error("Previous price must be a valid amount equal to or higher than the current price.");
    compareAtPrice = Number(compareText);
  }
  if (!["available", "out_of_stock"].includes(availability)) throw new Error("Choose a valid availability.");

  const baseSlug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!baseSlug) throw new Error("Choose a valid product name.");
  let slug = baseSlug;
  for (let suffix = 2; ; suffix++) {
    const { data: match, error } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
    if (error) throw new Error("We couldn't prepare the product URL.");
    if (!match) break;
    slug = baseSlug + "-" + suffix;
    if (suffix > 100) throw new Error("This product name is unavailable.");
  }

  const images = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (images.length > 8) throw new Error("You can upload a maximum of 8 photos per product.");
  for (const image of images) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) throw new Error("All product photos must be JPG, PNG or WebP.");
    if (image.size > 5 * 1024 * 1024) throw new Error("Each product photo must be 5 MB or smaller.");
  }

  const uploadedPaths: string[] = [];
  for (const image of images) {
    const ext = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
    const path = store.id + "/" + randomUUID() + "." + ext;
    const { error } = await supabase.storage.from("product-images").upload(path, image, { contentType: image.type, upsert: false });
    if (error) {
      if (uploadedPaths.length) await supabase.storage.from("product-images").remove(uploadedPaths);
      throw new Error("Image upload failed: " + error.message);
    }
    uploadedPaths.push(path);
  }

  const { data: product, error: insertError } = await supabase.from("products").insert({
    store_id: store.id, category_id: categoryId, name, slug,
    description: description || null, price, compare_at_price: compareAtPrice, availability,
  }).select("id").single();
  if (insertError || !product) {
    if (uploadedPaths.length) await supabase.storage.from("product-images").remove(uploadedPaths);
    throw new Error(insertError?.message || "We couldn't publish this product.");
  }

  if (uploadedPaths.length) {
    const imageRows = uploadedPaths.map((path, index) => {
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      return { product_id: product.id, image_url: data.publicUrl, sort_order: index };
    });
    const { error } = await supabase.from("product_images").insert(imageRows);
    if (error) {
      await supabase.from("products").delete().eq("id", product.id);
      await supabase.storage.from("product-images").remove(uploadedPaths);
      throw new Error("Product photos could not be saved: " + error.message);
    }
  }
  revalidatePath("/vendor/products");
  revalidatePath("/store/" + store.slug);
  revalidatePath("/");
  redirect("/vendor/products?created=1");
}
