import type { Tipo } from "@/lib/types";
// Marcador honesto: NO es una fotografía del inmueble. Se sustituye al cargar fotos originales.
export default function Placeholder({ tipo, label = "Fotografía original pendiente", className = "" }: { tipo: Tipo; label?: string; className?: string }) {
  return (
    <div className={`relative flex h-full w-full items-end overflow-hidden bg-ink ${className}`}>
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g fill="none" stroke="#c9b08a" strokeWidth="1">
          {tipo === "Departamento" && <><rect x="140" y="40" width="120" height="230"/>{[0,1,2,3,4].map(i=><g key={i}><rect x="158" y={60+i*42} width="30" height="26"/><rect x="212" y={60+i*42} width="30" height="26"/></g>)}</>}
          {tipo === "Terreno" && <><path d="M40 230 L200 150 L360 230 Z"/><path d="M40 230 L200 270 L360 230"/><path d="M120 190 L280 190 M200 150 L200 270"/></>}
          {tipo === "Comercial" && <><rect x="90" y="110" width="220" height="150"/><path d="M80 110 L320 110 L300 70 L100 70 Z"/><rect x="170" y="180" width="60" height="80"/></>}
          {(tipo === "Casa" || tipo === "Por clasificar") && <><path d="M80 260 V150 L200 70 L320 150 V260 Z"/><rect x="170" y="190" width="60" height="70"/><rect x="105" y="165" width="40" height="40"/><rect x="255" y="165" width="40" height="40"/></>}
          <path d="M20 260 H380"/>
        </g>
      </svg>
      <span className="relative m-3 rounded-full border border-champagne/30 px-3 py-1 text-[10px] uppercase tracking-widest text-champagne/80">{label}</span>
    </div>
  );
}
