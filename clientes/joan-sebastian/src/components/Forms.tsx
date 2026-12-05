"use client";
import { useState } from "react";
import Form from "./Form";
import { tipos } from "@/lib/const";
const nom = { name: "nombre", label: "Nombre", rule: { required: true, min: 3 } };
const tel = { name: "telefono", label: "Teléfono / WhatsApp", type: "tel", half: true, rule: { required: true, phone: true } };
const mail = { name: "email", label: "Correo (opcional)", type: "email", half: true, rule: { email: true } };
export function VisitForm({ id, nombre }: { id: string; nombre: string }) {
  const today = new Date().toISOString().slice(0, 10);
  return <Form kind="visita" extra={{ propiedadId: id, propiedad: nombre }} submit="Solicitar visita" success="Solicitud de visita recibida: pendiente de confirmación"
    intro="Elige fecha y horario preferidos. El asesor confirmará la cita contigo; hasta entonces es solo una solicitud."
    fields={[nom, tel, { name: "fecha", label: "Fecha", type: "date", half: true, placeholder: today, rule: { required: true, future: true } }, { name: "hora", label: "Horario", half: true, options: ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00"], rule: { required: true } }]}
    waText={(v) => `Hola Joan, solicito visita (pendiente de confirmación) a ${nombre} [${id}] el ${v.fecha} a las ${v.hora}. Soy ${v.nombre}, tel. ${v.telefono}.`} />;
}
export function SellerForm() {
  return <Form kind="propietario" submit="Quiero vender mi inmueble" success="Gracias, revisaremos tu inmueble"
    fields={[nom, tel, mail, { name: "tipo", label: "Tipo de inmueble", half: true, options: tipos.filter((t) => t !== "Por clasificar") }, { name: "zona", label: "Ubicación", half: true }, { name: "precio", label: "Precio esperado (MXN)", rule: {} }, { name: "detalles", label: "Cuéntanos del inmueble", area: true }]}
    waText={(v) => `Hola Joan, quiero vender un inmueble (${v.tipo || "tipo por definir"}) en ${v.zona || "Nayarit"}. Precio esperado: ${v.precio || "por definir"}. Soy ${v.nombre}, tel. ${v.telefono}.`} />;
}
export function BuyerForm() {
  return <Form kind="comprador" submit="Recibir opciones" success="Gracias, te compartiremos opciones"
    fields={[nom, tel, mail, { name: "tipo", label: "Busco", half: true, options: ["Casa", "Departamento", "Terreno", "Local / consultorio", "Inversión"] }, { name: "presupuesto", label: "Presupuesto (MXN)", half: true }, { name: "credito", label: "Tipo de pago", options: ["Contado", "Infonavit", "Crédito bancario", "Infonavit + bancario", "Aún no lo sé"] }, { name: "notas", label: "Zona o necesidades", area: true }]}
    waText={(v) => `Hola Joan, busco ${v.tipo || "una propiedad"} con presupuesto ${v.presupuesto || "por definir"} (${v.credito || "pago por definir"}). Soy ${v.nombre}, tel. ${v.telefono}.`} />;
}
export function ContactTabs() {
  const [t, setT] = useState<"c" | "v">("c");
  return (
    <div>
      <div className="mb-6 inline-flex rounded-full bg-obsidian/5 p-1">{([["c", "Quiero comprar o rentar"], ["v", "Quiero vender"]] as const).map(([k, l]) => <button key={k} onClick={() => setT(k)} className={`rounded-full px-5 py-2 text-sm transition ${t === k ? "bg-obsidian text-ivory" : "text-stone"}`}>{l}</button>)}</div>
      {t === "c" ? <BuyerForm /> : <SellerForm />}
    </div>
  );
}
