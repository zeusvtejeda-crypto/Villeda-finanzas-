import Link from "next/link";
import { site } from "@/lib/site";
export default function Footer() {
  return (
    <footer className="bg-obsidian px-6 pb-8 pt-20 text-ivory md:px-12">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><p className="font-serif text-3xl">Joan Sebastián</p><p className="eyebrow mt-2 !text-champagne">Bienes Raíces · Nayarit</p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">Propiedades, inversión y asesoría inmobiliaria personalizada en Nayarit.</p></div>
        <div className="text-sm"><p className="eyebrow mb-4">Explorar</p><ul className="space-y-2 text-ivory/80">{[["Propiedades", "/propiedades"], ["Casas en venta", "/propiedades?tipo=Casa&op=Venta"], ["Departamentos", "/propiedades?tipo=Departamento"], ["Terrenos", "/propiedades?tipo=Terreno"], ["Rentas", "/propiedades?op=Renta"]].map(([l, h]) => <li key={l}><Link href={h} className="hover:text-champagne">{l}</Link></li>)}</ul></div>
        <div className="text-sm"><p className="eyebrow mb-4">Contacto</p><ul className="space-y-2 text-ivory/80"><li>{site.region}</li><li>{site.phone || "Teléfono por confirmar"}</li><li>{site.email || "Correo por confirmar"}</li></ul></div>
      </div>
      <div className="mx-auto mt-16 flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-6 text-xs text-ivory/40 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} Joan Sebastián | Bienes Raíces. Precios en MXN sujetos a cambio sin previo aviso y a disponibilidad.</p>
        <p>Developed by {site.developer}</p>
      </div>
    </footer>
  );
}
