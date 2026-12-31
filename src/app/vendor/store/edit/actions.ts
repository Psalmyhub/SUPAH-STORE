'use server';
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
export async function updateStoreProfile(formData:FormData){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/vendor/login");
 const {data:store,error:loadError}=await supabase.from("stores").select("id,slug,status").eq("owner_id",user.id).maybeSingle();
 if(loadError||!store) throw new Error("Your store could not be loaded."); if(store.status!=="approved") throw new Error("Only approved vendors can edit their public store.");
 const val=(k:string,max:number)=>{const s=String(formData.get(k)??"").trim();if(s.length>max)throw new Error("A field exceeds its allowed length.");return s;};
 const name=val("store_name",100), whatsapp=val("whatsapp_number",30).replace(/[\\s()+-]/g,""), phone=val("phone_number",30).replace(/[\\s()+-]/g,"");
 if(!name||!/^[1-9][0-9]{7,14}$/.test(whatsapp)||(phone&&!/^[1-9][0-9]{7,14}$/.test(phone)))throw new Error("Enter a valid store name and phone numbers with country code.");
 const url=(k:string)=>{const s=val(k,500);if(!s)return null;try{const u=new URL(s);if(u.protocol!=="https:")throw 0;return u.toString();}catch{throw new Error("Social links must be valid HTTPS URLs.");}};
 const u1=url("social_page_url_1"),u2=url("social_page_url_2"); if(u1&&u2&&u1===u2)throw new Error("Provide two different social page links.");
 const {error}=await supabase.from("stores").update({store_name:name,description:val("description",2000)||null,whatsapp_number:whatsapp,phone_number:phone||null,state:val("state",100),city:val("city",100),local_area:val("local_area",120),address:val("address",300)||null,social_page_url_1:u1,social_page_url_2:u2}).eq("id",store.id);
 if(error)throw new Error(error.message); revalidatePath("/");revalidatePath("/search");revalidatePath("/store/"+store.slug);revalidatePath("/vendor/store/edit");revalidatePath("/vendor/products");redirect("/vendor/products?storeUpdated=1");
}