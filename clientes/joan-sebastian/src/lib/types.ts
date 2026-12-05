export type Tipo = "Casa" | "Departamento" | "Terreno" | "Comercial" | "Por clasificar";
export type Operacion = "Venta" | "Renta";
export interface Propiedad {
  id: string;
  slug: string;
  nombre: string;
  tipo: Tipo;
  operacion: Operacion;
  precio: number | null; // MXN; null = consultar
  periodo?: "mes";
  precioAnterior?: number | null;
  ubicacion: string | null; // null = pendiente
  descripcion?: string;
  caracteristicas: string[];
  fotos: string[]; // rutas en /public/propiedades/<slug>/ (originales)
  ilustrativa?: boolean; // true = imágenes de relleno, NO son del inmueble
  disponibilidad: "Disponible" | "Apartada" | "Vendida" | "Rentada";
  destacada?: boolean;
  inversion?: boolean;
  pendientes: string[]; // datos por confirmar con el cliente
  nota?: string;
}
// Estructura lista para CRM (segunda etapa)
export type EtapaEmbudo = "Nuevo" | "Contactado" | "Visita" | "Negociación" | "Cierre" | "Perdido";
export interface Prospecto { id: string; nombre: string; telefono: string; email?: string; origen: string; propiedadId?: string; etapa: EtapaEmbudo; creado: string; notas?: string }
export interface Visita { id: string; propiedadId: string; nombre: string; telefono: string; fecha: string; hora: string; estado: "Pendiente de confirmación" | "Confirmada" | "Realizada" | "Cancelada"; creado: string }
export interface Comision { id: string; propiedadId: string; porcentaje: number; monto?: number; estado: "Proyectada" | "Cobrada" }
