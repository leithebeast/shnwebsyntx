"use client";

import { cn } from "@/lib/utils";
import { useLenis } from "lenis/react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

type MacbookScrollProps = {
  src?: string;
  showGradient?: boolean;
  title?: ReactNode;
  badge?: ReactNode;
  screen?: ReactNode;
  compact?: boolean;
};

type KeyVariant = "label" | "letter" | "number" | "function" | "modifier" | "arrow" | "track";
type KeySpec = {
  label: string;
  flex?: number;
  variant?: KeyVariant;
  align?: "left" | "right" | "center";
  secondary?: string;
  dot?: boolean;
};
type KeyRow = { functionRow?: boolean; keys: Array<KeySpec | "arrow-stack"> };
export function MacbookScroll({ src, showGradient = true, title, badge, screen, compact = false }: MacbookScrollProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const hingeRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const [keyboardLit, setKeyboardLit] = useState(false);
  const [popupSequenceStarted, setPopupSequenceStarted] = useState(false);
  const popupSequenceStartedRef = useRef(false);
  const reducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    const section = sectionRef.current;
    const fit = fitRef.current;
    const hinge = hingeRef.current;
    const display = screenRef.current;
    if (!section || !fit || !hinge || !display) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CLOSED = -180;
    const OPEN = -60;
    const SETTLE_EPSILON = 0.001;
    const getStagedScrollDistance = () => Math.max(window.innerHeight * 1.35, 820);
    const getStagedDeltaLimit = () => Math.max(window.innerHeight * 0.16, 120);

    let progress = 0;
    let smoothProgress = 0;
    let lastFrame = performance.now();
    let animationFrame = 0;
    let animationRunning = false;
    let lit = false;
    let stagedScrollLocked = false;
    let stagedInteractionStarted = false;
    let touchLastY = 0;
    let touchActive = false;

    const isLaptopFocused = () => {
      const bounds = section.getBoundingClientRect();
      const focusMargin = Math.max(window.innerHeight * 0.12, 72);
      return bounds.top <= focusMargin && bounds.bottom >= window.innerHeight - focusMargin;
    };

    const releaseStagedScroll = () => {
      lenisRef.current?.start();
      stagedScrollLocked = false;
      stagedInteractionStarted = false;
    };

    const consumeWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const advanceProgress = (delta: number) => {
      if (!delta || !isLaptopFocused()) return false;

      const canMoveForward = delta > 0 && progress < 1;
      const canMoveBackward = delta < 0 && progress > 0;
      if (!canMoveForward && !canMoveBackward) return false;

      if (!stagedScrollLocked) {
        lenisRef.current?.stop();
        stagedScrollLocked = true;
      }

      stagedInteractionStarted = true;
      const stagedDelta = Math.sign(delta) * Math.min(Math.abs(delta), getStagedDeltaLimit());
      progress = clamp(progress + stagedDelta / getStagedScrollDistance(), 0, 1);
      requestFrame();
      return true;
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;

      const delta = event.deltaMode === 1
        ? event.deltaY * 16
        : event.deltaMode === 2
          ? event.deltaY * window.innerHeight
          : event.deltaY;
      if (!delta) return;

      // Upward scrolling is never an entry point for the one-shot opening.
      // Let the page move naturally from sections below the laptop.
      if (delta < 0 && !stagedScrollLocked && progress === 0) return;

      const laptopFocused = isLaptopFocused();
      if (!laptopFocused) {
        if (stagedScrollLocked) releaseStagedScroll();
        return;
      }

      if (!advanceProgress(delta)) {
        if (stagedScrollLocked) {
          const scrollingAwayFromClosedLaptop = progress === 0 && delta < 0;
          const scrollingAwayFromOpenedLaptop = progress === 1 && delta > 0;
          if (scrollingAwayFromClosedLaptop || scrollingAwayFromOpenedLaptop) {
            releaseStagedScroll();
            return;
          }
          consumeWheel(event);
        }
        return;
      }

      consumeWheel(event);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || !isLaptopFocused()) return;
      touchLastY = event.touches[0].clientY;
      touchActive = true;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!touchActive || event.touches.length !== 1) return;

      const touchY = event.touches[0].clientY;
      const delta = touchLastY - touchY;
      if (!advanceProgress(delta)) return;

      event.preventDefault();
      event.stopPropagation();
      touchLastY = touchY;
    };

    const handleTouchEnd = () => {
      touchActive = false;
      if (stagedScrollLocked && (progress === 0 || progress === 1)) {
        releaseStagedScroll();
      }
    };

    const resize = () => {
      const laptopWidth = 512;
      const sceneWidth = laptopWidth + 96;
      const availableWidth = Math.max(section.clientWidth || window.innerWidth, 1);
      const compactScale = compact && window.innerWidth > 1100 ? 0.84 : 1;
      const viewportScale = Math.max(0.01, Math.min(
        availableWidth / sceneWidth,
        window.innerHeight / 720,
      ));

      fit.style.width = `${sceneWidth}px`;
      fit.style.flexShrink = "0";
      fit.style.setProperty("--laptop-scale", String(viewportScale * compactScale));
      fit.style.setProperty(
        "--laptop-offset",
        `${compact
          ? (window.innerWidth <= 600 ? 0 : window.innerWidth <= 1100 ? -40 : -112)
          : 40}px`,
      );
    };

    const requestFrame = () => {
      if (animationRunning) return;
      animationRunning = true;
      animationFrame = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      animationRunning = false;
      const delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      const smoothing = reduceMotion ? 1 : 1 - Math.exp(-delta * 8);
      smoothProgress += (progress - smoothProgress) * smoothing;
      if (Math.abs(progress - smoothProgress) < SETTLE_EPSILON) {
        smoothProgress = progress;
      }

      if (
        stagedScrollLocked &&
        stagedInteractionStarted &&
        (smoothProgress === 0 || smoothProgress === 1)
      ) {
        releaseStagedScroll();
      }

      if (smoothProgress === 1 && !popupSequenceStartedRef.current) {
        popupSequenceStartedRef.current = true;
        setPopupSequenceStarted(true);
      }

      const angle = CLOSED + (OPEN - CLOSED) * easeInOut(segment(smoothProgress, 0.02, 0.28));
      hinge.style.transform = `translateZ(5px) rotateX(${angle}deg)`;

      const shouldLightKeyboard = angle > -100;
      if (shouldLightKeyboard !== lit) {
        lit = shouldLightKeyboard;
        setKeyboardLit(shouldLightKeyboard);
      }

      display.style.opacity = String(easeInOut(segment(smoothProgress, 0.22, 0.34)));

      if (titleRef.current) {
        titleRef.current.style.transform = `translateY(${80 * easeOut(segment(smoothProgress, 0, 0.24))}px)`;
        titleRef.current.style.opacity = String(1 - easeInOut(segment(smoothProgress, 0, 0.16)));
      }

      if (Math.abs(progress - smoothProgress) > SETTLE_EPSILON) {
        requestFrame();
      }
    };

    resize();
    window.addEventListener("wheel", handleWheel, { capture: true, passive: false });
    window.addEventListener("touchstart", handleTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", handleTouchMove, { capture: true, passive: false });
    window.addEventListener("touchend", handleTouchEnd, { capture: true });
    window.addEventListener("touchcancel", handleTouchEnd, { capture: true });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);
    window.addEventListener("resize", resize);
    requestFrame();

    return () => {
      if (stagedScrollLocked) releaseStagedScroll();
      window.removeEventListener("wheel", handleWheel, true);
      window.removeEventListener("touchstart", handleTouchStart, true);
      window.removeEventListener("touchmove", handleTouchMove, true);
      window.removeEventListener("touchend", handleTouchEnd, true);
      window.removeEventListener("touchcancel", handleTouchEnd, true);
      window.removeEventListener("resize", resize);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div ref={sectionRef} className={cn("relative flex h-[100dvh] min-w-0 shrink-0 flex-col items-center justify-start touch-pan-y", compact && "h-[100dvh]")}>
      {title && <h2 ref={titleRef} className="mb-20 w-[32rem] text-center text-3xl font-bold text-white" style={{ willChange: "transform, opacity" }}>{title}</h2>}

      <div className="sticky top-0 z-10 grid h-[100dvh] w-full place-items-center overflow-visible">
        <div ref={fitRef} className="flex flex-col items-center [perspective:2200px] [transform:scale(var(--laptop-scale,1))] [transform-origin:center] [transform-style:preserve-3d]">
          <div
            className="flex flex-col items-center [transform-style:preserve-3d]"
            style={{ transform: "translateY(var(--laptop-offset, 40px)) rotateX(50deg)" }}
          >
            <div className="relative h-[22rem] w-[32rem] [transform-style:preserve-3d]">
              <div ref={hingeRef} className="absolute inset-x-0 bottom-0 h-[22rem] [transform:translateZ(5px)_rotateX(-180deg)] [transform-origin:50%_100%] [transform-style:preserve-3d] [will-change:transform]">
                <div className="absolute inset-0 rounded-2xl bg-[#010101] p-2 [backface-visibility:hidden] [transform-style:preserve-3d]">
                  <div ref={screenRef} className="absolute inset-2 overflow-visible rounded-lg bg-black" style={{ opacity: 0, willChange: "opacity" }}>
                    {src ? <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover object-left-top" /> : screen}
                  </div>
                  <PopupLayer revealed={popupSequenceStarted} reducedMotion={reducedMotion} />
                </div>
                <div className="absolute inset-0 overflow-hidden rounded-2xl bg-[#b9bac0] [backface-visibility:hidden] [transform:rotateX(180deg)]">
                  <img src={src ?? "/macbook-lid.jpg"} alt="" className="absolute inset-0 h-full w-full select-none object-cover [transform:rotate(180deg)]" />
                </div>
              </div>
            </div>

            <div className="relative -z-10 h-[22rem] w-[32rem] overflow-hidden rounded-2xl bg-[linear-gradient(170deg,#b2b2b6,#9e9ea3)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] [transform-style:preserve-3d]">
              <div className="relative h-5 w-full"><div className="absolute inset-x-0 bottom-0 h-px bg-white/30" /></div>
              <div className="relative mx-[22px]">
                <SpeakerGrid className="left-[-19px]" />
                <Keypad lit={keyboardLit} />
                <SpeakerGrid className="right-[-19px]" />
              </div>
              <Trackpad />
              <div className="absolute inset-x-0 bottom-0 mx-auto h-1 w-24 rounded-t-3xl bg-black/20" />
              {showGradient && <div className="absolute inset-x-0 bottom-0 z-50 h-40 w-full bg-gradient-to-t from-white via-white to-transparent" />}
              {badge && <div className="absolute bottom-4 left-4">{badge}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PopupLayer({ revealed, reducedMotion }: { revealed: boolean; reducedMotion: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-2 z-20 [transform-style:preserve-3d]">
      <PopupCard depth={70} revealDelay={0} revealed={revealed} reducedMotion={reducedMotion} className="-left-[34px] top-[34px] w-[168px] bg-[#201b3a]/95 text-white">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#0b0a14] ring-1 ring-white/10">
            <img src="/logo.png" alt="SHN logo" className="h-7 w-7 object-contain brightness-0 invert" />
          </div>
          <div className="min-w-0">
            <strong className="mt-1 block text-[13px] font-semibold leading-[1.05] tracking-[-0.03em]">Shaun Michael<br />T. Belono-Ac.</strong>
            <small className="mt-1 block text-[9px] text-white/60">Fourth-year IT student</small>
          </div>
        </div>
      </PopupCard>
      <PopupCard depth={120} revealDelay={0.22} revealed={revealed} reducedMotion={reducedMotion} brightEdge className="-right-[42px] top-[28px] w-[190px] bg-[#f4f4f3] text-[#1d1d1f]">
        <div className="flex items-center gap-2.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white shadow-[0_1px_4px_rgba(0,0,0,0.12)]">
            <img src="/phinma.png" alt="PHINMA Cagayan de Oro College logo" className="h-9 w-9 object-contain" />
          </div>
          <div className="min-w-0">
            <strong className="mt-1 block text-[13px] font-semibold leading-[1.1] tracking-[-0.02em]">PHINMA Cagayan<br />de Oro College</strong>
            <small className="mt-1 block text-[9px] text-black/55">System Development · Digital Arts</small>
          </div>
        </div>
      </PopupCard>
      <PopupCard depth={60} revealDelay={0.44} revealed={revealed} reducedMotion={reducedMotion} className="bottom-[-30px] left-[66px] w-[228px] bg-[#201b3a]/95 text-white">
        <p className="mt-2 text-[9px] leading-[1.35] text-white/60">Creating practical digital solutions while strengthening collaboration and problem-solving.</p>
      </PopupCard>
      <PopupCard depth={150} revealDelay={0.66} revealed={revealed} reducedMotion={reducedMotion} brightEdge className="bottom-[32px] right-[28px] w-[204px] bg-[#f4f4f3] text-[#1d1d1f]">
        <span>
          <small className="block text-[9px] leading-[1.3] text-black/55">Eager to contribute, learn, and grow as a creative, adaptable professional.</small>
        </span>
      </PopupCard>
    </div>
  );
}

function PopupCard({ className, children, brightEdge = false, depth, revealDelay, revealed, reducedMotion }: {
  className: string;
  children: ReactNode;
  brightEdge?: boolean;
  depth: number;
  revealDelay: number;
  revealed: boolean;
  reducedMotion: boolean;
}) {
  const content = <div className="relative rounded-[inherit] p-3">{children}</div>;
  const hiddenTransform = "translateZ(0px) translateY(34px) scale(0.82)";
  const visibleTransform = `translateZ(${depth}px) translateY(0px) scale(1)`;

  return (
    <motion.div
      initial={{ opacity: 0, transform: hiddenTransform }}
      animate={{
        opacity: revealed ? 1 : 0,
        transform: revealed ? visibleTransform : hiddenTransform,
      }}
      transition={{
        duration: reducedMotion ? 0.01 : 0.75,
        delay: reducedMotion ? 0 : revealDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn("absolute overflow-hidden rounded-[14px] shadow-[0_26px_50px_rgba(0,0,0,0.5)]", className)}
      style={{ willChange: "transform, opacity" }}
    >
      <AIGradientBorder brightEdge={brightEdge}>{content}</AIGradientBorder>
    </motion.div>
  );
}

export function AIGradientBorder({ children, brightEdge = false, duration = brightEdge ? 2.4 : 3 }: { children: ReactNode; brightEdge?: boolean; duration?: number }) {
  const turn = useMotionValue(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = animate(turn, 1, {
      ease: "linear",
      duration,
      repeat: Infinity,
    });

    return () => animation.stop();
  }, [duration, turn]);

  const gradient = useMotionTemplate`conic-gradient(from ${turn}turn, transparent 0%, #f472b600 5%, #f472b6 10%, #c084fc 18%, #818cf8 26%, #38bdf8 34%, #2dd4bf 42%, #fbbf24 46%, #fbbf2400 52%, transparent 56%)`;

  return (
    <div className="relative isolate overflow-hidden rounded-[inherit]">
      <motion.div
        style={{ backgroundImage: gradient }}
        className={cn(
          "pointer-events-none absolute inset-[-40%] z-0 rounded-[inherit] [mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,transparent_50%,black_100%)]",
          brightEdge ? "opacity-100 blur-[26px] saturate-150" : "opacity-70 blur-[22px]",
        )}
      />

      <div className="relative z-[1] rounded-[inherit]">{children}</div>

      <motion.div
        style={{
          backgroundImage: gradient,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
        className={cn(
          "pointer-events-none absolute inset-0 z-[2] rounded-[inherit]",
          brightEdge
            ? "p-[2px] brightness-125 saturate-150 drop-shadow-[0_0_2px_rgba(192,132,252,0.85)]"
            : "p-px",
        )}
      />
    </div>
  );
}

const keyRows: KeyRow[] = [
  {
    functionRow: true,
    keys: [{ label: "esc", variant: "label", align: "left" }, ...Array.from({ length: 12 }, (_, index) => ({ label: `F${index + 1}`, variant: "function" as const })), { label: "●", variant: "track", flex: 0.5 }],
  },
  {
    keys: [...numberKeys(["~|`", "!|1", "@|2", "#|3", "$|4", "%|5", "^|6", "&|7", "*|8", "(|9", ")|0", "_|-", "+|="]), { label: "delete", variant: "label", flex: 1.5, align: "right" }],
  },
  {
    keys: [{ label: "tab", variant: "label", flex: 1.5, align: "left" }, ...letterKeys("QWERTYUIOP"), ...numberKeys(["{|[", "}|]", "||\\"])],
  },
  {
    keys: [{ label: "caps lock", variant: "label", flex: 1.75, align: "left", dot: true }, ...letterKeys("ASDFGHJKL"), ...numberKeys([":|;", "\"|'" ]), { label: "return", variant: "label", flex: 1.75, align: "right" }],
  },
  {
    keys: [{ label: "shift", variant: "label", flex: 2.25, align: "left" }, ...letterKeys("ZXCVBNM"), ...numberKeys(["<|,", ">|.", "?|/"]), { label: "shift", variant: "label", flex: 2.25, align: "right" }],
  },
  {
    keys: [
      { label: "fn", secondary: "◎", variant: "modifier" },
      { label: "control", secondary: "^", variant: "modifier" },
      { label: "option", secondary: "⌥", variant: "modifier" },
      { label: "command", secondary: "⌘", variant: "modifier", flex: 1.25 },
      { label: "", variant: "modifier", flex: 5 },
      { label: "command", secondary: "⌘", variant: "modifier", flex: 1.25 },
      { label: "option", secondary: "⌥", variant: "modifier" },
      { label: "←", variant: "arrow" },
      "arrow-stack",
      { label: "→", variant: "arrow" },
    ],
  },
];

function letterKeys(value: string): KeySpec[] {
  return value.split("").map((label) => ({ label, variant: "letter" }));
}

function numberKeys(value: string[]): KeySpec[] {
  return value.map((label) => ({ label, variant: "number" }));
}

function Keypad({ lit }: { lit: boolean }) {
  return (
    <div className="rounded-[7px] bg-[linear-gradient(180deg,#85858a,#98989d)] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35),0_1px_0_rgba(255,255,255,0.35)] [transform:translateZ(0)] [will-change:transform]">
      {keyRows.map((row, rowIndex) => (
        <div key={rowIndex} className={cn("flex w-full gap-[3px]", row.functionRow ? "h-[18px]" : "h-7", rowIndex === keyRows.length - 1 ? "" : "mb-[3px]")}>
          {row.keys.map((key, keyIndex) => key === "arrow-stack" ? (
            <div key={`${rowIndex}-${keyIndex}`} className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <KBtn label="↑" variant="arrow" lit={lit} compact />
              <KBtn label="↓" variant="arrow" lit={lit} compact />
            </div>
          ) : <KBtn key={`${rowIndex}-${keyIndex}`} lit={lit} {...key} />)}
        </div>
      ))}
    </div>
  );
}

function KBtn({ label, flex = 1, variant = "label", align = "center", secondary, dot = false, lit, compact = false }: KeySpec & { lit: boolean; compact?: boolean }) {
  const alignClass = align === "left" ? "items-start justify-end pb-[3px] pl-1" : align === "right" ? "items-end justify-end pb-[3px] pr-1" : "items-center justify-center";
  const variantClass = variant === "letter" ? "text-[11px]" : variant === "number" ? "text-[6.5px]" : variant === "function" ? "text-[6.5px]" : variant === "modifier" ? "text-[6px]" : "text-[6px]";
  const capBackground = variant === "track" ? "bg-[linear-gradient(#c6c6ca,#8e8e93)] text-[#2a2a2d]" : "bg-[linear-gradient(180deg,#252528,#131315)]";

  return (
    <div className={cn("flex min-w-0 rounded-[4px] transition-[box-shadow] duration-1000", lit && "shadow-[0_0_6px_rgba(255,255,255,0.28)]")} style={{ flex: `${flex} 1 0%` }}>
      <div className={cn("relative flex min-w-0 flex-1 rounded-[4px] leading-[1.1] text-[#8d8d92] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-1000 [font-variant-emoji:text]", capBackground, compact ? "h-[13px]" : "h-full", lit && variant !== "track" && "text-[#f2f2f5]", variantClass, alignClass)}>
        {dot && <span className="absolute left-1 top-[3px]">•</span>}
        {variant === "number" ? (() => { const [upper, lower] = label.split("|"); return <><span className="text-[6.5px]">{upper}</span><span className="text-[10px]">{lower}</span></>; })() : variant === "track" ? <span className="h-[55%] aspect-square rounded-[2px] bg-[#2a2a2d] opacity-85" /> : variant === "modifier" ? label === "fn" ? <><span className="absolute right-1 top-[3px] text-[4.5px] leading-none">fn</span><span className="absolute bottom-[3px] left-1"><GlobeGlyph /></span></> : <><span className="absolute right-1 top-[3px] text-[8px] leading-none">{secondary}</span><span className="absolute bottom-[3px] left-1 text-[6px] leading-none">{label}</span></> : variant === "function" ? <><span className="mb-px"><FunctionGlyph index={Number(label.slice(1))} /></span><span className="text-[4.5px] leading-none">{label}</span></> : variant === "arrow" ? <ArrowGlyph direction={label} /> : label}
      </div>
    </div>
  );
}

function FunctionGlyph({ index }: { index: number }) {
  const rays = "M6 1.2v1.4M6 9.4v1.4M1.2 6h1.4M9.4 6h1.4M2.6 2.6l1 1M8.4 8.4l1 1M9.4 2.6l-1 1M3.6 8.4l-1 1";
  const speaker = "M1.5 4.5h2l3-2.5v8l-3-2.5h-2z";
  const common = { className: "h-[7px] w-[7px] shrink-0", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: 1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

  if (index === 1) return <svg {...common}><path d={rays} /><circle cx="6" cy="6" r="1.6" /></svg>;
  if (index === 2) return <svg {...common}><path d={rays} /><circle cx="6" cy="6" r="2.4" fill="currentColor" /></svg>;
  if (index === 3) return <svg {...common}><rect x="3" y="1.5" width="6" height="3.5" rx="0.5" /><rect x="1" y="7" width="4" height="3.5" rx="0.5" /><rect x="7" y="7" width="4" height="3.5" rx="0.5" /></svg>;
  if (index === 4) return <svg {...common}><circle cx="5" cy="5" r="3.2" /><path d="M7.4 7.4L10.6 10.6" /></svg>;
  if (index === 5) return <svg {...common}><rect x="4.5" y="1" width="3" height="5.5" rx="1.5" /><path d="M2.8 5.5a3.2 3.2 0 0 0 6.4 0M6 8.7V11" /></svg>;
  if (index === 6) return <svg {...common}><path d="M9.6 7.6A4.3 4.3 0 1 1 4.4 2.4a3.4 3.4 0 0 0 5.2 5.2z" fill="currentColor" stroke="none" /></svg>;
  if (index === 7) return <svg {...common}><path d="M6 2.5v7L1.2 6zM10.8 2.5v7L6 6z" fill="currentColor" stroke="none" /></svg>;
  if (index === 8) return <svg {...common}><path d="M1.5 2.5v7L7 6zM8.3 2.5h1.2v7H8.3zM10.3 2.5h1.2v7h-1.2z" fill="currentColor" stroke="none" /></svg>;
  if (index === 9) return <svg {...common}><path d="M6 2.5v7L10.8 6zM1.2 2.5v7L6 6z" fill="currentColor" stroke="none" /></svg>;
  if (index === 10) return <svg {...common}><path d={speaker} fill="currentColor" stroke="none" /></svg>;
  if (index === 11) return <svg {...common}><path d={speaker} fill="currentColor" stroke="none" /><path d="M8.2 4.6a2 2 0 0 1 0 2.8" /></svg>;
  return <svg {...common}><path d={speaker} fill="currentColor" stroke="none" /><path d="M8.2 4.6a2 2 0 0 1 0 2.8M9.6 3.2a4 4 0 0 1 0 5.6" /></svg>;
}

function GlobeGlyph() {
  return <svg className="h-[7px] w-[7px]" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="0.9" aria-hidden="true"><circle cx="5" cy="5" r="4" /><ellipse cx="5" cy="5" rx="1.8" ry="4" /><path d="M1 5h8" /></svg>;
}

function ArrowGlyph({ direction }: { direction: string }) {
  const paths = { "←": "M8.5 2.5v7L3 6z", "↑": "M2.5 8.5h7L6 3z", "↓": "M2.5 3.5h7L6 9z", "→": "M3.5 2.5v7L9 6z" };
  return <svg className="h-[6px] w-[6px]" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d={paths[direction as keyof typeof paths] ?? paths["→"]} /></svg>;
}

function Trackpad() {
  return <div className="mx-auto mt-2 h-[124px] w-[39%] rounded-[10px] border border-black/20 bg-gradient-to-br from-black/[0.07] to-white/[0.07] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]" />;
}

function SpeakerGrid({ className }: { className: string }) {
  return <div className={cn("absolute top-2 h-[162px] w-3.5 rounded-[2px]", className)} style={{ backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.4) 0.6px, transparent 0.7px)", backgroundSize: "3px 3px" }} />;
}
function clamp(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)); }
function segment(value: number, start: number, end: number) { return clamp((value - start) / (end - start), 0, 1); }
function easeInOut(value: number) { return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2; }
function easeOut(value: number) { return 1 - Math.pow(1 - value, 3); }
