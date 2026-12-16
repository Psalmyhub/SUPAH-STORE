'use server';

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/vendor/login?next=/admin/ads");
  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (error || profile?.role !== "admin") redirect("/");
  return { supabase, user };
}

export async function createHomepageAd(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const file = formData.get("media");
  const startsAtText = String(formData.get("starts_at") ?? "").trim();
  const endsAtText = String(formData.get("ends_at") ?? "").trim();
  const isActive = formData.get("is_active") === "on";

  if (!title || title.length > 120) throw new Error("Enter an advert title (maximum 120 characters).");
  if (description.length > 500) throw new Error("Advert description must be 500 characters or fewer.");
  if (!(file instanceof File) || file.size === 0) throw new Error("Choose an image or video to upload.");
  const imageTypes = ["image/jpeg", "image/png", "image/webp"];
  const videoTypes = ["video/mp4", "video/webm"];
  if (![...imageTypes, ...videoTypes].includes(file.type)) throw new Error("Use JPG, PNG, WebP, MP4 or WebM media.");
  const isVideo = videoTypes.includes(file.type);
  const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxSize) throw new Error(isVideo ? "Videos must be 50 MB or smaller." : "Images must be 5 MB or smaller.");

  const startsAt = startsAtText ? new Date(startsAtText) : new Date();
  const endsAt = endsAtText ? new Date(endsAtText) : null;
  if (!Number.isFinite(startsAt.getTime()) || (endsAt && !Number.isFinite(endsAt.getTime())) || (endsAt && endsAt <= startsAt)) {
    throw new Error("Check the advert start and end dates.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || (isVideo ? "mp4" : "jpg");
  const path = "admin/" + randomUUID() + "." + ext;
  const { error: uploadError } = await supabase.storage.from("homepage-ads").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error("Advert media upload failed: " + uploadError.message);
  const { data: publicUrl } = supabase.storage.from("homepage-ads").getPublicUrl(path);

  const { error: insertError } = await supabase.from("homepage_ads").insert({
    title,
    description: description || null,
    media_url: publicUrl.publicUrl,
    media_path: path,
    media_type: isVideo ? "video" : "image",
    is_active: isActive,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt?.toISOString() ?? null,
    created_by: user.id,
  });
  if (insertError) {
    await supabase.storage.from("homepage-ads").remove([path]);
    throw new Error("The advert could not be saved: " + insertError.message);
  }
  revalidatePath("/");
  revalidatePath("/admin/ads");
  redirect("/admin/ads?created=1");
}

export async function toggleHomepageAd(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("ad_id") ?? "");
  const isActive = String(formData.get("is_active") ?? "") === "true";
  if (!id) throw new Error("Missing advert.");
  const { error } = await supabase.from("homepage_ads").update({ is_active: !isActive }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin/ads");
}

export async function deleteHomepageAd(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("ad_id") ?? "");
  if (!id) throw new Error("Missing advert.");
  const { data: ad, error: loadError } = await supabase.from("homepage_ads").select("id, media_path").eq("id", id).single();
  if (loadError || !ad) throw new Error("The advert could not be found.");
  const { error: deleteError } = await supabase.from("homepage_ads").delete().eq("id", id);
  if (deleteError) throw new Error(deleteError.message);
  const { error: storageError } = await supabase.storage.from("homepage-ads").remove([ad.media_path]);
  if (storageError) throw new Error("Advert removed, but its media file could not be deleted: " + storageError.message);
  revalidatePath("/");
  revalidatePath("/admin/ads");
}
