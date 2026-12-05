import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Providers, Intro, ScrollProgress } from "@/components/Motion";
import { site } from "@/lib/site";
export const viewport: Viewport = { themeColor: "#0b0b0c" };
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Joan Sebastián | Bienes Raíces en Nayarit", template: "%s | Joan Sebastián Bienes Raíces" },
  description: "Casas, departamentos, terrenos y rentas en Tepic y Nayarit. Propiedades exclusivas, oportunidades de inversión y asesoría inmobiliaria personalizada, con orientación sobre Infonavit y crédito bancario.",
  keywords: ["bienes raíces Nayarit", "casas en venta Tepic", "departamentos Tepic", "terrenos Nayarit", "inmobiliaria Tepic", "Infonavit", "Joan Sebastián"],
  openGraph: { type: "website", locale: "es_MX", siteName: site.name, url: site.url },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};
export default function Root({ children }: { children: React.ReactNode }) {
  const ld = { "@context": "https://schema.org", "@type": "RealEstateAgent", name: site.name, areaServed: "Nayarit, México", url: site.url, ...(site.phone && { telephone: site.phone }), ...(site.email && { email: site.email }) };
  return (
    <html lang="es-MX"><body>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Providers><Intro /><ScrollProgress /><Nav /><main>{children}</main><Footer /></Providers>
    </body></html>
  );
}
