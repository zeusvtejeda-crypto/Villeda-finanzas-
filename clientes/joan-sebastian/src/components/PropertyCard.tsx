import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Propiedad } from "@/lib/types";
import { money, precioTxt } from "@/lib/format";
import PropertyMedia from "./PropertyMedia";
import { CompareButton, FavButton } from "./Actions";
export default function PropertyCard({ p, tall }: { p: Propiedad; tall?: boolean }) {
  return (
    <article className="group transition duration-500 hover:-translate-y-1">
      <Link href={`/propiedades/${p.slug}`} className="block">
        <div className={`relative overflow-hidden rounded-[1.25rem] ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
          <div className="absolute inset-0 transition duration-[1200ms] ease-out group-hover:scale-[1.04]"><PropertyMedia p={p} /></div>
          <span className="glass-dark absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] uppercase tracking-widest text-ivory">{p.operacion === "Renta" ? "En renta" : "En venta"}</span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl leading-snug">{p.nombre}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-stone"><MapPin size={13} />{p.ubicacion ?? "Nayarit · ubicación por confirmar"}</p>
          </div>
          <div className="text-right">
            <p className="whitespace-nowrap font-serif text-lg">{precioTxt(p)}</p>
            {p.precioAnterior && p.precio ? <p className="text-xs text-stone line-through">{money(p.precioAnterior)}</p> : null}
          </div>
        </div>
      </Link>
      <div className="mt-3 flex gap-2"><FavButton id={p.id} /><CompareButton id={p.id} /></div>
    </article>
  );
}
