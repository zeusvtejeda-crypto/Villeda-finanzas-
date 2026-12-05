"use client";
import { MotionConfig, motion, useScroll, useSpring, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Pantalla de entrada de marca (una vez por sesión). */
export function Intro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("js:intro")) return;
    sessionStorage.setItem("js:intro", "1"); setShow(true);
    const t = setTimeout(() => setShow(false), 2100); return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" className="fixed inset-0 z-[100] grid place-items-center bg-obsidian text-ivory" exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }} initial={{ clipPath: "inset(0 0 0% 0)" }}>
          <div className="text-center">
            <div className="overflow-hidden">
              <motion.p initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="font-serif text-5xl md:text-7xl">Joan Sebastián</motion.p>
            </div>
            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, delay: 0.5, ease: [0.76, 0, 0.24, 1] }} className="mx-auto mt-5 h-px w-40 origin-left bg-champagne" />
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="eyebrow mt-4 !text-champagne">Bienes Raíces · Nayarit</motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return <motion.div style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-champagne" />;
}

/** Oculta el menú al bajar y lo muestra al subir. */
export function useNavHidden() {
  const { scrollY } = useScroll(); const [hidden, setHidden] = useState(false); const last = useRef(0);
  useMotionValueEvent(scrollY, "change", (y) => { setHidden(y > last.current && y > 200); last.current = y; });
  return hidden;
}

/** Titular con revelado palabra por palabra. */
export function HeroTitle({ text }: { text: string }) {
  return (
    <h1 className="h-display mt-5 max-w-4xl text-[clamp(2.6rem,7vw,6.2rem)]" aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span className="inline-block" initial={{ y: "110%", rotate: 4 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 2.0 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </h1>
  );
}

/** Fondo del hero con parallax y zoom lento. */
export function HeroBg({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 160]);
  const o = useTransform(scrollY, [0, 600], [0.18, 0]);
  return (
    <motion.div style={{ y, opacity: o }} className="absolute inset-0" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
  );
}

export function ScrollHint() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }} className="absolute bottom-6 right-6 hidden items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-ivory/50 md:flex md:right-12">
      Desplaza<span className="relative block h-12 w-px overflow-hidden bg-white/20"><motion.i className="absolute inset-x-0 top-0 block h-4 bg-champagne" animate={{ y: [-16, 48] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} /></span>
    </motion.div>
  );
}
