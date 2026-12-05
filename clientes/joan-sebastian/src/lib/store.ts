"use client";
import { useSyncExternalStore, useCallback } from "react";
// Almacén persistente simple (localStorage) para favoritos, comparador y cola de solicitudes (base para CRM).
const listeners = new Set<() => void>();
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || "") as T; } catch { return d; } };
const cache: Record<string, string> = {};
export function useList(key: string): [string[], (id: string) => void] {
  const snap = useCallback(() => (cache[key] = localStorage.getItem(key) ?? "[]"), [key]);
  const raw = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, snap, () => "[]");
  const toggle = useCallback((id: string) => {
    const cur = read<string[]>(key, []);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : key === "js:compare" && cur.length >= 3 ? cur : [...cur, id];
    localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((l) => l());
  }, [key]);
  return [JSON.parse(raw), toggle];
}
export const useFavs = () => useList("js:favs");
export const useCompare = () => useList("js:compare");
export function saveLead(kind: string, data: Record<string, unknown>) {
  const q = read<unknown[]>("js:leads", []);
  q.push({ id: crypto.randomUUID(), kind, estado: kind === "visita" ? "Pendiente de confirmación" : "Nuevo", creado: new Date().toISOString(), ...data });
  localStorage.setItem("js:leads", JSON.stringify(q));
}
