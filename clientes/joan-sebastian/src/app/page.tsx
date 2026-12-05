import Link from "next/link";
import { ArrowUpRight, FileCheck2, Handshake, KeyRound, Landmark, Scale, Search } from "lucide-react";
import { propiedades } from "@/data/properties";
import { money } from "@/lib/format";
import { site, waLink } from "@/lib/site";
import Reveal from "@/components/Reveal";
import PropertyCard from "@/components/PropertyCard";
import HeroSearch from "@/components/HeroSearch";
import Mortgage from "@/components/Mortgage";
import { ContactTabs } from "@/components/Forms";
import Placeholder from "@/components/Placeholder";
import { HeroBg, HeroTitle, ScrollHint } from "@/components/Motion";

const cats = [
  ["Casas en venta", "/propiedades?tipo=Casa&op=Venta", (p: typeof propiedades[0]) => p.tipo === "Casa" && p.operacion === "Venta"],
  ["Departamentos", "/propiedades?tipo=Departamento", (p: typeof propiedades[0]) => p.tipo === "Departamento"],
  ["Terrenos", "/propiedades?tipo=Terreno", (p: typeof propiedades[0]) => p.tipo === "Terreno"],
  ["Propiedades en renta", "/propiedades?op=Renta", (p: typeof propiedades[0]) => p.operacion === "Renta"],
  ["Espacios comerciales", "/propiedades?tipo=Comercial", (p: typeof propiedades[0]) => p.tipo === "Comercial"],
] as const;

