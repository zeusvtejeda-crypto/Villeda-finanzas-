"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { propiedades } from "@/data/properties";
import { tipos } from "@/lib/const";
import PropertyCard from "./PropertyCard";
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ranges: [string, number, number][] = [["Cualquier precio", 0, Infinity], ["Hasta $1.5 M", 0, 1.5e6], ["$1.5 M a $3 M", 1.5e6, 3e6], ["$3 M a $5 M", 3e6, 5e6], ["Más de $5 M", 5e6, Infinity]];
export default function Catalog() {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [tipo, setTipo] = useState(sp.get("tipo") ?? "");
  const [op, setOp] = useState(sp.get("op") ?? "");
  const [zona, setZona] = useState("");
  const [rango, setRango] = useState(0);
  const [orden, setOrden] = useState("");
  const zonas = useMemo(() => [...new Set(propiedades.map((p) => p.ubicacion).filter(Boolean))] as string[], []);
  const list = useMemo(() => {
    let text = norm(q), max = Infinity;
    const m = text.match(/(\d+(?:\.\d+)?)\s*(millones?|mdp|m\b)/);
    if (m) { max = +m[1] * 1e6; text = text.replace(m[0], ""); }
    text = text.replace(/\b(hasta|menos de|menor a|en|de|con|la|el|un|una)\b/g, " ");
    const words = text.split(/\s+/).filter(Boolean);
    const [, lo, hi] = ranges[rango];
    let r = propiedades.filter((p) => {
      const hay = norm([p.nombre, p.tipo, p.operacion === "Renta" ? "renta rentar" : "venta comprar", p.ubicacion ?? "", p.descripcion ?? "", p.id].join(" "));
      if (!words.every((w) => hay.includes(w.replace(/s$/, "")))) return false;
      if (tipo && p.tipo !== tipo) return false;
      if (op && p.operacion !== op) return false;
      if (zona && p.ubicacion !== zona) return false;
      if (p.precio != null && (p.precio < lo || p.precio > hi || p.precio > max)) return false;
      if (p.precio == null && (rango !== 0 || max !== Infinity)) return false;
      return true;
    });
    if (orden) r = [...r].sort((a, b) => ((a.precio ?? Infinity) - (b.precio ?? Infinity)) * (orden === "asc" ? 1 : -1));
    return r;
  }, [q, tipo, op, zona, rango, orden]);
  const S = ({ v, set, children, label }: { v: string | number; set: (s: string) => void; children: React.ReactNode; label: string }) => <select aria-label={label} value={v} onChange={(e) => set(e.target.value)} className="field !rounded-full !bg-transparent !py-2.5">{children}</select>;
  return (
    <>
      <div className="glass sticky top-20 z-30 mb-12 rounded-[2rem] p-3 md:top-24">
        <div className="grid gap-2 md:grid-cols-[2fr_repeat(5,1fr)]">
          <input aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: casa, Xalisco, hasta 3 millones…" className="field !rounded-full !bg-transparent !py-2.5" />
          <S label="Operación" v={op} set={setOp}><option value="">Venta y renta</option><option>Venta</option><option>Renta</option></S>
          <S label="Tipo" v={tipo} set={setTipo}><option value="">Todo tipo</option>{tipos.map((t) => <option key={t}>{t}</option>)}</S>
          <S label="Ubicación" v={zona} set={setZona}><option value="">Toda ubicación</option>{zonas.map((z) => <option key={z}>{z}</option>)}</S>
          <S label="Precio" v={rango} set={(s) => setRango(+s)}>{ranges.map((r, i) => <option key={i} value={i}>{r[0]}</option>)}</S>
          <S label="Ordenar" v={orden} set={setOrden}><option value="">Orden destacado</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option></S>
        </div>
      </div>
      <p className="mb-8 flex items-center gap-2 text-sm text-stone" aria-live="polite"><SlidersHorizontal size={14} />{list.length} {list.length === 1 ? "propiedad" : "propiedades"}</p>
      {list.length ? <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"><AnimatePresence mode="popLayout">{list.map((p, i) => <motion.div key={p.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}><PropertyCard p={p} /></motion.div>)}</AnimatePresence></div>
        : <p className="py-20 text-center font-serif text-2xl text-stone">Sin resultados. Ajusta los filtros o escribe a Joan para búsquedas a medida.</p>}
    </>
  );
}
