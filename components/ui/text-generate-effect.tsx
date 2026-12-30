"use client";

import { Fragment, useEffect } from "react";
import { motion, stagger, useAnimate } from "motion/react";
import { cn } from "@/lib/utils";

type TextGenerateEffectProps = {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  staggerDelay?: number;
};

export function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.3,
  staggerDelay = 0.08,
}: TextGenerateEffectProps) {
  const [scope, animate] = useAnimate();
  const wordsArray = words.trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    void animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration,
        delay: stagger(staggerDelay),
        ease: "easeOut",
      },
    );
  }, [animate, duration, filter, staggerDelay]);

  return (
    <div className={cn("leading-7", className)}>
      <motion.div ref={scope} aria-live="polite">
        {wordsArray.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <motion.span
              className={cn("inline-block opacity-0", index < wordsArray.length - 1 && "mr-[0.22em]")}
              style={{ filter: filter ? "blur(8px)" : "none" }}
            >
              {word}
            </motion.span>
            {index < wordsArray.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.div>
    </div>
  );
}
