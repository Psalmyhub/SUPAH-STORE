"use client";

import { useMemo, useState } from "react";
import { Search, MapPin } from "lucide-react";
import { NIGERIAN_CITIES, NIGERIAN_STATES } from "@/lib/nigerian-locations";

type Location = { state: string; city: string };

export default function MarketplaceSearch({
  states = NIGERIAN_STATES,
  locations = NIGERIAN_CITIES,
  compact = false,
  initialQuery = "",
  initialState = "",
  initialCity = "",
}: {
  states?: string[];
  locations?: Location[];
  compact?: boolean;
  initialQuery?: string;
  initialState?: string;
  initialCity?: string;
}) {
  const [selectedState, setSelectedState] = useState(initialState);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const cities = useMemo(() => {
    const stored = locations.filter((item) => !selectedState || item.state === selectedState).map((item) => item.city);
    const official = NIGERIAN_CITIES.filter((item) => !selectedState || item.state === selectedState).map((item) => item.city);
    return [...new Set([...official, ...stored])].sort((a, b) => a.localeCompare(b));
  }, [locations, selectedState]);

  function changeState(value: string) {
    setSelectedState(value);
    setSelectedCity("");
  }

  return (
    <form action="/search" method="get" className={compact
      ? "grid w-full gap-2 rounded-2xl border border-[#e0e7df] bg-white p-2 shadow-[0_12px_40px_rgba(35,65,42,.08)] sm:grid-cols-[minmax(180px,1.5fr)_minmax(130px,1fr)_minmax(130px,1fr)_auto]"
      : "grid w-full gap-2 rounded-2xl border border-[var(--line)] bg-white p-2 shadow-sm sm:grid-cols-[minmax(180px,1.5fr)_minmax(130px,1fr)_minmax(130px,1fr)_auto]"
    }>
      <label className="flex min-w-0 items-center gap-2 px-3">
        <Search className="shrink-0 text-slate-400" size={19} />
        <span className="sr-only">Search for an item</span>
        <input name="q" defaultValue={initialQuery} placeholder="What item are you looking for?" className="min-w-0 w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400" />
      </label>
      <label className="flex items-center gap-2 border-t border-[var(--line)] px-3 sm:border-l sm:border-t-0">
        <MapPin className="shrink-0 text-slate-400" size={17} />
        <span className="sr-only">Filter by state</span>
        <select name="state" value={selectedState} onChange={(event) => changeState(event.target.value)} className="w-full bg-transparent py-3 text-sm text-slate-700 outline-none">
          <option value="">All states & FCT</option>
          {NIGERIAN_STATES.map((state) => <option key={state} value={state}>{state === "FCT" ? "Federal Capital Territory (FCT)" : state}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 border-t border-[var(--line)] px-3 sm:border-l sm:border-t-0">
        <MapPin className="shrink-0 text-slate-400" size={17} />
        <span className="sr-only">Filter by city or capital</span>
        <select name="city" value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)} className="w-full bg-transparent py-3 text-sm text-slate-700 outline-none">
          <option value="">All cities & capitals</option>
          {cities.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 border-t border-[var(--line)] px-3 sm:col-span-3 sm:border-l sm:border-t-0"><MapPin className="shrink-0 text-slate-400" size={17}/><span className="sr-only">Neighbourhood or local area</span><input name="area" defaultValue={initialArea} placeholder="Neighbourhood / local area (e.g. GRA, Lekki Phase 1)" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"/></label>\n      <label className="flex items-center gap-2 border-t border-[var(--line)] px-3 sm:col-span-3 sm:border-l sm:border-t-0"><MapPin className="shrink-0 text-slate-400" size={17}/><span className="sr-only">Neighbourhood or local area</span><input name="area" defaultValue={initialArea} placeholder="Neighbourhood / local area (e.g. GRA, Lekki Phase 1)" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"/></label>\n      <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--brand-dark)]">
        <Search size={17} /> Search
      </button>
    </form>
  );
}
