'use server';
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
export async function submitProductReport(formData:FormData){
 const productId=String(formData.get("product_id")??""); const reason=String(formData.get("reason")??"").trim(); const description=String(formData.get("description")??"").trim();
 if(!productId||!["Misleading listing","Prohibited or unsafe item","Counterfeit or suspected fraud","Spam or duplicate listing","Other"].includes(reason)||description.length>1000) throw new Error("Please choose a valid report reason.");
 const supabase=await createClient();
 const {data:product,error:lookupError}=await supabase.from("products").select("id,store_id,availability,stores!inner(status,slug)").eq("id",productId).eq("availability","available").eq("stores.status","approved").maybeSingle();
 if(lookupError||!product) throw new Error("This product is no longer available to report.");
 const {error}=await supabase.from("reports").insert({product_id:productId,reason,description:description||null});
 if(error) throw new Error("Your report could not be submitted. Please try again.");
 const store=Array.isArray(product.stores)?product.stores[0]:product.stores;
 if(store?.slug) revalidatePath("/store/"+store.slug);
}
