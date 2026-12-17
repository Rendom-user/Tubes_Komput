"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function LoginCard({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return <motion.div className="tapin-login-card" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, ease: "easeOut" }}>{children}</motion.div>;
}
