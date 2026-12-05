import type { Propiedad, Tipo, Operacion } from "@/lib/types";
import { slugify } from "@/lib/format";

// Catálogo base (lista de precios de Joan Sebastián). Ubicaciones, fotografías y
// características se completan desde las capturas / datos originales: no se inventan.
type Row = [nombre: string, precio: number | null, tipo: Tipo, op?: Operacion, extra?: Partial<Propiedad>];
const INF = "Tipo de inmueble inferido por el nombre: confirmar";
const rows: Row[] = [
  ["Torre Nervo 133", 1430000, "Departamento", "Venta", { nota: "Registro separado de «Torre Nervo» hasta confirmar si son unidades distintas.", pendientes: [INF] }],
  ["Casa en renta", 10500, "Casa", "Renta", {}],
  ["Casa Álamos", 1360000, "Casa"],
  ["Departamento La Cantera", 780000, "Departamento"],
  ["Consultorios San Felipe", 3690, "Comercial", "Renta", { pendientes: ["Confirmar si es renta mensual o por consultorio"] }],
  ["Casa Valle de Matatipac 2", 2950000, "Casa"],
  ["Departamento Tachi", 1850000, "Departamento"],
  ["Casa Bonaria", 4750000, "Casa", "Venta", { destacada: true }],
  ["Departamento Agave Azul", 1350000, "Departamento"],
  ["Terreno Mercado de Abastos", 1310000, "Terreno", "Venta", { inversion: true }],
  ["Loma Santa María", 3800000, "Por clasificar", "Venta", { pendientes: ["Clasificar tipo de inmueble"] }],
  ["Terreno Santa María del Oro", 4000000, "Terreno", "Venta", { inversion: true, ubicacion: "Santa María del Oro, Nayarit" }],
  ["Terreno Bahía de Matanchén", 4985000, "Terreno", "Venta", { inversion: true, destacada: true, ubicacion: "Bahía de Matanchén, Nayarit" }],
  ["Colosio Arboledas", 2480000, "Por clasificar", "Venta", { pendientes: ["Clasificar tipo de inmueble"] }],
  ["Casa Xalisca", 2100000, "Casa"],
  ["Casa Santiago", 2890000, "Casa"],
  ["Casa Vitoria", null, "Casa"],
  ["Sierra Negra", 2995000, "Por clasificar", "Venta", { pendientes: ["Clasificar tipo de inmueble"] }],
  ["Finca con alberca", 4995000, "Casa", "Venta", { destacada: true, pendientes: [INF] }],
  ["Fraccionamiento Alturia", 1200000, "Por clasificar", "Venta", { inversion: true, pendientes: ["Clasificar tipo de inmueble (lote / vivienda)"] }],
  ["Casa Isabeles", 2000000, "Casa"],
  ["Valle del Country", 1880000, "Por clasificar", "Venta", { pendientes: ["Clasificar tipo de inmueble"] }],
  ["Departamento Paraíso", 1250000, "Departamento"],
  ["Casa Encino Xalisco", 2200000, "Casa", "Venta", { ubicacion: "Xalisco, Nayarit" }],
  ["Baca Calderón", 7870000, "Casa", "Venta", { destacada: true, ubicacion: "Col. Tecolote, calle Esteban Baca Calderón" }],
  ["Valle Ocotlán", 2550000, "Casa", "Venta", { ubicacion: "Fracc. Colinas del Valle, Tepic", precioAnterior: 2600000, caracteristicas: ["Terreno 6x15 m", "Diseño moderno"] }],
  ["Casa Génova", 4800000, "Casa", "Venta", { destacada: true, ubicacion: "Ciudad del Valle", precioAnterior: 5000000, descripcion: "Casa grande en Ciudad del Valle." }],
  ["Terreno cerca de libramiento", 3000000, "Terreno", "Venta", { inversion: true, ubicacion: "Fracc. Nueva Alemania, sobre Libramiento Mazatlán" }],
  ["Playas del Norte", 1800000, "Casa", "Venta", { precioAnterior: 2150000, descripcion: "Casa en venta con amplios espacios y excelente iluminación." }],
  ["Torre Nervo", 1400000, "Departamento", "Venta", { precioAnterior: 1420000, descripcion: "Un departamento disponible. Pasa crédito Infonavit total y crédito bancario.", nota: "Registro separado de «Torre Nervo 133» hasta confirmar si son unidades distintas." }],
];

export const propiedades: Propiedad[] = rows.map(([nombre, precio, tipo, op = "Venta", x = {}], i) => ({
  id: `JS-${String(i + 1).padStart(3, "0")}`,
  slug: slugify(nombre),
  nombre,
  tipo,
  operacion: op,
  precio,
  periodo: op === "Renta" ? "mes" : undefined,
  precioAnterior: null,
  ubicacion: null,
  caracteristicas: [],
  fotos: [],
  disponibilidad: "Disponible",
  ...x,
  pendientes: [
    ...(x.ubicacion ? [] : ["Ubicación exacta"]),
    "Fotografías originales",
    ...(x.caracteristicas?.length ? [] : ["Características (m², recámaras, baños)"]),
    ...(x.pendientes ?? []),
  ],
}));

export const bySlug = (s: string) => propiedades.find((p) => p.slug === s);
