"use client";

import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

// Each state starts three seconds after the previous state; the morph itself
// keeps the smoother 1.5-second transition, followed by a stable hold.
const MORPH_TIME_IN_SECONDS = 1.5;
const COOLDOWN_TIME_IN_SECONDS = 2.5;
const INITIAL_HOLD_IN_SECONDS = 3;

function useMorphingText(texts: string[], active: boolean) {
  const textIndexRef = useRef(0);
  const morphRef = useRef(0);
  const cooldownRef = useRef(0);
  const initialHoldRef = useRef(true);
  const initialHoldRemainingRef = useRef(INITIAL_HOLD_IN_SECONDS);
  const timeRef = useRef(0);
  const containerRef = useRef<HTMLHeadingElement>(null);
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  const setStyles = useCallback(
    (fraction: number) => {
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (!current1 || !current2 || texts.length === 0) return;

      const safeFraction = Math.max(0, Math.min(fraction, 1));
      const smoothFraction = safeFraction * safeFraction * (3 - 2 * safeFraction);
      const nextFraction = 1 - smoothFraction;

      if (containerRef.current) {
        containerRef.current.style.filter = safeFraction > 0 && safeFraction < 1
          ? "url(#morphing-text-threshold) blur(0.6px)"
          : "none";
      }

      current2.style.filter = `blur(${Math.min(8 / smoothFraction - 8, 100)}px)`;
      current2.style.opacity = `${Math.pow(smoothFraction, 0.4) * 100}%`;
      current1.style.filter = `blur(${Math.min(8 / nextFraction - 8, 100)}px)`;
      current1.style.opacity = `${Math.pow(nextFraction, 0.4) * 100}%`;
      current1.textContent = texts[textIndexRef.current % texts.length];
      current2.textContent = texts[(textIndexRef.current + 1) % texts.length];
    },
    [texts],
  );

  const doMorph = useCallback(() => {
    morphRef.current -= cooldownRef.current;
    cooldownRef.current = 0;

    let fraction = morphRef.current / MORPH_TIME_IN_SECONDS;
    if (fraction > 1) {
      cooldownRef.current = COOLDOWN_TIME_IN_SECONDS;
      fraction = 1;
    }

    setStyles(fraction);

    if (fraction === 1) textIndexRef.current += 1;
  }, [setStyles]);

  const doCooldown = useCallback(() => {
    morphRef.current = 0;
    const current1 = text1Ref.current;
    const current2 = text2Ref.current;
    if (!current1 || !current2 || texts.length === 0) return;

    if (containerRef.current) containerRef.current.style.filter = "none";
    current2.style.filter = "none";
    current2.style.opacity = "100%";
    current1.style.filter = "none";
    current1.style.opacity = "0%";
  }, [texts]);

  useEffect(() => {
    if (texts.length === 0) return;

    if (!active || reducedMotion) {
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (current1 && current2) {
        textIndexRef.current = 0;
        morphRef.current = 0;
        cooldownRef.current = 0;
        initialHoldRef.current = true;
        initialHoldRemainingRef.current = INITIAL_HOLD_IN_SECONDS;
        if (containerRef.current) containerRef.current.style.filter = "none";
        current1.textContent = texts[0];
        current1.style.filter = "none";
        current1.style.opacity = "100%";
        current2.textContent = "";
        current2.style.filter = "none";
        current2.style.opacity = "0%";
      }
      return;
    }

    initialHoldRef.current = true;
    initialHoldRemainingRef.current = INITIAL_HOLD_IN_SECONDS;
    setStyles(0);
    let animationFrameId: number;
    timeRef.current = performance.now();

    const animate = (timestamp: number) => {
      const deltaTime = Math.min((timestamp - timeRef.current) / 1000, 0.05);
      timeRef.current = timestamp;

      if (initialHoldRef.current) {
        initialHoldRemainingRef.current -= deltaTime;
        if (initialHoldRemainingRef.current <= 0) initialHoldRef.current = false;
      } else {
        cooldownRef.current -= deltaTime;
        if (cooldownRef.current <= 0) doMorph();
        else doCooldown();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [active, doCooldown, doMorph, reducedMotion, texts]);

  return { containerRef, text1Ref, text2Ref };
}

type MorphingTextProps = {
  active: boolean;
  className?: string;
  texts: string[];
};

export function MorphingText({ active, texts, className }: MorphingTextProps) {
  const { containerRef, text1Ref, text2Ref } = useMorphingText(texts, active);

  return (
    <h1
      ref={containerRef}
      className={cn(
        "relative mx-auto min-h-[11rem] w-full max-w-5xl text-5xl font-semibold leading-[0.92] tracking-[-0.075em] sm:min-h-[14rem] sm:text-7xl lg:min-h-[18rem] lg:text-[7rem]",
        className,
      )}
      aria-label={texts[0]}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 m-auto inline-block w-full [will-change:filter,opacity]" ref={text1Ref} />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 m-auto inline-block w-full [will-change:filter,opacity]" ref={text2Ref} />
      <svg aria-hidden="true" className="absolute h-0 w-0" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="morphing-text-threshold">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </h1>
  );
}
