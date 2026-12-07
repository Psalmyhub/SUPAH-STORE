import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Supah Store — Discover businesses. Shop local.", template: "%s | Supah Store" },
  description: "Discover Nigerian businesses, explore their products and order directly through WhatsApp.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}