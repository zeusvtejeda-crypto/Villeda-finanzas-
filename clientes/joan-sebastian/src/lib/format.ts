import type { Propiedad } from "./types";
const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const money = (n: number) => mxn.format(n);
export const precioTxt = (p: Propiedad) =>
  p.precio == null ? "Consultar precio" : money(p.precio) + (p.periodo ? " / mes" : "");
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
