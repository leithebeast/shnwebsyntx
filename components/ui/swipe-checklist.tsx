"use client";

import { CheckCircle2 } from "lucide-react";
import { motion, useMotionValue } from "motion/react";
import { useEffect, useState } from "react";

const ONE_SECOND = 1000;
const AUTO_DELAY = ONE_SECOND * 3;
const DRAG_BUFFER = 50;

const SPRING_OPTIONS = {
  type: "spring" as const,
  mass: 3,
  stiffness: 400,
  damping: 50,
};

type SwipeChecklistProps = {
  items: string[];
  backgroundImages?: string[];
  reveal?: boolean;
};

export function SwipeChecklist({ items, backgroundImages = [], reveal = true }: SwipeChecklistProps) {
  const [itemIndex, setItemIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragX = useMotionValue(0);

  useEffect(() => {
    if (items.length < 2 || isDragging) return;

    const interval = window.setInterval(() => {
      setItemIndex((current) => (current === items.length - 1 ? 0 : current + 1));
    }, AUTO_DELAY);

    return () => window.clearInterval(interval);
  }, [isDragging, itemIndex, items.length]);

  if (items.length === 0) return null;

  const onDragEnd = () => {
    const x = dragX.get();

    if (x <= -DRAG_BUFFER && itemIndex < items.length - 1) {
      setItemIndex((current) => current + 1);
    } else if (x >= DRAG_BUFFER && itemIndex > 0) {
      setItemIndex((current) => current - 1);
    }

    dragX.set(0);
    setIsDragging(false);
  };

  return (
    <div className="relative isolate overflow-hidden" data-reveal={reveal ? "up" : undefined} aria-label="What I can bring">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        style={{ x: dragX }}
        animate={{ translateX: `-${itemIndex * 100}%` }}
        transition={SPRING_OPTIONS}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={onDragEnd}
        className="flex touch-pan-y cursor-grab items-center active:cursor-grabbing"
      >
        {items.map((item, index) => (
          <motion.div
            key={item}
            animate={{ scale: itemIndex === index ? 0.95 : 0.85 }}
            transition={SPRING_OPTIONS}
            className="relative flex min-h-[clamp(14rem,52svh,25rem)] w-full shrink-0 items-center justify-center overflow-hidden rounded-[1.5rem] border-4 border-[#08111f] px-5 sm:min-h-[min(30rem,62vh)] sm:px-16"
          >
            {backgroundImages.length > 0 && (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${backgroundImages[index % backgroundImages.length]})` }}
                aria-hidden="true"
              />
            )}
            {backgroundImages.length > 0 && (
              <div className="absolute inset-0 bg-gradient-to-br from-[#08111f]/80 via-[#08111f]/55 to-[#0a0a0a]/85" aria-hidden="true" />
            )}
            <div className="relative z-10 max-w-3xl text-center text-white">
              <CheckCircle2 className="mx-auto h-10 w-10 text-lime-300 sm:h-12 sm:w-12" strokeWidth={1.5} aria-hidden="true" />
              <p className="mt-6 text-xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl lg:text-4xl">{item}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-4 flex w-full justify-center gap-2" aria-label="Checklist slides">
        {items.map((item, index) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              dragX.set(0);
              setIsDragging(false);
              setItemIndex(index);
            }}
            aria-label={`Show checklist ${index + 1}`}
            aria-current={index === itemIndex ? "step" : undefined}
            className={`h-2.5 w-2.5 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-200 focus-visible:outline-offset-2 ${index === itemIndex ? "bg-neutral-50" : "bg-neutral-500"}`}
          />
        ))}
      </div>

    </div>
  );
}
