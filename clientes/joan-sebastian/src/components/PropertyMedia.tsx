import Image from "next/image";
import type { Propiedad } from "@/lib/types";
import Placeholder from "./Placeholder";
export default function PropertyMedia({ p, priority }: { p: Propiedad; priority?: boolean }) {
  if (p.fotos[0]) return <><Image src={p.fotos[0]} alt={`${p.nombre}, ${p.tipo} en ${p.operacion.toLowerCase()} en Nayarit${p.ilustrativa ? " (imagen ilustrativa)" : ""}`} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" priority={priority} />{p.ilustrativa && <span className="absolute bottom-3 left-3 rounded-full bg-obsidian/60 px-3 py-1 text-[10px] uppercase tracking-widest text-ivory/90 backdrop-blur">Imagen ilustrativa</span>}</>;
  return <Placeholder tipo={p.tipo} />;
}
