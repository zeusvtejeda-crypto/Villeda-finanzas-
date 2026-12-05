import { ImageResponse } from "next/og";
import { bySlug } from "@/data/properties";
import { precioTxt } from "@/lib/format";
export const alt = "Propiedad en Nayarit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug);
  return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#0b0b0c", color: "#f6f2ea", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, fontFamily: "serif" }}><div style={{ fontSize: 22, letterSpacing: 6, color: "#c9b08a" }}>{`${p?.tipo ?? ""} · ${p?.operacion === "Renta" ? "EN RENTA" : "EN VENTA"}`}</div><div style={{ fontSize: 80, marginTop: 20, lineHeight: 1.05 }}>{p?.nombre ?? "Propiedad"}</div><div style={{ fontSize: 48, marginTop: 20, color: "#c9b08a" }}>{p ? precioTxt(p) : ""}</div><div style={{ fontSize: 26, marginTop: 30, color: "#8d8a84" }}>Joan Sebastián | Bienes Raíces</div></div>, size);
}
