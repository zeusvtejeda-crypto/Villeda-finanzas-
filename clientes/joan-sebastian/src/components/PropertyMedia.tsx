import Image from "next/image";
import type { Propiedad } from "@/lib/types";
import Placeholder from "./Placeholder";
export default function PropertyMedia({ p, priority }: { p: Propiedad; priority?: boolean }) {
  if (p.fotos[0]) return <Image src={p.fotos[0]} alt={`${p.nombre}, ${p.tipo} en ${p.operacion.toLowerCase()} en Nayarit`} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" priority={priority} />;
  return <Placeholder tipo={p.tipo} />;
}
