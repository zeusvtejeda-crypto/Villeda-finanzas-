import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, MessageCircle, ArrowLeft, Info } from "lucide-react";
import { propiedades, bySlug } from "@/data/properties";
import { money, precioTxt } from "@/lib/format";
import { site, waLink } from "@/lib/site";
import PropertyMedia from "@/components/PropertyMedia";
import Placeholder from "@/components/Placeholder";
import { CompareButton, FavButton, ShareButton } from "@/components/Actions";
import { VisitForm } from "@/components/Forms";
import Mortgage from "@/components/Mortgage";
import PropertyCard from "@/components/PropertyCard";
import Image from "next/image";

export const generateStaticParams = () => propiedades.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug); if (!p) return {};
  const title = `${p.nombre}: ${p.tipo} en ${p.operacion.toLowerCase()}${p.ubicacion ? ` en ${p.ubicacion}` : " en Nayarit"}`;
  const description = `${p.descripcion ? p.descripcion + " " : ""}${p.nombre}, ${p.tipo.toLowerCase()} en ${p.operacion.toLowerCase()} en Nayarit. ${precioTxt(p)}. Agenda tu visita con Joan Sebastián.`;
  return { title, description, alternates: { canonical: `/propiedades/${p.slug}` }, openGraph: { title, description, url: `/propiedades/${p.slug}`, type: "website" }, twitter: { card: "summary_large_image", title, description } };
}
export default async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug); if (!p) notFound();
  const rel = propiedades.filter((x) => x.id !== p.id && x.tipo === p.tipo && x.operacion === p.operacion).slice(0, 3);
  const msg = `Hola Joan, me interesa ${p.nombre} [${p.id}] (${precioTxt(p)}). ¿Me das más información?`;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.nombre, description: p.descripcion ?? `${p.tipo} en ${p.operacion.toLowerCase()} en Nayarit`, sku: p.id, url: `${site.url}/propiedades/${p.slug}`, ...(p.precio != null && { offers: { "@type": "Offer", priceCurrency: "MXN", price: p.precio, availability: "https://schema.org/InStock" } }) };
  const gal = p.fotos.length ? p.fotos : [];
  return (
    <article className="mx-auto max-w-7xl px-6 pb-28 pt-32 md:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Link href="/propiedades" className="inline-flex items-center gap-2 text-sm text-stone hover:text-obsidian"><ArrowLeft size={15} />Propiedades</Link>
      <div className="mt-6 grid gap-3 md:grid-cols-4 md:grid-rows-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[460px]"><PropertyMedia p={p} priority /></div>
        {[1, 2, 3, 4].map((i) => <div key={i} className="relative hidden aspect-[4/3] overflow-hidden rounded-[1.25rem] md:block">{gal[i] ? <Image src={gal[i]} alt={`${p.nombre}, foto ${i + 1}`} fill sizes="25vw" className="object-cover" /> : <Placeholder tipo={p.tipo} label={`Foto ${i + 1} pendiente`} />}</div>)}
      </div>
      <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow">{p.tipo} · {p.operacion === "Renta" ? "En renta" : "En venta"} · {p.id}</p>
          <h1 className="h-display mt-3 text-4xl md:text-6xl">{p.nombre}</h1>
          <p className="mt-4 flex items-center gap-2 text-stone"><MapPin size={16} />{p.ubicacion ?? "Nayarit · ubicación por confirmar"}</p>
          <p className="mt-8 font-serif text-4xl">{precioTxt(p)}</p>
          {p.precioAnterior && p.precio ? <p className="mt-1 text-sm text-stone">Precio anterior <s>{money(p.precioAnterior)}</s></p> : null}
          {p.descripcion && <p className="mt-8 max-w-xl leading-relaxed text-stone">{p.descripcion}</p>}
          {p.caracteristicas.length > 0 && <ul className="mt-6 flex flex-wrap gap-2">{p.caracteristicas.map((c) => <li key={c} className="rounded-full border border-obsidian/15 px-4 py-1.5 text-sm">{c}</li>)}</ul>}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={waLink(msg)} target="_blank" rel="noopener" className="btn btn-dark"><MessageCircle size={16} />Preguntar por WhatsApp</a>
            <ShareButton slug={p.slug} nombre={p.nombre} /><FavButton id={p.id} /><CompareButton id={p.id} />
          </div>
          <div className="mt-10 flex gap-3 rounded-2xl bg-sand/60 p-5 text-sm text-stone"><Info size={18} className="mt-0.5 shrink-0 text-champagne" /><div><p className="font-medium text-obsidian">Información por confirmar</p><p className="mt-1">{p.pendientes.join(" · ")}.{p.nota ? ` ${p.nota}` : ""}</p></div></div>
          {p.precio && p.operacion === "Venta" && <div className="mt-14"><h2 className="mb-6 font-serif text-3xl">Simula tu crédito</h2><Mortgage precio={p.precio} /></div>}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start"><div className="rounded-[2rem] bg-white/60 p-6 ring-1 ring-obsidian/10 md:p-8"><h2 className="mb-5 font-serif text-3xl">Solicitar visita</h2><VisitForm id={p.id} nombre={p.nombre} /></div></aside>
      </div>
      {rel.length > 0 && <section className="mt-28"><h2 className="mb-10 font-serif text-3xl">Propiedades similares</h2><div className="grid gap-8 sm:grid-cols-3">{rel.map((r) => <PropertyCard key={r.id} p={r} />)}</div></section>}
    </article>
  );
}
