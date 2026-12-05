"use client";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";
export default function HeroSearch() {
  const [q, setQ] = useState(""); const r = useRouter();
  return (
    <form onSubmit={(e) => { e.preventDefault(); r.push(`/propiedades?q=${encodeURIComponent(q)}`); }} className="glass-dark flex w-full max-w-xl items-center gap-3 rounded-full py-2 pl-5 pr-2">
      <Search size={18} className="text-champagne" />
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar propiedades" placeholder="Casa, terreno, colonia o «hasta 2 millones»" className="min-w-0 flex-1 bg-transparent text-sm text-ivory placeholder:text-ivory/40 outline-none" />
      <button className="btn btn-light !py-2.5">Buscar</button>
    </form>
  );
}
