"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const DELAY_IN_MS = 2500;
const TRANSITION_DURATION_IN_SECS = 1.5;
const TOP_CLIP_PATH = "polygon(0 0, 100% 0, 100% 50%, 0 50%)";
const BOTTOM_CLIP_PATH = "polygon(0 50%, 100% 50%, 100% 100%, 0 100%)";

type FlipState = {
  id: number;
  currentIndex: number;
  nextIndex: number;
};

type LogoRolodexProps = {
  items: ReactNode[];
  labels?: string[];
  preloadSources?: string[];
  className?: string;
};

export function LogoRolodex({ items, labels = [], preloadSources = [], className }: LogoRolodexProps) {
  const intervalRef = useRef<number | null>(null);
  const indexRef = useRef(0);
  const flipIdRef = useRef(0);
  const isFlippingRef = useRef(false);
  const flapTopRef = useRef<HTMLDivElement>(null);
  const flapBottomRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [baseTopIndex, setBaseTopIndex] = useState(0);
  const [baseBottomIndex, setBaseBottomIndex] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || items.length < 2) return;

    const startFlip = () => {
      if (isFlippingRef.current) return;

      const currentIndex = indexRef.current % items.length;
      const nextIndex = (currentIndex + 1) % items.length;
      indexRef.current += 1;
      isFlippingRef.current = true;
      setIndex(indexRef.current);
      setBaseTopIndex(nextIndex);
      setFlip({ id: flipIdRef.current++, currentIndex, nextIndex });
    };

    intervalRef.current = window.setInterval(startFlip, DELAY_IN_MS);

    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      isFlippingRef.current = false;
    };
  }, [items.length, reducedMotion]);

  useLayoutEffect(() => {
    if (!flip || !flapTopRef.current || !flapBottomRef.current) return;

    const animationOptions: KeyframeAnimationOptions = {
      duration: TRANSITION_DURATION_IN_SECS * 1000,
      easing: "ease-in-out",
      fill: "forwards",
    };
    const flapTopAnimation = flapTopRef.current.animate(
      [
        { transform: "translateZ(1px) rotateX(0deg)" },
        { transform: "translateZ(1px) rotateX(-180deg)" },
      ],
      animationOptions,
    );
    const flapBottomAnimation = flapBottomRef.current.animate(
      [
        { transform: "translateZ(1px) rotateX(180deg)" },
        { transform: "translateZ(1px) rotateX(0deg)" },
      ],
      animationOptions,
    );

    flapBottomAnimation.onfinish = () => {
      setBaseBottomIndex(flip.nextIndex);
      setFlip(null);
      isFlippingRef.current = false;
    };

    return () => {
      flapTopAnimation.cancel();
      flapBottomAnimation.cancel();
      flapBottomAnimation.onfinish = null;
    };
  }, [flip]);

  if (items.length === 0) return null;

  const activeIndex = index % items.length;
  const activeLabel = labels[activeIndex];

  return (
    <div className="flex flex-col items-center gap-3">
      <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
        {preloadSources.map((source, index) => (
          <img key={`${source}-${index}`} src={source} alt="" width={1} height={1} loading="eager" decoding="async" />
        ))}
      </div>
      <div
        role="img"
        aria-label={labels.length > 0 ? `Languages used: ${labels.join(", ")}` : "Languages used"}
        style={{ transform: "rotateY(-20deg)", transformStyle: "preserve-3d" }}
        className={cn("relative z-0 h-44 w-60 shrink-0 overflow-hidden rounded-xl border border-neutral-700 bg-[#0d192b]", className)}
      >
        <div
          className="pointer-events-none absolute inset-0 grid place-items-center"
          style={{ clipPath: TOP_CLIP_PATH, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
        >
          {items[baseTopIndex]}
        </div>
        <div
          className="pointer-events-none absolute inset-0 grid place-items-center"
          style={{ clipPath: BOTTOM_CLIP_PATH, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
        >
          {items[baseBottomIndex]}
        </div>
        {flip && (
          <>
            <div
              ref={flapTopRef}
              className="pointer-events-none absolute inset-0 grid place-items-center"
              style={{
                clipPath: TOP_CLIP_PATH,
                transform: "translateZ(1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              {items[flip.currentIndex]}
            </div>
            <div
              ref={flapBottomRef}
              className="pointer-events-none absolute inset-0 grid place-items-center"
              style={{
                clipPath: BOTTOM_CLIP_PATH,
                transform: "translateZ(1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              {items[flip.nextIndex]}
            </div>
          </>
        )}

        <hr
          aria-hidden="true"
          style={{ transform: "translateZ(1px)" }}
          className="absolute left-0 right-0 top-1/2 z-[999999999] -translate-y-1/2 border-t-2 border-neutral-800"
        />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {activeLabel && (
          <motion.span
            key={activeLabel}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500"
          >
            {activeLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

export function LogoItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid h-36 w-52 place-content-center rounded-lg bg-neutral-700 text-6xl text-neutral-50", className)}>{children}</div>;
}
