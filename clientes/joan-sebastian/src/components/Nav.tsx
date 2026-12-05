"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavHidden } from "./Motion";
import { Heart, Menu, X, MessageCircle, GitCompareArrows } from "lucide-react";
import { site, waLink } from "@/lib/site";
import { useCompare, useFavs } from "@/lib/store";
const links = [["Propiedades", "/propiedades"], ["Inversión", "/#inversion"], ["Asesoría", "/#asesoria"], ["Créditos", "/#creditos"], ["Nosotros", "/#nosotros"], ["Contacto", "/#contacto"]];
export default function Nav() {
  const [open, setOpen] = useState(false);
  const hidden = useNavHidden() && !open;
  const [f] = useFavs(); const [c] = useCompare();
  return (
    <motion.header className="fixed inset-x-0 top-3 z-50 px-3 md:top-5 md:px-6" initial={{ y: -90, opacity: 0 }} animate={{ y: hidden ? -110 : 0, opacity: 1 }} transition={{ duration: 0.6, delay: hidden ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}>
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-5 py-2.5 md:px-7" aria-label="Principal">
        <Link href="/" className="font-serif text-lg leading-none md:text-xl" onClick={() => setOpen(false)}>Joan Sebastián<span className="ml-2 hidden text-[10px] uppercase tracking-[0.22em] text-stone sm:inline">Bienes Raíces</span></Link>
        <ul className="hidden items-center gap-7 text-sm lg:flex">{links.map(([l, h]) => <li key={l}><Link href={h} className="transition hover:text-stone">{l}</Link></li>)}</ul>
        <div className="flex items-center gap-1.5">
          <Link href="/comparar" aria-label="Comparador" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-obsidian/5"><GitCompareArrows size={18} />{c.length > 0 && <i className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-obsidian px-1 text-[9px] not-italic text-ivory">{c.length}</i>}</Link>
          <Link href="/favoritos" aria-label="Favoritos" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-obsidian/5"><Heart size={18} />{f.length > 0 && <i className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-champagne px-1 text-[9px] not-italic text-obsidian">{f.length}</i>}</Link>
          <a href={waLink("Hola Joan, vi tu sitio web y me interesa una asesoría inmobiliaria.")} target="_blank" rel="noopener" className="btn btn-dark hidden !py-2.5 md:inline-flex"><MessageCircle size={15} />WhatsApp</a>
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-obsidian/5 lg:hidden" aria-label="Menú" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="glass mx-auto mt-2 max-w-7xl rounded-[2rem] p-6 lg:hidden">
            <ul className="space-y-1">{links.map(([l, h]) => <li key={l}><Link href={h} onClick={() => setOpen(false)} className="block py-3 font-serif text-3xl">{l}</Link></li>)}</ul>
            <a href={waLink("Hola Joan, me interesa una asesoría inmobiliaria.")} className="btn btn-dark mt-4 w-full"><MessageCircle size={16} />Escribir por WhatsApp</a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
