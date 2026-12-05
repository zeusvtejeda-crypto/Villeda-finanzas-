const env = (v: string | undefined) => (v && v.trim()) || "";
export const site = {
  name: "Joan Sebastián | Bienes Raíces",
  short: "Joan Sebastián",
  tagline: "Bienes raíces en Nayarit",
  url: env(process.env.NEXT_PUBLIC_SITE_URL) || "https://joansebastian-bienesraices.vercel.app",
  region: "Nayarit, México",
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP) || "5213112568847", // número del catálogo de WhatsApp Business (proporcionado por el cliente)
  phone: env(process.env.NEXT_PUBLIC_PHONE),
  email: env(process.env.NEXT_PUBLIC_EMAIL),
  instagram: env(process.env.NEXT_PUBLIC_INSTAGRAM),
  facebook: env(process.env.NEXT_PUBLIC_FACEBOOK),
  developer: "VILLEDA Inc.",
};
export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