export default function Home() {
  const dest = propiedades.filter((p) => p.destacada);
  const inv = propiedades.filter((p) => p.inversion);
  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-obsidian px-6 pb-16 pt-32 text-ivory md:px-12">
        <HeroBg><svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden>
          <g fill="none" stroke="#c9b08a" strokeWidth="1"><path d="M700 800V260l200-120 200 120v540M700 260h400M780 800V520h40v280M960 360h60v80h-60zM780 360h60v80h-60z"/><path d="M450 800V420h200v380M450 420l100-70 100 70"/><path d="M0 800h1200"/><circle cx="1000" cy="110" r="40"/></g>
        </svg></HeroBg>
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl">
          <Reveal delay={1.9}><p className="eyebrow !text-champagne">Bienes raíces · Nayarit</p></Reveal>
          <HeroTitle text="Encuentra el lugar donde comienza tu próxima historia." />
          <Reveal delay={2.5}><p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">Propiedades exclusivas, oportunidades de inversión y asesoría inmobiliaria personalizada en Nayarit.</p></Reveal>
          <Reveal delay={2.7} className="mt-10 flex flex-col gap-6">
            <HeroSearch />
            <div className="flex flex-wrap gap-3">
              <Link href="/propiedades" className="btn btn-light">Explorar propiedades</Link>
              <Link href="/#contacto" className="btn border border-white/30 hover:bg-white/10">Agendar una visita</Link>
            </div>
          </Reveal>
        </div>
        <ScrollHint />
      </section>

      {/* DESTACADAS */}
      <section className="mx-auto max-w-7xl px-6 py-28 md:px-12">
        <Reveal className="mb-14 flex items-end justify-between"><div><p className="eyebrow">Selección</p><h2 className="h-display mt-3 text-4xl md:text-6xl">Propiedades destacadas</h2></div><Link href="/propiedades" className="hidden items-center gap-1 text-sm md:flex">Ver catálogo completo <ArrowUpRight size={16} /></Link></Reveal>
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-12">
          {dest.slice(0, 5).map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 0.08} className={["md:col-span-7", "md:col-span-5 md:mt-24", "md:col-span-4", "md:col-span-4 md:mt-12", "md:col-span-4"][i]}><PropertyCard p={p} tall={i === 1} /></Reveal>
          ))}
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="bg-sand/50 px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal><p className="eyebrow">Catálogo</p><h2 className="h-display mt-3 text-4xl md:text-6xl">Explora por tipo</h2></Reveal>
          <ul className="mt-14 divide-y divide-obsidian/15 border-y border-obsidian/15">
            {cats.map(([t, href, fn], i) => {
              const l = propiedades.filter(fn); const prices = l.map((p) => p.precio).filter((x): x is number => !!x);
              return (
                <Reveal key={t} delay={i * 0.05}><li><Link href={href} className="group flex items-baseline justify-between gap-6 py-7 transition-all hover:px-3">
                  <span className="font-serif text-3xl transition group-hover:text-stone md:text-5xl">{t}</span>
                  <span className="flex items-center gap-4 text-sm text-stone"><span className="hidden sm:inline">{l.length} {l.length === 1 ? "inmueble" : "inmuebles"}{prices.length ? ` · desde ${money(Math.min(...prices))}` : ""}</span><ArrowUpRight className="transition group-hover:-translate-y-1 group-hover:translate-x-1" /></span>
                </Link></li></Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* INVERSIÓN */}
      <section id="inversion" className="scroll-mt-24 bg-obsidian px-6 py-28 text-ivory md:px-12">
        <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-[1fr_1.3fr]">
          <Reveal><p className="eyebrow !text-champagne">Inversión</p><h2 className="h-display mt-3 text-4xl md:text-6xl">Oportunidades de inversión</h2>
            <p className="mt-6 max-w-md leading-relaxed text-ivory/60">Terrenos y desarrollos seleccionados en Nayarit para quienes buscan patrimonio a largo plazo. Cada operación se acompaña de análisis de ubicación, situación legal y documentación.</p>
            <a href={waLink("Hola Joan, me interesa conocer oportunidades de inversión inmobiliaria en Nayarit.")} className="btn btn-light mt-8">Hablar con el asesor</a></Reveal>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {inv.map((p) => <li key={p.id}><Link href={`/propiedades/${p.slug}`} className="group flex items-center justify-between gap-4 py-5"><span><span className="block font-serif text-xl group-hover:text-champagne">{p.nombre}</span><span className="text-xs text-ivory/50">{p.ubicacion ?? "Nayarit"}</span></span><span className="whitespace-nowrap font-serif">{p.precio ? money(p.precio) : "Consultar"}</span></Link></li>)}
          </ul>
        </div>
      </section>

      {/* ASESORÍA */}
      <section id="asesoria" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-12">
        <Reveal><p className="eyebrow">Asesoría inmobiliaria</p><h2 className="h-display mt-3 max-w-3xl text-4xl md:text-6xl">Acompañamiento en cada etapa de la operación.</h2></Reveal>
        <div className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {[[Search, "Búsqueda a tu medida", "Definimos presupuesto, zona y prioridades para mostrarte solo lo que tiene sentido."], [Scale, "Revisión documental", "Verificamos escrituras, gravámenes y situación del inmueble antes de avanzar."], [Handshake, "Negociación", "Representamos tus intereses para cerrar en condiciones justas."], [KeyRound, "Entrega y seguimiento", "Te acompañamos hasta la firma y la entrega de llaves."]].map(([I, t, d], i) => {
            const Icon = I as typeof Search; return (
              <Reveal key={i as number} variant={(i as number) % 2 ? "right" : "left"} delay={(i as number) * 0.07}><div className="flex gap-5 border-t border-obsidian/15 pt-6"><span className="font-serif text-4xl text-champagne">0{(i as number) + 1}</span><div><h3 className="flex items-center gap-2 font-serif text-2xl"><Icon size={18} className="text-stone" />{t as string}</h3><p className="mt-2 text-stone">{d as string}</p></div></div></Reveal>);
          })}
        </div>
      </section>

      {/* CRÉDITOS */}
      <section id="creditos" className="scroll-mt-24 bg-sand/50 px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal><p className="eyebrow">Financiamiento</p><h2 className="h-display mt-3 max-w-3xl text-4xl md:text-6xl">Orientación sobre créditos Infonavit y bancarios.</h2>
            <p className="mt-6 max-w-2xl text-stone">Te orientamos para identificar qué esquema se ajusta a tu situación: crédito Infonavit, crédito bancario o la combinación de ambos. La aprobación y las condiciones dependen de cada institución.</p></Reveal>
          <div className="mt-8 grid gap-6 text-sm sm:grid-cols-3">
            {[[Landmark, "Crédito bancario"], [FileCheck2, "Crédito Infonavit"], [Handshake, "Infonavit + bancario"]].map(([I, t], i) => { const Icon = I as typeof Landmark; return <div key={i} className="flex items-center gap-3 border-t border-obsidian/15 pt-4"><Icon size={18} className="text-champagne" />{t as string}</div>; })}
          </div>
          <Reveal variant="scale" className="mt-14 rounded-[2rem] bg-white/50 p-6 md:p-10"><h3 className="mb-8 font-serif text-3xl">Simulador hipotecario orientativo</h3><Mortgage /></Reveal>
        </div>
      </section>

      {/* NOSOTROS */}
      <section id="nosotros" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-14 px-6 py-28 md:grid-cols-2 md:px-12">
        <Reveal variant="mask"><div className="aspect-[4/5] overflow-hidden rounded-[2rem]"><Placeholder tipo="Casa" label="Retrato oficial pendiente" /></div></Reveal>
        <Reveal variant="right" delay={0.1}><p className="eyebrow">Acerca de</p><h2 className="h-display mt-3 text-4xl md:text-6xl">Joan Sebastián</h2>
          <p className="mt-6 leading-relaxed text-stone">Asesor inmobiliario en Nayarit. Atiende la compra, venta y renta de casas, departamentos, terrenos y espacios comerciales, con trato directo y personalizado en cada etapa.</p>
          <p className="mt-4 leading-relaxed text-stone">Disponible por WhatsApp para resolver dudas, compartir información de cada propiedad y coordinar visitas.</p>
          <a href={waLink("Hola Joan, quiero platicar contigo sobre una propiedad.")} className="btn btn-dark mt-8">Escribirle por WhatsApp</a></Reveal>
      </section>

      {/* CONTACTO */}
      <section id="contacto" className="scroll-mt-24 bg-obsidian px-6 py-28 text-ivory md:px-12">
        <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-[1fr_1.2fr]">
          <Reveal><p className="eyebrow !text-champagne">Contacto</p><h2 className="h-display mt-3 text-4xl md:text-6xl">Hablemos de tu próxima propiedad.</h2>
            <ul className="mt-8 space-y-2 text-ivory/70"><li>{site.region}</li><li>{site.phone || "Teléfono por confirmar"}</li><li>{site.email || "Correo por confirmar"}</li></ul>
            <a href={waLink("Hola Joan, me gustaría recibir información.")} className="btn btn-light mt-8">WhatsApp directo</a></Reveal>
          <Reveal variant="scale" delay={0.1} className="rounded-[2rem] bg-ivory p-6 text-obsidian md:p-10"><ContactTabs /></Reveal>
        </div>
      </section>
    </>
  );
}
