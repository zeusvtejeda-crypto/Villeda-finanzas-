"use client";
import { motion, type TargetAndTransition } from "framer-motion";
type V = "up" | "left" | "right" | "scale" | "mask";
const init: Record<V, TargetAndTransition> = { up: { opacity: 0, y: 32 }, left: { opacity: 0, x: -48 }, right: { opacity: 0, x: 48 }, scale: { opacity: 0, scale: 0.94 }, mask: { clipPath: "inset(0 0 100% 0)", opacity: 0.4 } };
const to: Record<V, TargetAndTransition> = { up: { opacity: 1, y: 0 }, left: { opacity: 1, x: 0 }, right: { opacity: 1, x: 0 }, scale: { opacity: 1, scale: 1 }, mask: { clipPath: "inset(0 0 0% 0)", opacity: 1 } };
export default function Reveal({ children, delay = 0, className, variant = "up" }: { children: React.ReactNode; delay?: number; className?: string; variant?: V; y?: number }) {
  return (
    <motion.div className={className} initial={init[variant]} whileInView={to[variant]} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
