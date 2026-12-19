"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "fade" | "scale" | "left" | "right";

interface RevealProps {
  children: React.ReactNode;
  /** Entrance direction. Default: "up". */
  variant?: RevealVariant;
  /** Seconds to wait before animating in. */
  delay?: number;
  className?: string;
}

const variants: Record<
  RevealVariant,
  { hidden: Record<string, number | string>; visible: Record<string, number | string> }
> = {
  up: { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } },
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  scale: { hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } },
  left: { hidden: { opacity: 0, x: -32 }, visible: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 32 }, visible: { opacity: 1, x: 0 } },
};

/**
 * Scroll-reveal wrapper (framer-motion). Animates once when the element
 * enters the viewport; honors prefers-reduced-motion by rendering the
 * content immediately with no movement.
 */
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className,
}: RevealProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(className)}
      variants={variants[variant]}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.21, 0.65, 0.32, 0.9] }}
    >
      {children}
    </motion.div>
  );
}
