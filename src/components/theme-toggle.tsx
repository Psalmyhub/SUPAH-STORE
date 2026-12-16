"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
export default function ThemeToggle() {
  const [dark,setDark]=useState(false);
  useEffect(()=>{
    const saved=window.localStorage.getItem("supah-theme");
    const prefers=window.matchMedia("(prefers-color-scheme: dark)").matches;
    const enabled=saved?saved==="dark":prefers;
    setDark(enabled);
    document.documentElement.dataset.theme=enabled?"dark":"light";
  },[]);
  function toggle(){
    const next=!dark; setDark(next);
    document.documentElement.dataset.theme=next?"dark":"light";
    window.localStorage.setItem("supah-theme",next?"dark":"light");
  }
  return <button type="button" onClick={toggle} aria-pressed={dark} className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-white p-4 text-left transition hover:border-[var(--brand)]">
    <span className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ed] text-[var(--brand)]">{dark?<Moon size={20}/>:<Sun size={20}/>}</span><span><span className="block font-extrabold">{dark?"Dark mode":"Light mode"}</span><span className="mt-1 block text-xs text-slate-500">Choose how Supah Store looks on this device</span></span></span>
    <span className={"relative h-7 w-12 rounded-full transition "+(dark?"bg-[var(--brand)]":"bg-slate-300")}><span className={"absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all "+(dark?"left-6":"left-1")}/></span>
  </button>;
}
