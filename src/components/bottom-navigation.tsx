import Link from "next/link";
import { Home, Store, PlusCircle, Settings } from "lucide-react";
export default function BottomNavigation({ isVendor }: { isVendor: boolean }) {
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/stores", label: "Vendors", icon: Store },
    ...(isVendor ? [{ href: "/vendor/products", label: "Post", icon: PlusCircle }] : []),
    { href: "/settings", label: "Settings", icon: Settings },
  ];
  return <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--line)] bg-white/95 shadow-[0_-8px_30px_rgba(20,45,28,.08)] backdrop-blur">
    <div className="mx-auto flex max-w-xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
      {items.map(({href,label,icon:Icon})=><Link key={href} href={href} className="flex min-w-0 flex-1 flex-col items-center gap-1 py-3 text-[11px] font-semibold text-slate-600 transition hover:text-[var(--brand)]">
        <Icon size={22} strokeWidth={2.1}/><span>{label}</span>
      </Link>)}
    </div>
  </nav>;
}
