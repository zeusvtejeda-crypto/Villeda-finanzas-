import type { Metadata } from "next";
import { Compare } from "@/components/IdList";
export const metadata: Metadata = { title: "Comparador", robots: { index: false } };
export default function Page() { return <section className="mx-auto max-w-7xl px-6 pb-28 pt-36 md:px-12"><h1 className="h-display mb-12 text-5xl md:text-7xl">Comparador</h1><Compare /></section>; }
