"use client";
import { useState } from "react";
import { money } from "@/lib/format";
export default function Mortgage({ precio }: { precio?: number | null }) {
  const [valor, setValor] = useState(precio ?? 1500000);
  const [enganche, setEnganche] = useState(10);
  const [anios, setAnios] = useState(20);
  const [tasa, setTasa] = useState(11);
  const monto = valor * (1 - enganche / 100);
  const r = tasa / 100 / 12, n = anios * 12;
  const pago = r === 0 ? monto / n : (monto * r) / (1 - Math.pow(1 + r, -n));
  const S = ({ l, v, set, min, max, step, f }: { l: string; v: number; set: (n: number) => void; min: number; max: number; step: number; f: (n: number) => string }) => (
    <label className="block"><span className="flex justify-between text-sm"><span className="text-stone">{l}</span><b className="font-medium">{f(v)}</b></span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} className="mt-2 w-full accent-[#c9b08a]" /></label>
  );
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <S l="Valor del inmueble" v={valor} set={setValor} min={300000} max={10000000} step={50000} f={money} />
        <S l="Enganche" v={enganche} set={setEnganche} min={5} max={60} step={1} f={(n) => `${n}%`} />
        <S l="Plazo" v={anios} set={setAnios} min={5} max={30} step={1} f={(n) => `${n} años`} />
        <S l="Tasa anual de referencia" v={tasa} set={setTasa} min={6} max={16} step={0.25} f={(n) => `${n}%`} />
      </div>
      <div className="flex flex-col justify-center rounded-2xl bg-obsidian p-8 text-ivory">
        <p className="eyebrow !text-champagne">Mensualidad estimada</p>
        <p className="mt-2 font-serif text-5xl">{money(Math.round(pago))}</p>
        <p className="mt-4 text-sm text-ivory/60">Monto a financiar {money(Math.round(monto))}. Cálculo orientativo: no incluye seguros, gastos notariales ni comisiones. La tasa y aprobación dependen de la institución y de tu perfil.</p>
      </div>
    </div>
  );
}
