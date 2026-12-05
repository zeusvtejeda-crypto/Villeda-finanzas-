"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { validate, type Rule } from "@/lib/validate";
import { saveLead } from "@/lib/store";
import { waLink } from "@/lib/site";
export type FieldDef = { name: string; label: string; type?: string; options?: string[]; rule?: Rule; area?: boolean; half?: boolean; placeholder?: string };
export default function Form({ kind, fields, submit, intro, extra, waText, success }: { kind: string; fields: FieldDef[]; submit: string; intro?: string; extra?: Record<string, unknown>; waText: (v: Record<string, string>) => string; success: string }) {
  const [v, setV] = useState<Record<string, string>>({});
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const er = validate(v, Object.fromEntries(fields.map((f) => [f.name, f.rule ?? {}])));
    setErr(er); if (Object.keys(er).length) return;
    saveLead(kind, { ...v, ...extra });
    setDone(waLink(waText(v)));
  };
  if (done) return (
    <div className="rounded-2xl border border-champagne/50 bg-white/60 p-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-champagne"><Check size={22} /></span>
      <p className="mt-4 font-serif text-2xl">{success}</p>
      <a href={done} target="_blank" rel="noopener" className="btn btn-dark mt-6">Enviar por WhatsApp</a>
      <p className="mt-3 text-xs text-stone">Tu solicitud queda registrada como pendiente hasta que el asesor la confirme.</p>
    </div>
  );
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      {intro && <p className="text-sm text-stone sm:col-span-2">{intro}</p>}
      {fields.map((f) => (
        <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
          <label className="label" htmlFor={`${kind}-${f.name}`}>{f.label}{f.rule?.required && " *"}</label>
          {f.options ? (
            <select id={`${kind}-${f.name}`} className="field" value={v[f.name] || ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })}><option value="">Seleccionar</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
          ) : f.area ? (
            <textarea id={`${kind}-${f.name}`} rows={3} className="field" value={v[f.name] || ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />
          ) : (
            <input id={`${kind}-${f.name}`} type={f.type || "text"} placeholder={f.placeholder} className="field" value={v[f.name] || ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />
          )}
          {err[f.name] && <p role="alert" className="mt-1 text-xs text-red-700">{err[f.name]}</p>}
        </div>
      ))}
      <button className="btn btn-dark sm:col-span-2">{submit}</button>
    </form>
  );
}
