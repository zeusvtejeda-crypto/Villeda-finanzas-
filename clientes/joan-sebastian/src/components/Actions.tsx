"use client";
import { Heart, GitCompareArrows, Share2, Check } from "lucide-react";
import { useState } from "react";
import { useCompare, useFavs } from "@/lib/store";
import { site } from "@/lib/site";
const b = "grid h-10 w-10 place-items-center rounded-full border transition active:scale-90";
export function FavButton({ id, dark }: { id: string; dark?: boolean }) {
  const [f, t] = useFavs(); const on = f.includes(id);
  return <button aria-label={on ? "Quitar de favoritos" : "Guardar en favoritos"} aria-pressed={on} onClick={(e) => { e.preventDefault(); t(id); }} className={`${b} ${on ? "border-champagne bg-champagne text-obsidian" : dark ? "border-white/30 text-white hover:bg-white/10" : "border-obsidian/20 hover:bg-obsidian/5"}`}><Heart size={16} fill={on ? "currentColor" : "none"} /></button>;
}
export function CompareButton({ id }: { id: string }) {
  const [c, t] = useCompare(); const on = c.includes(id);
  return <button aria-label={on ? "Quitar del comparador" : "Comparar"} aria-pressed={on} title={!on && c.length >= 3 ? "Máximo 3 propiedades" : "Comparar"} onClick={(e) => { e.preventDefault(); t(id); }} className={`${b} ${on ? "border-obsidian bg-obsidian text-ivory" : "border-obsidian/20 hover:bg-obsidian/5"}`}><GitCompareArrows size={16} /></button>;
}
export function ShareButton({ slug, nombre }: { slug: string; nombre: string }) {
  const [ok, setOk] = useState(false);
  const go = async () => {
    const url = `${site.url}/propiedades/${slug}`;
    if (navigator.share) { try { await navigator.share({ title: `${nombre} | ${site.short}`, url }); return; } catch { /* cancelado */ } }
    await navigator.clipboard?.writeText(url); setOk(true); setTimeout(() => setOk(false), 2000);
  };
  return <button onClick={go} className="btn btn-line !px-4 !py-2.5">{ok ? <Check size={15} /> : <Share2 size={15} />}{ok ? "Enlace copiado" : "Compartir"}</button>;
}
