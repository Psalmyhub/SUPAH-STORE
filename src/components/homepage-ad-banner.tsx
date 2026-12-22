"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type HomepageAd = {
  id: string;
  title: string;
  description: string | null;
  media_url: string;
  media_type: "image" | "video";
};

export default function HomepageAdBanner({ ads }: { ads: HomepageAd[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const ad = ads[activeIndex];

  useEffect(() => {
    if (!ad) return;
    try {
      const key = "supahstore_ad_viewer_id";
      let viewerId = window.localStorage.getItem(key);
      if (!viewerId) {
        viewerId = window.crypto.randomUUID();
        window.localStorage.setItem(key, viewerId);
      }
      const supabase = createClient();
      void supabase.rpc("record_homepage_ad_view", {
        p_ad_id: ad.id,
        p_viewer_id: viewerId,
      });
    } catch {
      // Advertising remains visible if browser storage or analytics is unavailable.
    }
  }, [ad?.id]);

  if (!ad) {
    return (
      <div className="flex min-h-[210px] items-center justify-center rounded-[28px] border border-dashed border-[#cbdacb] bg-white/70 px-6 py-10 text-center md:min-h-[260px]">
        <div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf3eb] text-[var(--brand)]"><Megaphone size={23} /></span>
          <p className="mt-3 font-extrabold text-[#314438]">Featured promotions</p>
          <p className="mt-1 text-sm text-slate-500">Promotions from Supah Store will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Sponsored promotions" className="relative overflow-hidden rounded-[28px] bg-[#17251c] text-white shadow-[0_24px_70px_rgba(20,50,30,.18)]">
      <div className="grid min-h-[230px] md:min-h-[310px] md:grid-cols-[1.1fr_.9fr]">
        <div className="flex flex-col justify-center p-7 sm:p-10 md:p-12">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-extrabold tracking-[.16em] text-[#d9efdd]"><Megaphone size={13}/> SPONSORED</span>
          <h2 className="mt-5 max-w-xl text-3xl font-black tracking-[-.04em] sm:text-4xl">{ad.title}</h2>
          {ad.description && <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">{ad.description}</p>}
          {ads.length > 1 && <div className="mt-7 flex items-center gap-2">
            <button type="button" aria-label="Previous advert" onClick={() => setActiveIndex((activeIndex - 1 + ads.length) % ads.length)} className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:bg-white/10"><ChevronLeft size={19}/></button>
            <button type="button" aria-label="Next advert" onClick={() => setActiveIndex((activeIndex + 1) % ads.length)} className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:bg-white/10"><ChevronRight size={19}/></button>
            <span className="ml-2 text-xs font-semibold text-white/60">{activeIndex + 1} / {ads.length}</span>
          </div>}
        </div>
        <div className="relative min-h-[190px] bg-black/20 md:min-h-full">
          {ad.media_type === "video"
            ? <video key={ad.id} src={ad.media_url} autoPlay muted loop playsInline controls className="absolute inset-0 h-full w-full object-cover" />
            : <img key={ad.id} src={ad.media_url} alt={ad.title} className="absolute inset-0 h-full w-full object-cover" />}
        </div>
      </div>
    </section>
  );
}
