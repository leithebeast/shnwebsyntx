"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

export type CertificateEntry = {
  heading: string;
  subheading: string;
  pdfSrc: string;
  previewSrc: string;
  accent: string;
};

type CertificateHoverLinksProps = {
  certificates: CertificateEntry[];
};

type CertificateRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type CertificateModal = {
  certificate: CertificateEntry;
  source: CertificateRect;
  target: CertificateRect;
};

const CERTIFICATE_ASPECT_RATIO = 1200 / 812;

function getCertificateFrameRect(): CertificateRect {
  const horizontalGutter = window.innerWidth < 640 ? 16 : 32;
  const verticalGutter = window.innerHeight < 700 ? 16 : 32;
  const maxWidth = Math.min(1200, Math.max(1, window.innerWidth - horizontalGutter * 2));
  const maxHeight = Math.max(1, window.innerHeight - verticalGutter * 2);
  const width = Math.min(maxWidth, maxHeight * CERTIFICATE_ASPECT_RATIO);
  const height = width / CERTIFICATE_ASPECT_RATIO;

  return {
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - height) / 2,
    width,
    height,
  };
}

function getRowTransform(source: CertificateRect, target: CertificateRect, reducedMotion: boolean) {
  if (reducedMotion) return { x: 0, y: 0, scaleX: 1, scaleY: 1 };

  return {
    x: source.left + source.width / 2 - (target.left + target.width / 2),
    y: source.top + source.height / 2 - (target.top + target.height / 2),
    scaleX: source.width / target.width,
    scaleY: source.height / target.height,
  };
}

export function CertificateHoverLinks({ certificates }: CertificateHoverLinksProps) {
  const [certificateModal, setCertificateModal] = useState<CertificateModal | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion);

  const openCertificate = (certificate: CertificateEntry, trigger: HTMLButtonElement) => {
    setCertificateModal({
      certificate,
      source: trigger.getBoundingClientRect(),
      target: getCertificateFrameRect(),
    });
    setIsOpen(true);
  };

  useEffect(() => {
    if (!certificateModal) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [certificateModal]);

  useEffect(() => {
    if (!certificateModal) return;

    const updateTarget = () => {
      setCertificateModal((current) => current ? { ...current, target: getCertificateFrameRect() } : current);
    };

    window.addEventListener("resize", updateTarget);
    return () => window.removeEventListener("resize", updateTarget);
  }, [certificateModal]);

  return (
    <>
      <div className="mx-auto max-w-5xl px-2 sm:px-4">
        <div>
          {certificates.map((certificate) => (
            <CertificateLink key={certificate.pdfSrc} certificate={certificate} onOpen={(trigger) => openCertificate(certificate, trigger)} />
          ))}
        </div>
      </div>

      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          if (!isOpen) setCertificateModal(null);
        }}
      >
        {isOpen && certificateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[120] bg-black/78"
            role="dialog"
            aria-modal="true"
            aria-label={`${certificateModal.certificate.heading} certificate preview`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <motion.div
              initial={getRowTransform(certificateModal.source, certificateModal.target, shouldReduceMotion)}
              animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
              exit={getRowTransform(certificateModal.source, certificateModal.target, shouldReduceMotion)}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.9, ease: [0.76, 0, 0.24, 1] }}
              style={{
                left: certificateModal.target.left,
                top: certificateModal.target.top,
                width: certificateModal.target.width,
                height: certificateModal.target.height,
              }}
              className="fixed overflow-hidden rounded-[0.35rem] border border-white/20 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.65)]"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <motion.button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close certificate preview"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-[#08111f]/90 text-white shadow-lg transition-colors hover:bg-[#08111f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-200 sm:right-4 sm:top-4"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
              <img
                src={certificateModal.certificate.previewSrc}
                alt={`${certificateModal.certificate.heading} certificate`}
                draggable={false}
                className="block h-full w-full select-none object-cover"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CertificateLink({ certificate, onOpen }: { certificate: CertificateEntry; onOpen: (trigger: HTMLButtonElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 260, damping: 26, mass: 0.45 });
  const mouseYSpring = useSpring(y, { stiffness: 260, damping: 26, mass: 0.45 });
  const top = useTransform(mouseYSpring, [0.5, -0.5], ["24%", "40%"]);
  const left = useTransform(mouseXSpring, [0.5, -0.5], ["80%", "86%"]);

  const handleMouseMove = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => {
        if (ref.current) onOpen(ref.current);
      }}
      onMouseMove={handleMouseMove}
      initial="initial"
      whileHover="whileHover"
      whileFocus="whileHover"
      className="group relative flex w-full items-center justify-between border-b-2 border-white/10 py-5 text-left transition-colors duration-500 last:border-b-0 sm:py-8"
    >
      <div className="relative z-20 min-w-0 max-w-[calc(100%-4rem)] pr-2 sm:max-w-[calc(100%-19rem)] sm:pr-0">
        <motion.span
          variants={{ initial: { x: 0 }, whileHover: { x: -12 } }}
          transition={{ type: "spring", stiffness: 260, damping: 24, staggerChildren: 0.045, delayChildren: 0.08 }}
          className="relative block text-[clamp(1.55rem,5vw,3.7rem)] font-bold leading-none tracking-[-0.065em] text-slate-500 transition-colors duration-500 group-hover:text-white group-focus-visible:text-white"
        >
          {certificate.heading.split("").map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              variants={{ initial: { x: 0 }, whileHover: { x: 12 } }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="inline-block whitespace-pre"
            >
              {letter}
            </motion.span>
          ))}
        </motion.span>
        <span className="relative z-10 mt-3 block text-xs text-slate-500 transition-colors duration-500 group-hover:text-slate-200 group-focus-visible:text-slate-200 sm:text-sm">
          {certificate.subheading}
        </span>
      </div>

      <motion.div
        style={{ top, left, translateX: "-50%", translateY: "-50%" }}
        variants={{ initial: { scale: 0, rotate: "-10deg", opacity: 0 }, whileHover: { scale: 1, rotate: "8deg", opacity: 1 } }}
        transition={{ type: "spring", stiffness: 240, damping: 20, mass: 0.8 }}
        className="pointer-events-none absolute z-0 h-28 w-36 overflow-hidden rounded-xl border border-white/25 bg-white shadow-2xl sm:h-40 sm:w-56"
      >
        <img
          src={certificate.previewSrc}
          title={`${certificate.heading} hover preview`}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover bg-white"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/25" />
      </motion.div>

      <motion.span
        variants={{ initial: { x: "25%", opacity: 0 }, whileHover: { x: "0%", opacity: 1 } }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative z-10 shrink-0 p-2 text-slate-200"
      >
        <ArrowUpRight className="h-9 w-9 sm:h-12 sm:w-12" aria-hidden="true" />
        <span className="sr-only">Open certificate preview</span>
      </motion.span>
    </motion.button>
  );
}
