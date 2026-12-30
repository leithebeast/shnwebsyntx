"use client";

import {
  AnimatePresence,
  motion,
} from "motion/react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AIGradientBorder } from "./macbook-scroll";

type TooltipProps = {
  children: ReactNode;
  content: ReactNode;
  containerClassName?: string;
  panelClassName?: string;
};

export function Tooltip({ children, content, containerClassName, panelClassName }: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <div
      tabIndex={0}
      aria-expanded={open}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      className={cn("relative inline-block outline-none", containerClassName)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: "-50%", y: "-50%", scale: 0.96 }}
            animate={{ opacity: 1, x: "-50%", y: "-50%", scale: 1 }}
            exit={{ opacity: 0, x: "-50%", y: "-50%", scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={cn("pointer-events-none absolute left-1/2 top-1/2 z-[60] w-[min(36rem,calc(100vw-1.5rem))] rounded-[14px]", panelClassName)}
          >
            <TooltipGlowFrame>{content}</TooltipGlowFrame>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TooltipGlowFrame({ children }: { children: ReactNode }) {
  return (
    <AIGradientBorder brightEdge>
      <div className="relative rounded-[inherit] border border-white/30 bg-[#faf9f4] text-[#111214]">{children}</div>
    </AIGradientBorder>
  );
}
