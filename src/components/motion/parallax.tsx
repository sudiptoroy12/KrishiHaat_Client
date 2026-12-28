"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface ParallaxProps {
  children: React.ReactNode;
  /** Total travel in px across the element's scroll range (default 40). */
  distance?: number;
  className?: string;
}

/**
 * Scroll-linked parallax wrapper (Gofar-style depth without a scroll
 * library): the child drifts `distance` px upward as it passes through
 * the viewport. Pure transform work on the compositor.
 *
 * Safety rules:
 *  - renders a plain div while `prefers-reduced-motion` is set;
 *  - starts disabled during SSR and enables only for desktop viewports
 *    (>= 1024px) — single-column layouts gain nothing from movement but
 *    do pay for it in frames;
 *  - the ref is attached in both branches so useScroll never warns.
 */
export function Parallax({ children, distance = 40, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [desktop, setDesktop] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (reducedMotion || !desktop) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
