import { Suspense } from "react";
import type { Metadata } from "next";
import Catalog from "@/components/Catalog";
export const metadata: Metadata = { title: "Propiedades en venta y renta en Nayarit", description: "Catálogo de casas, departamentos, terrenos y espacios comerciales en Tepic y Nayarit. Filtra por precio, tipo y ubicación.", alternates: { canonical: "/propiedades" } };
export default function Page() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-28 pt-36 md:px-12">
      <p className="eyebrow">Catálogo</p><h1 className="h-display mb-10 mt-3 text-5xl md:text-7xl">Propiedades</h1>
      <Suspense><Catalog /></Suspense>
    </section>
  );
}
