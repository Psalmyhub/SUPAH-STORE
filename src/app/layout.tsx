import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import BottomNavigation from "@/components/bottom-navigation";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Supah Store — Discover businesses. Shop local.", template: "%s | Supah Store" },
  description: "Discover Nigerian businesses, explore their products and order directly through WhatsApp.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let isVendor = false;
  if (user) {
    const { data: store } = await supabase.from("stores").select("status").eq("owner_id", user.id).maybeSingle();
    isVendor = store?.status === "approved";
  }
  return <html lang="en"><body className="pb-20">{children}<BottomNavigation isVendor={isVendor}/></body></html>;
}