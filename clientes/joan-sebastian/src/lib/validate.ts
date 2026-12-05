export type Rule = { required?: boolean; phone?: boolean; email?: boolean; min?: number; future?: boolean };
export function validate(values: Record<string, string>, rules: Record<string, Rule>) {
  const e: Record<string, string> = {};
  for (const [k, r] of Object.entries(rules)) {
    const v = (values[k] || "").trim();
    if (r.required && !v) e[k] = "Campo requerido";
    else if (v && r.phone && v.replace(/\D/g, "").length < 10) e[k] = "Teléfono de 10 dígitos";
    else if (v && r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) e[k] = "Correo no válido";
    else if (v && r.min && v.length < r.min) e[k] = `Mínimo ${r.min} caracteres`;
    else if (v && r.future && new Date(v + "T23:59:59") < new Date()) e[k] = "Elige una fecha futura";
  }
  return e;
}
