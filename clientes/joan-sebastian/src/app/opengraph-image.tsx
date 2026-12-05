import { ImageResponse } from "next/og";
export const alt = "Joan Sebastián | Bienes Raíces en Nayarit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OG() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#0b0b0c", color: "#f6f2ea", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, fontFamily: "serif" }}><div style={{ fontSize: 22, letterSpacing: 6, color: "#c9b08a", textTransform: "uppercase" }}>Bienes Raíces · Nayarit</div><div style={{ fontSize: 84, marginTop: 20, lineHeight: 1.05 }}>Joan Sebastián</div><div style={{ fontSize: 34, marginTop: 16, color: "#8d8a84" }}>Propiedades exclusivas y asesoría personalizada</div></div>, size);
}
