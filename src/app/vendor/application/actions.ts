'use server';

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const SOCIAL_PLATFORMS = ["Instagram", "Facebook", "TikTok", "X", "YouTube", "LinkedIn", "Other"] as const;

function requiredText(formData: FormData, key: string, label: string, max = 200) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value || value.length > max) throw new Error(`Enter a valid ${label} (maximum ${max} characters).`);
  return value;
}

function optionalText(formData: FormData, key: string, max = 300) {
  const value = String(formData.get(key) ?? "").trim();
  if (value.length > max) throw new Error("One of the optional fields is too long.");
  return value || null;
}

function validSocialUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname.includes("."));
  } catch {
    return false;
  }
}

export async function submitBusinessApplication(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login");

  const { data: existing, error: existingError } = await supabase
    .from("stores").select("id").eq("owner_id", user.id).maybeSingle();
  if (existingError) throw new Error("We couldn't verify your existing application. Please contact support.");
  if (existing) redirect("/vendor/application");

  const storeName = requiredText(formData, "store_name", "business/store name", 100);
  const description = optionalText(formData, "description", 2000);
  const categoryId = optionalText(formData, "category_id", 80);
  const state = requiredText(formData, "state", "state", 100);
  const city = requiredText(formData, "city", "city", 100);
  const address = optionalText(formData, "address", 300);
  const rawWhatsapp = requiredText(formData, "whatsapp_number", "WhatsApp number", 30);
  const whatsapp = rawWhatsapp.replace(/[\\s()+-]/g, "");
  if (!/^[1-9][0-9]{7,14}$/.test(whatsapp)) {
    throw new Error("Enter your WhatsApp number with country code, e.g. 2348012345678.");
  }
  const rawPhone = optionalText(formData, "phone_number", 30);
  const phone = rawPhone ? rawPhone.replace(/[\\s()+-]/g, "") : null;
  if (phone && !/^[1-9][0-9]{7,14}$/.test(phone)) throw new Error("Enter a valid business phone number with country code.");

  const ownerSocialPlatform = requiredText(formData, "owner_social_platform", "owner social platform", 30);
  if (!SOCIAL_PLATFORMS.includes(ownerSocialPlatform as typeof SOCIAL_PLATFORMS[number])) {
    throw new Error("Choose a valid social media platform.");
  }
  const ownerSocialHandle = requiredText(formData, "owner_social_handle", "owner social media handle", 100).replace(/^@/, "");
  const socialUrl1 = requiredText(formData, "social_page_url_1", "first business social page link", 500);
  const socialUrl2 = requiredText(formData, "social_page_url_2", "second business social page link", 500);
  if (!validSocialUrl(socialUrl1) || !validSocialUrl(socialUrl2)) {
    throw new Error("Both business social page links must be valid HTTPS URLs.");
  }
  if (socialUrl1.toLowerCase() === socialUrl2.toLowerCase()) {
    throw new Error("Please provide two different business social page links.");
  }

  const baseSlug = storeName.toLowerCase().normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!baseSlug) throw new Error("Choose a business name that can be used for a store URL.");

  let slug = baseSlug;
  for (let suffix = 2; ; suffix++) {
    const { data: match, error } = await supabase.from("stores").select("id").eq("slug", slug).maybeSingle();
    if (error) throw new Error("We couldn't prepare your store URL. Please try again.");
    if (!match) break;
    slug = `${baseSlug}-${suffix}`;
    if (suffix > 100) throw new Error("This store name is unavailable. Please choose another name.");
  }

  const { error: insertError } = await supabase.from("stores").insert({
    owner_id: user.id,
    store_name: storeName,
    slug,
    description,
    category_id: categoryId,
    state,
    city,
    address,
    whatsapp_number: whatsapp,
    phone_number: phone,
    owner_social_platform: ownerSocialPlatform,
    owner_social_handle: ownerSocialHandle,
    social_page_url_1: socialUrl1,
    social_page_url_2: socialUrl2,
    status: "pending"
  });

  if (insertError) throw new Error(insertError.message);
  revalidatePath("/admin");
  revalidatePath("/vendor/application");
  redirect("/vendor/application");
}
