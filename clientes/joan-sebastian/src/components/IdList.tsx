"use client";
import Link from "next/link";
import { Fragment } from "react";
import { propiedades } from "@/data/properties";
import { useCompare, useFavs } from "@/lib/store";
import { precioTxt } from "@/lib/format";
import PropertyCard from "./PropertyCard";
const Empty = ({ t }: { t: string }) => <div className="py-24 text-center"><p className="font-serif text-2xl text-stone">{t}</p><Link href="/propiedades" className="btn btn-dark mt-6">Explorar propiedades</Link></div>;
export function Favs() {
  const [f] = useFavs(); const l = propiedades.filter((p) => f.includes(p.id));
  return l.length ? <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{l.map((p) => <PropertyCard key={p.id} p={p} />)}</div> : <Empty t="Aún no guardas propiedades." />;
}
export function Compare() {
  const [c, t] = useCompare(); const l = c.map((id) => propiedades.find((p) => p.id === id)!).filter(Boolean);
  if (!l.length) return <Empty t="Elige hasta 3 propiedades para compararlas." />;
  const rows: [string, (p: (typeof l)[0]) => string][] = [["Precio", precioTxt], ["Operación", (p) => p.operacion], ["Tipo", (p) => p.tipo], ["Ubicación", (p) => p.ubicacion ?? "Por confirmar"], ["Características", (p) => p.caracteristicas.join(", ") || "Por confirmar"], ["Disponibilidad", (p) => p.disponibilidad]];
  return (
    <div className="overflow-x-auto"><div className="grid min-w-[640px] gap-y-px bg-obsidian/10" style={{ gridTemplateColumns: `140px repeat(${l.length},1fr)` }}>
      <div className="bg-ivory" />{l.map((p) => <div key={p.id} className="bg-ivory p-4"><Link href={`/propiedades/${p.slug}`} className="font-serif text-2xl">{p.nombre}</Link><button onClick={() => t(p.id)} className="mt-1 block text-xs text-stone underline">Quitar</button></div>)}
      {rows.map(([k, fn]) => <Fragment key={k}><div className="bg-ivory p-4 text-xs uppercase tracking-widest text-stone">{k}</div>{l.map((p) => <div key={p.id} className="bg-ivory p-4 text-sm">{fn(p)}</div>)}</Fragment>)}
    </div></div>
  );
}
