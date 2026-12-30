"use client";

import {
  BriefcaseBusiness,
  CheckCircle2,
  FolderKanban,
  Gamepad2,
  GraduationCap,
  Home,
  Mail,
  Palette,
  SquareTerminal,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { IconBrandGithub } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { LogoItem, LogoRolodex } from "@/components/ui/logo-rolodex";
import { MacbookScroll } from "@/components/ui/macbook-scroll";
import { MorphingText } from "@/components/ui/morphing-text";
import { CertificateHoverLinks } from "@/components/ui/certificate-hover-links";
import { SwipeChecklist } from "@/components/ui/swipe-checklist";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { Tooltip } from "@/components/ui/tooltip-card";
import { FloatingDock } from "@/components/ui/floating-dock";
import { WavyBackground } from "@/components/ui/wavy-background";
import { ReactLenis, useLenis } from "lenis/react";
import { AnimatePresence, MotionConfig, motion, useDragControls, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

type SectionId =
  | "home"
  | "profile"
  | "projects"
  | "experience"
  | "strengths"
  | "contact";

type Project = {
  title: string;
  category: string;
  year: string;
  description: string;
  detail: string;
  image?: string;
  imageAlt?: string;
  tags: string[];
  icon: LucideIcon;
  accent: "lime" | "coral" | "blue" | "violet";
};

const navItems: { id: SectionId; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Certifications" },
  { id: "strengths", label: "What I Bring" },
  { id: "contact", label: "Contact" },
];

const welcomeWaveColors = ["#fde672", "#f98516", "#ea2a55", "#c41fd8", "#7c35f5"];
const menuWaveColors = ["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"];
const heroMessages = [
  "Shaun Michael T. Belono-Ac",
  "Ready to Learn and Improve",
  "WILLING TO EXPLORE REAL WORK EXPERIENCE",
];

const whatIBringWorkspaceImages = [
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85",
];

const certificateEntries = [
  {
    heading: "Networking",
    subheading: "Cisco Packet Tracer · Certificate",
    pdfSrc: "/certificates/exploring-networking-with-cisco-packet-tracer.pdf",
    previewSrc: "/certificates/exploring-networking-with-cisco-packet-tracer.pdf.png",
    accent: "#bef264",
  },
  {
    heading: "Network Basics",
    subheading: "Cisco Packet Tracer · Certificate",
    pdfSrc: "/certificates/getting-started-with-cisco-packet-tracer.pdf",
    previewSrc: "/certificates/getting-started-with-cisco-packet-tracer.pdf.png",
    accent: "#67e8f9",
  },
  {
    heading: "IT Support",
    subheading: "Customer support foundations · Certificate",
    pdfSrc: "/certificates/it-customer-support-basics.pdf",
    previewSrc: "/certificates/it-customer-support-basics.pdf.png",
    accent: "#f9a8d4",
  },
  {
    heading: "Cybersecurity",
    subheading: "Cybersecurity foundations · Certificate",
    pdfSrc: "/certificates/introduction-to-cybersecurity.pdf",
    previewSrc: "/certificates/introduction-to-cybersecurity.pdf.png",
    accent: "#c4b5fd",
  },
];

const navIcons: Record<SectionId, LucideIcon> = {
  home: Home,
  profile: UserRound,
  projects: FolderKanban,
  experience: BriefcaseBusiness,
  strengths: CheckCircle2,
  contact: Mail,
};

const HAMBURGER_VARIANTS = {
  top: {
    open: { rotate: ["0deg", "0deg", "45deg"], top: ["35%", "50%", "50%"] },
    closed: { rotate: ["45deg", "0deg", "0deg"], top: ["50%", "50%", "35%"] },
  },
  middle: {
    open: { rotate: ["0deg", "0deg", "-45deg"] },
    closed: { rotate: ["-45deg", "0deg", "0deg"] },
  },
  bottom: {
    open: { rotate: ["0deg", "0deg", "45deg"], bottom: ["35%", "50%", "50%"], left: "50%" },
    closed: { rotate: ["45deg", "0deg", "0deg"], bottom: ["50%", "50%", "35%"], left: "calc(50% + 10px)" },
  },
};

function MenuToggleIcon({ open }: { open: boolean }) {
  return (
    <MotionConfig transition={{ duration: 0.5, ease: "easeInOut" }}>
      <motion.span
        initial={false}
        animate={open ? "open" : "closed"}
        className="relative block h-8 w-10"
        aria-hidden="true"
      >
        <motion.span
          variants={HAMBURGER_VARIANTS.top}
          className="absolute h-1 w-10 bg-current"
          style={{ y: "-50%", left: "50%", x: "-50%", top: "35%" }}
        />
        <motion.span
          variants={HAMBURGER_VARIANTS.middle}
          className="absolute h-1 w-10 bg-current"
          style={{ left: "50%", x: "-50%", top: "50%", y: "-50%" }}
        />
        <motion.span
          variants={HAMBURGER_VARIANTS.bottom}
          className="absolute h-1 w-5 bg-current"
          style={{ x: "-50%", y: "50%", bottom: "35%", left: "calc(50% + 10px)" }}
        />
      </motion.span>
    </MotionConfig>
  );
}

const projects: Project[] = [
  {
    title: "G. Pelaez Integrated School SIS",
    category: "Capstone project",
    year: "2026",
    description:
      "A DepEd academic monitoring system for learner records, enrollment, schedules, attendance, grades, report cards, and learner support.",
    detail:
      "A role-aware school information system designed to turn everyday academic workflows into a clearer, more connected experience for staff and learners.",
    image: "/projects/deped.png",
    imageAlt: "DepEd academic monitoring system preview",
    tags: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
    icon: GraduationCap,
    accent: "lime",
  },
  {
    title: "Numen in the Sewers",
    category: "Game Expo project",
    year: "2026",
    description:
      "A 2D action-adventure game for Android and Windows where players defeat a final boss to escape a dungeon.",
    detail:
      "A systems-focused game project combining combat design, progression, and visual storytelling into a playable experience.",
    image: "/projects/numen-in-the-sewers.png",
    imageAlt: "Numen in the Sewers game preview",
    tags: ["Unity", "C#"],
    icon: Gamepad2,
    accent: "coral",
  },
  {
    title: "GlowAura",
    category: "Client Based project",
    year: "2025–2026",
    description:
      "A responsive static e-commerce website built with HTML, CSS, and JavaScript to showcase beauty products through a modern, user-friendly interface.",
    detail:
      "The project features product listings, category navigation, search functionality, shopping cart interactions, and responsive layouts, demonstrating frontend web development and UI/UX design principles.",
    image: "/projects/glow-aura.png",
    imageAlt: "Glow Aura beauty products website preview",
    tags: ["HTML", "CSS", "JavaScript"],
    icon: Palette,
    accent: "violet",
  },
  {
    title: "Resize",
    category: "Personal project",
    year: "2025–2026",
    description:
      "A web-based image resizing application that enables users to securely sign in with their Google account and resize images efficiently.",
    detail:
      "The application provides real-time image previews, allowing users to compare the original and resized versions before downloading the processed image.",
    image: "/projects/resize-tool.png",
    imageAlt: "Resize image tool preview",
    tags: ["HTML5", "CSS3", "JavaScript"],
    icon: SquareTerminal,
    accent: "lime",
  },
  {
    title: "Rental Management System",
    category: "Final project",
    year: "SY. 2024–2025 · First Semester",
    description:
      "A web-based rental management system that streamlines tenant and payment management.",
    detail:
      "The system enables secure user authentication, tenant record management, payment tracking, financial report generation, and printable payment summaries, improving the efficiency and accuracy of rental operations.",
    image: "/projects/rental.png",
    imageAlt: "Rental management system preview",
    tags: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
    icon: BriefcaseBusiness,
    accent: "coral",
  },
];

const accentClasses = {
  lime: {
    icon: "bg-lime-300/15 text-lime-200",
    line: "bg-lime-300",
    tag: "border-lime-200/20 bg-lime-200/10 text-lime-100",
  },
  coral: {
    icon: "bg-orange-300/15 text-orange-200",
    line: "bg-orange-300",
    tag: "border-orange-200/20 bg-orange-200/10 text-orange-100",
  },
  blue: {
    icon: "bg-sky-300/15 text-sky-200",
    line: "bg-sky-300",
    tag: "border-sky-200/20 bg-sky-200/10 text-sky-100",
  },
  violet: {
    icon: "bg-violet-300/15 text-violet-200",
    line: "bg-violet-300",
    tag: "border-violet-200/20 bg-violet-200/10 text-violet-100",
  },
};

function SectionHeading({
  kicker,
  title,
  description,
  sparkles = false,
  reveal = true,
}: {
  kicker?: string;
  title: ReactNode;
  description?: string;
  sparkles?: boolean;
  reveal?: boolean;
}) {
  return (
    <div className={`relative mb-16 w-full max-w-none sm:mb-20 ${sparkles ? "isolate overflow-hidden rounded-[2rem] py-8 pb-14 sm:py-10 sm:pb-16" : ""}`} data-reveal={reveal ? "up" : undefined}>
      <div className="relative z-10">
        {kicker && <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-lime-300">{kicker}</p>}
        <ScreenFitTitle>{title}</ScreenFitTitle>
        {description && <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">{description}</p>}
      </div>
    </div>
  );
}
function BookPageSection({ id, children, className }: { id: SectionId; children: ReactNode; className?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 72%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    mass: 0.4,
  });
  const y = useTransform(smoothProgress, [0, 1], [72, 0]);
  const rotateX = useTransform(smoothProgress, [0, 1], [2.5, 0]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={cn("relative z-20 -mx-6 mt-[-5rem] border-t border-white/10 bg-[#08111f] px-6 pt-20 sm:-mx-10 sm:px-10 sm:pt-24 lg:-mx-16 lg:px-16", id === "profile" ? "pb-0" : "pb-24", className)}
    >
      <motion.div style={id === "profile" ? undefined : { y, rotateX, transformPerspective: 1400 }}>
        {children}
      </motion.div>
    </section>
  );
}

const profileIntro = "I am a fourth-year student at PHINMA Cagayan de Oro College, specializing in System Development and Digital Arts. Through academic and freelance projects, I have gained experience creating practical digital solutions and learned the value of collaboration and problem-solving.";
const profileGoal = "I am eager to gain real-world experience through an internship, contribute to a professional team, and continue growing as a creative and adaptable professional.";

function LaptopTooltipCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="px-5 py-4">
      <p className="text-base font-bold leading-tight tracking-[-0.03em] text-[#08111f]">{title}</p>
      <div className="mt-2 text-xs font-medium leading-5 text-[#27364a]">{children}</div>
    </div>
  );
}

function ScreenFitTitle({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    let frame = 0;

    const resizeText = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let min = 1;
        let max = 2500;

        while (min <= max) {
          const mid = Math.floor((min + max) / 2);
          text.style.fontSize = `${mid}px`;

          if (text.offsetWidth <= container.offsetWidth) {
            min = mid + 1;
          } else {
            max = mid - 1;
          }
        }

        text.style.fontSize = `${Math.max(max, 1)}px`;
      });
    };

    resizeText();
    window.addEventListener("resize", resizeText);

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resizeText);
    observer?.observe(container);
    document.fonts?.ready.then(resizeText);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resizeText);
      observer?.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full max-w-full overflow-hidden text-center">
      <h2
        ref={textRef}
        className="inline-block whitespace-nowrap text-4xl font-bold uppercase leading-[0.75] tracking-[-0.08em] text-slate-700"
        style={{ fontSize: "3rem" }}
      >
        {children}
      </h2>
    </div>
  );
}

function OpeningState() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [loaderFadeComplete, setLoaderFadeComplete] = useState(false);
  const [logoMinimizeComplete, setLogoMinimizeComplete] = useState(false);
  const [logoExitTransform, setLogoExitTransform] = useState({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
  const logoRef = useRef<SVGSVGElement>(null);
  const completionSentRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), reducedMotion ? 350 : 2400);
    return () => window.clearTimeout(exitTimer);
  }, [reducedMotion]);

  useEffect(() => {
    if (!exiting || reducedMotion) return;

    const openingLogo = logoRef.current;
    const headerLogo = document.getElementById("portfolio-header-logo");
    if (!openingLogo || !headerLogo) return;

    const openingBounds = openingLogo.getBoundingClientRect();
    const headerBounds = headerLogo.getBoundingClientRect();
    setLogoExitTransform({
      x: headerBounds.left + headerBounds.width / 2 - (openingBounds.left + openingBounds.width / 2),
      y: headerBounds.top + headerBounds.height / 2 - (openingBounds.top + openingBounds.height / 2),
      scaleX: headerBounds.width / openingBounds.width,
      scaleY: headerBounds.height / openingBounds.height,
    });
  }, [exiting, reducedMotion]);

  useEffect(() => {
    if (!exiting || !loaderFadeComplete || !logoMinimizeComplete || completionSentRef.current) return;

    completionSentRef.current = true;
    window.dispatchEvent(new Event("portfolio-opening-complete"));
    setVisible(false);
  }, [exiting, loaderFadeComplete, logoMinimizeComplete]);

  useEffect(() => {
    if (!logoMinimizeComplete) return;

    window.dispatchEvent(new Event("portfolio-logo-minimize-complete"));
  }, [logoMinimizeComplete]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (exiting) setLoaderFadeComplete(true);
      }}
      className="fixed inset-0 z-[100] grid place-items-center bg-[#08111f]"
      aria-label="Opening portfolio"
    >
      <motion.svg
        ref={logoRef}
        className="opening-logo"
        viewBox="160 60 990 1085"
        role="img"
        aria-label="Shaun Michael T. Belono-Ac logo"
        animate={exiting ? logoExitTransform : { x: 0, y: 0, scaleX: 1, scaleY: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (exiting) setLogoMinimizeComplete(true);
        }}
      >
        <path pathLength="1" d="M465 151 L171 322 L171 700 L380 586 L379 893 L251 815 L251 793 L170 744 L167 860 L467 1058 L467 435 L259 551 L258 367 L377 301 L377 325 L466 271Z" />
        <path pathLength="1" d="M614 67 L500 130 L498 1069 L614 1138 L614 1030 L591 1015 L588 627 L717 703 L714 1014 L690 1030 L690 1135 L807 1066 L807 127 L695 65 L695 160 L720 176 L718 608 L591 530 L588 180 L614 163Z" />
        <path pathLength="1" d="M841 148 L929 200 L1052 600 L1052 358 L1021 340 L1021 250 L1139 319 L1146 860 L1055 917 L926 525 L925 900 L947 886 L947 978 L837 1049Z" />
      </motion.svg>
    </motion.div>
  );
}

export default function PortfolioShell() {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        smoothWheel: true,
        respectReducedMotion: true,
      }}
    >
      <PortfolioContent />
    </ReactLenis>
  );
}

function PortfolioContent() {
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [openingComplete, setOpeningComplete] = useState(false);
  const [headerLogoVisible, setHeaderLogoVisible] = useState(false);
  const [heroFadeInComplete, setHeroFadeInComplete] = useState(false);
  const [resumeDownloadState, setResumeDownloadState] = useState<"idle" | "loading" | "done">("idle");
  const resumeDownloadTimerRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const lenis = useLenis();

  const toggleMobileNavigation = () => setMobileOpen((open) => !open);
  const mobileNavigationLabel = mobileOpen ? "Close navigation" : "Open navigation";

  useEffect(() => {
    return () => {
      if (resumeDownloadTimerRef.current !== null) window.clearTimeout(resumeDownloadTimerRef.current);
    };
  }, []);

  const handleResumeDownload = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    if (resumeDownloadState !== "idle") {
      return;
    }

    setResumeDownloadState("loading");

    try {
      const response = await fetch("/resume.pdf", { cache: "no-store" });
      if (!response.ok) throw new Error(`Resume download failed with status ${response.status}`);

      const resumeBlob = await response.blob();
      const downloadUrl = URL.createObjectURL(resumeBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download = "Shaun-Michael-T-Belono-Ac-Resume.pdf";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

      setResumeDownloadState("done");
      resumeDownloadTimerRef.current = window.setTimeout(() => {
        setResumeDownloadState("idle");
        resumeDownloadTimerRef.current = null;
      }, 2000);
    } catch {
      setResumeDownloadState("idle");
    }
  };

  useEffect(() => {
    const completeOpening = () => setOpeningComplete(true);
    window.addEventListener("portfolio-opening-complete", completeOpening);
    return () => window.removeEventListener("portfolio-opening-complete", completeOpening);
  }, []);

  useEffect(() => {
    const showHeaderLogo = () => setHeaderLogoVisible(true);
    window.addEventListener("portfolio-logo-minimize-complete", showHeaderLogo);
    return () => window.removeEventListener("portfolio-logo-minimize-complete", showHeaderLogo);
  }, []);

  useEffect(() => {
    const updateHeader = () => setHeaderScrolled(window.scrollY > 96);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [lenis, mobileOpen]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (revealNodes.length === 0) return;

    document.documentElement.classList.add("reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-reveal-state", "visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );

    revealNodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  useEffect(() => {
    const targets = navItems
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));
    const intersectionRatios = new Map<Element, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          intersectionRatios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        const next = targets
          .filter((target) => (intersectionRatios.get(target) ?? 0) > 0)
          .sort((a, b) => (intersectionRatios.get(b) ?? 0) - (intersectionRatios.get(a) ?? 0))[0]?.id as SectionId | undefined;
        if (next) setActiveSection(next);
      },
      { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.1, 0.25, 0.5] },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: SectionId, closeMenu = true) => {
    if (closeMenu) setMobileOpen(false);
    if (mobileOpen) lenis?.start();
    const target = document.getElementById(id);
    if (!target) return;

    setActiveSection(id);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (lenis) {
      lenis.scrollTo(target, {
        offset: id === "home" ? 0 : -96,
        immediate: reducedMotion,
      });
      return;
    }

    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const dockItems = navItems.map((item) => {
    const Icon = navIcons[item.id];

    return {
      title: item.label,
      href: `#${item.id}`,
      active: activeSection === item.id,
      icon: <Icon className="h-full w-full" strokeWidth={1.8} aria-hidden="true" />,
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        scrollToSection(item.id);
      },
    };
  });

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#08111f] text-slate-100">
      <OpeningState />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
        <motion.div
          initial={false}
          animate={headerScrolled ? { y: "-100%", opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          className="pointer-events-auto border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-xl"
        >
        <div className="mx-auto flex h-[5rem] max-w-7xl items-center justify-between gap-6 px-6 sm:px-10 lg:px-16">
          <button type="button" onClick={() => scrollToSection("home")} className="flex h-10 shrink-0 items-center text-left">
            <motion.img
              id="portfolio-header-logo"
              src="/logo.png"
              alt="Shaun Michael T. Belono-Ac"
              initial={{ opacity: 0 }}
              animate={{ opacity: headerLogoVisible ? 1 : 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.8, ease: [0.76, 0, 0.24, 1] }}
              className="h-10 w-auto max-w-[7rem] object-contain brightness-0 invert"
            />
          </button>

          <div className="ml-auto hidden lg:block">
            <FloatingDock items={dockItems} desktopClassName="bg-transparent shadow-none" />
          </div>

        </div>

        </motion.div>

        <motion.button
          type="button"
          aria-label={mobileNavigationLabel}
          aria-expanded={mobileOpen}
          aria-controls="portfolio-mobile-navigation"
          aria-hidden={!mobileOpen && !headerScrolled}
          tabIndex={mobileOpen || headerScrolled ? 0 : -1}
          onClick={toggleMobileNavigation}
          initial={false}
          animate={mobileOpen || headerScrolled ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.75, y: -16 }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          style={{
            pointerEvents: mobileOpen || headerScrolled ? "auto" : "none",
            top: "calc(1rem + env(safe-area-inset-top))",
          }}
          className="fixed right-6 z-[70] inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#08111f] text-white shadow-xl shadow-black/20 backdrop-blur-xl transition-colors sm:right-10"
        >
          <MenuToggleIcon open={mobileOpen} />
        </motion.button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="portfolio-menu-overlay"
              id="portfolio-mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Portfolio navigation menu"
              initial={{ clipPath: "circle(0% at calc(100% - 3.5rem) 3.5rem)" }}
              animate={{ clipPath: "circle(150% at calc(100% - 3.5rem) 3.5rem)" }}
              exit={{ clipPath: "circle(0% at calc(100% - 3.5rem) 3.5rem)" }}
              transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
              data-lenis-prevent
              style={{
                top: "calc(0.75rem + env(safe-area-inset-top))",
                right: "0.75rem",
                bottom: "calc(0.75rem + env(safe-area-inset-bottom))",
                left: "0.75rem",
              }}
              className="pointer-events-auto fixed z-[60] isolate overflow-hidden rounded-[1.5rem] bg-white text-[#111214] shadow-2xl shadow-black/30"
            >
              <div className="absolute inset-0 z-0">
                <WavyBackground
                  containerClassName="h-full w-full"
                  backgroundFill="#f5f3ed"
                  colors={menuWaveColors}
                  waveWidth={50}
                  waveOpacity={0.5}
                  blur={10}
                  speed="fast"
                />
              </div>

              <div className="absolute left-0 top-0 grid h-20 w-20 place-items-center rounded-br-[1.5rem] bg-[#111214] sm:h-[5.25rem] sm:w-[5.25rem]">
                <img src="/logo.png" alt="SHN logo" className="h-12 w-auto object-contain brightness-0 invert" />
              </div>

              <div className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 px-6 sm:px-12 lg:px-[8vw]">
                <ul className="group/menu flex h-[62vh] max-h-[40rem] flex-col justify-between overflow-visible pr-2 sm:h-[66vh]">
                  {navItems.map((item, index) => {
                    const isActive = activeSection === item.id;
                    return (
                      <motion.li
                        key={item.id}
                        initial={{ opacity: 0, y: "105%", rotate: 2 }}
                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                        exit={{ opacity: 0, y: "105%", rotate: 2 }}
                        transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: 0.35 + index * 0.09 }}
                        className="overflow-hidden"
                      >
                        <button
                          type="button"
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => {
                            setMobileOpen(false);
                            scrollToSection(item.id, false);
                          }}
                          style={{ fontSize: "clamp(2rem, min(10vw, 11vh), 9rem)", lineHeight: 0.88 }}
                          className={`block w-full max-w-full break-words text-left font-semibold tracking-[-0.055em] transition-[color,opacity,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 group-hover/menu:opacity-40 hover:!translate-x-3 hover:!opacity-100 focus-visible:!opacity-100 ${isActive ? "text-[#111214] opacity-100" : "text-black/40 opacity-40"}`}
                        >
                          {item.label.toLowerCase()}
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>

              <motion.a
                href="https://github.com/shaun-algo"
                target="_blank"
                rel="noreferrer"
                aria-label="Open GitHub profile"
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
                className="absolute bottom-7 left-6 z-10 text-[#111214] transition-transform hover:scale-110 sm:left-10"
              >
                <IconBrandGithub size={25} stroke={1.8} />
              </motion.a>

            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        <section
          id="home"
          className="relative left-1/2 flex min-h-[100svh] w-screen -translate-x-1/2 items-center overflow-hidden bg-[#0a0a0a] px-6 pb-20 pt-32 sm:px-10 lg:px-16 lg:pt-32"
        >
          <motion.div
            className="pointer-events-none absolute inset-0 z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: openingComplete ? 1 : 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <WavyBackground
              containerClassName="h-full w-full"
              backgroundFill="#0a0a0a"
              colors={welcomeWaveColors}
              waveWidth={50}
              waveOpacity={0.45}
              blur={10}
              speed="fast"
              diagonal
            />
          </motion.div>
          <div aria-hidden="true" className="hero-ribbon pointer-events-none" />
          <div aria-hidden="true" className="hero-vignette pointer-events-none" />
          <motion.div
            className="relative z-10 mx-auto w-full max-w-5xl py-12 text-center sm:py-20"
            initial={{ opacity: 0, y: 24 }}
            animate={openingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.9, delay: reducedMotion ? 0 : 0.12, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.p
              className="mb-6 text-sm font-semibold uppercase tracking-[0.32em] text-white/75"
              initial={{ opacity: 0, y: 10 }}
              animate={openingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.7, delay: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
            >
              Hello, I&apos;m
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={openingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.85, delay: reducedMotion ? 0 : 0.3, ease: [0.76, 0, 0.24, 1] }}
              onAnimationComplete={() => {
                if (openingComplete) setHeroFadeInComplete(true);
              }}
            >
              <MorphingText active={heroFadeInComplete} texts={heroMessages} className="hero-display text-white" />
            </motion.div>
            <motion.div
              className="hero-body mt-4 flex flex-col items-center"
              initial={{ opacity: 0, y: 16 }}
              animate={openingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.8, delay: reducedMotion ? 0 : 0.48, ease: [0.76, 0, 0.24, 1] }}
            >
              <p className="mt-3 max-w-[46ch] text-base leading-7 text-white/60">
                CURRENTLY FOURTH YEAR STUDENT AT PHINMA CAGAYAN DE ORO COLLEGE, SPECIALIZING IN SYSTEM DEVELOPMENT AND DIGITAL ARTS.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <a
                  href="#projects"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("projects");
                  }}
                  className="hero-magic-button"
                >
                  <span>View Projects</span>
                </a>
                <a
                  href="/resume.pdf"
                  download="Shaun-Michael-T-Belono-Ac-Resume.pdf"
                  aria-label={resumeDownloadState === "loading" ? "Downloading resume PDF" : resumeDownloadState === "done" ? "Resume downloaded" : "Download resume PDF"}
                  onClick={handleResumeDownload}
                  className={`hero-shimmer-button ${resumeDownloadState !== "idle" ? `busy ${resumeDownloadState}` : ""}`}
                >
                  <svg className="hero-resume-loader" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 3a9 9 0 1 0 9 9" />
                  </svg>
                  <svg className="hero-resume-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M9 12l2 2l4-4" />
                  </svg>
                  <span>Download Resume</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
          <BookPageSection id="profile" className="rounded-t-[3rem] shadow-[0_-24px_80px_rgba(8,17,31,0.48)]">
            <div className="mb-10 w-full text-center sm:mb-12" data-reveal="up">
              <h2 className="text-5xl font-bold uppercase leading-none tracking-[-0.08em] text-slate-700 sm:text-6xl lg:text-7xl">Profile</h2>
            </div>
            <div className="mx-auto max-w-7xl">
              <div className="flex justify-center">
                <div className="w-full max-w-4xl">
                  <MacbookScroll
                  compact
                  showGradient={false}
                  badge={<div className="flex items-center gap-2"><img src="/phinma.png" alt="PHINMA Cagayan de Oro College logo" className="h-8 w-8 object-contain" /><img src="/logo.png" alt="Shaun Michael T. Belono-Ac logo" className="h-8 w-8 object-contain brightness-0 invert" /></div>}
                  screen={
                    <div
                      className="flex h-full flex-col overflow-visible bg-[#0b0a0e] text-white antialiased [backface-visibility:hidden]"
                      style={{
                        backgroundImage: "linear-gradient(rgba(7, 9, 12, 0.52), rgba(7, 9, 12, 0.72)), url('/laptop-screen.jpg')",
                        backgroundPosition: "center",
                        backgroundSize: "cover",
                      }}
                    >
                      <div className="flex h-7 shrink-0 items-center gap-2 border-b border-white/10 bg-[#3a3a3c]/95 px-2.5 text-white/60">
                        <div className="flex shrink-0 items-center gap-1.5 text-[8px] font-semibold">
                          <span className="relative h-3 w-4 rounded-[2px] border border-white/55" aria-hidden="true">
                            <i className="absolute inset-y-0 left-1/2 w-px bg-white/45" />
                          </span>
                          <Tooltip
                            panelClassName="w-[min(15rem,calc(100vw-1.5rem))]"
                            content={
                              <LaptopTooltipCard title="Private">
                                A focused portfolio view with the laptop presentation isolated from the rest of the page.
                              </LaptopTooltipCard>
                            }
                          >
                            <span className="cursor-help rounded-sm px-0.5 hover:bg-white/10">Private</span>
                          </Tooltip>
                        </div>
                        <div className="flex min-w-0 flex-1 justify-center">
                          <div className="flex h-5 min-w-0 w-[58%] items-center justify-center gap-1 rounded-md bg-black px-2 text-[7px] font-semibold text-white/85">
                            <span className="text-[10px] leading-none text-white/65" aria-hidden="true">⌕</span>
                            <span className="truncate">Shaun Michael T. Belono-Ac</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-[11px] leading-none" aria-hidden="true">
                          <span>↓</span>
                          <span>□↑</span>
                          <span className="text-[15px]">+</span>
                          <span className="text-[10px]">▣</span>
                        </div>
                      </div>
                      <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.08] ring-1 ring-white/15">
                            <img src="/logo.png" alt="SHN logo" className="h-7 w-7 object-contain brightness-0 invert" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[17px] font-semibold leading-none tracking-[-0.04em]">
                              <span>Shaun Michael T. Belono-Ac.</span>
                            </h3>
                            <p className="mt-1 text-[8px] leading-none text-white/60">Fourth-year IT student · PHINMA CDO College</p>
                          </div>
                        </div>
                        <div className="mt-3 space-y-2 text-[9px] leading-[1.3] text-white/75">
                          <Tooltip
                            containerClassName="block w-full rounded-md focus-visible:ring-1 focus-visible:ring-white/40"
                            panelClassName="w-[min(30rem,calc(100vw-1.5rem))]"
                            content={
                              <LaptopTooltipCard title="System Development and Digital Arts">
                                {profileIntro}
                              </LaptopTooltipCard>
                            }
                          >
                            <p className="cursor-help rounded-md transition-colors hover:bg-white/[0.04]">{profileIntro}</p>
                          </Tooltip>
                          <Tooltip
                            containerClassName="block w-full rounded-md focus-visible:ring-1 focus-visible:ring-white/40"
                            panelClassName="w-[min(30rem,calc(100vw-1.5rem))]"
                            content={
                              <LaptopTooltipCard title="Internship direction">
                                {profileGoal}
                              </LaptopTooltipCard>
                            }
                          >
                            <p className="cursor-help rounded-md text-white/60 transition-colors hover:bg-white/[0.04]">{profileGoal}</p>
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  }
                  />
                </div>
              </div>
            </div>
          </BookPageSection>

          <BookPageSection id="projects">
            <SectionHeading
              title="Projects I Built."
              sparkles
            />
            <SwipeProjectShowcase projects={projects} />
          </BookPageSection>

          <section id="experience" className="border-t border-white/10 py-24">
            <SectionHeading
              title="Certifications I’ve Earned."
            />
            <CertificateHoverLinks certificates={certificateEntries} />
          </section>

          <BookPageSection id="strengths">
            <SectionHeading
              title="What I Can Bring."
            />
            <SwipeChecklist
              items={[
                "Curiosity that turns into independent learning",
                "A practical approach to problem-solving",
                "Care for clear interfaces and useful details",
                "Willingness to learn from a professional team",
              ]}
              backgroundImages={whatIBringWorkspaceImages}
            />
          </BookPageSection>

          <section id="contact" className="relative left-1/2 w-screen -translate-x-1/2 bg-lime-300 px-6 py-24 text-[#08111f] sm:px-10 lg:px-16">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-16 py-6 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-20" data-reveal="up">
                <div>
                  <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.06em] text-[#08111f] sm:text-6xl">Have an inquiry? Let&apos;s connect.</h2>
                  <p className="mt-6 max-w-xl text-base leading-7 text-[#08111f]/70">I am currently open to internship opportunities where I can contribute, learn from a team, and grow through real-world work.</p>
                </div>
                <div className="flex min-w-0 flex-wrap items-end gap-x-6 gap-y-6 lg:gap-x-10 lg:gap-y-7">
                  <p className="mb-1 basis-full text-xs font-bold uppercase tracking-[0.24em] text-[#08111f]/60">Find me online</p>
                  <ContactRevealLink href="https://instagram.com/shaunknowsthedrill_?rpxt=MWFnZDU1OW15M3Y3bg%3D%3D" external>INSTAGRAM</ContactRevealLink>
                  <ContactRevealLink href="mailto:belonoacshaun@gmail.com">Email</ContactRevealLink>
                  <ContactRevealLink href="tel:+639361470082">Phone</ContactRevealLink>
                  <ContactRevealLink href="https://www.linkedin.com/in/shaun-michael-belonoac" external>LinkedIn</ContactRevealLink>
                  <ContactRevealLink href="https://github.com/shaun-algo" external>GitHub</ContactRevealLink>
                  <ContactRevealLink href="https://www.facebook.com/shaun.michael.belono.ac/" external>Facebook</ContactRevealLink>
                </div>
              </div>
            </div>
          </section>

          <footer className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden border-t border-white/10 bg-[#0a0a0b] px-6 pb-8 pt-16 text-slate-300 sm:px-10 lg:px-16">
            <div className="relative z-10 mx-auto max-w-7xl">
              <div className="grid gap-14 lg:grid-cols-[0.9fr_1.7fr] lg:gap-20">
                <div className="flex flex-col justify-between gap-10">
                  <button type="button" onClick={() => scrollToSection("home")} className="w-fit">
                    <img src="/logo.png" alt="Shaun Michael T. Belono-Ac" className="h-10 w-auto max-w-[7rem] object-contain brightness-0 invert" />
                  </button>
                  <div>
                    <p className="text-sm text-white/45">© 2026 Shaun Michael T. Belono-Ac</p>
                    <p className="mt-2 max-w-xs text-xs leading-5 text-white/25">Built with practical systems, thoughtful details, and room to keep learning.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4 sm:gap-x-10">
                  <FooterColumn title="Pages">
                    <FooterButton onClick={() => scrollToSection("profile")}>Profile</FooterButton>
                    <FooterButton onClick={() => scrollToSection("projects")}>Projects</FooterButton>
                    <FooterButton onClick={() => scrollToSection("contact")}>Contact</FooterButton>
                  </FooterColumn>
                  <FooterColumn title="Socials">
                    <FooterLink href="https://instagram.com/shaunknowsthedrill_?rpxt=MWFnZDU1OW15M3Y3bg%3D%3D" external>INSTA</FooterLink>
                    <FooterLink href="https://www.linkedin.com/in/shaun-michael-belonoac" external>LinkedIn</FooterLink>
                    <FooterLink href="https://github.com/shaun-algo" external>GitHub</FooterLink>
                    <FooterLink href="https://www.facebook.com/shaun.michael.belono.ac/" external>Facebook</FooterLink>
                  </FooterColumn>
                  <FooterColumn title="Details">
                    <FooterButton onClick={() => scrollToSection("experience")}>Certifications</FooterButton>
                    <FooterButton onClick={() => scrollToSection("strengths")}>What I Bring</FooterButton>
                  </FooterColumn>
                  <FooterColumn title="Connect">
                    <FooterLink href="mailto:belonoacshaun@gmail.com">Email</FooterLink>
                    <FooterLink href="tel:+639361470082">Phone</FooterLink>
                    <FooterButton onClick={() => scrollToSection("contact")}>Internships</FooterButton>
                  </FooterColumn>
                </div>
              </div>
              <p aria-hidden="true" className="pointer-events-none -mb-10 mt-24 whitespace-nowrap text-[clamp(5rem,18vw,17rem)] font-black leading-[0.68] tracking-[-0.1em] text-white/[0.035]">Shaun Michael</p>
            </div>
          </footer>
        </div>
      </main>

    </div>
  );
}

const CONTACT_LINK_DURATION = 0.25;
const CONTACT_LINK_STAGGER = 0.025;

function ContactRevealLink({
  children,
  href,
  external = false,
}: {
  children: string;
  href: string;
  external?: boolean;
}) {
  const letters = children.split("");

  return (
    <motion.a
      initial="initial"
      whileHover="hovered"
      whileFocus="hovered"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={children}
      className="relative block w-fit max-w-full whitespace-nowrap text-[clamp(2rem,10vw,3.75rem)] font-black uppercase tracking-[-0.06em] text-[#08111f] sm:text-5xl lg:text-6xl"
      style={{ lineHeight: 1.05 }}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="relative block h-[1.05em] w-fit max-w-full overflow-hidden px-[0.06em]">
        <span className="relative block w-fit max-w-full">
          <span className="block">
            {letters.map((letter, index) => (
              <motion.span
                key={`top-${letter}-${index}`}
                variants={{ initial: { y: 0 }, hovered: { y: "-100%" } }}
                transition={{
                  duration: CONTACT_LINK_DURATION,
                  ease: "easeInOut",
                  delay: CONTACT_LINK_STAGGER * index,
                }}
                className="inline-block"
              >
                {letter === " " ? "\u00a0" : letter}
              </motion.span>
            ))}
          </span>
          <span className="absolute inset-0 block text-[#08111f]/45">
            {letters.map((letter, index) => (
              <motion.span
                key={`bottom-${letter}-${index}`}
                variants={{ initial: { y: "100%" }, hovered: { y: 0 } }}
                transition={{
                  duration: CONTACT_LINK_DURATION,
                  ease: "easeInOut",
                  delay: CONTACT_LINK_STAGGER * index,
                }}
                className="inline-block"
              >
                {letter === " " ? "\u00a0" : letter}
              </motion.span>
            ))}
          </span>
        </span>
      </span>
    </motion.a>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-5 text-sm font-semibold text-white/80">{title}</p>
      <div className="flex flex-col items-start gap-3 text-sm text-white/45">{children}</div>
    </div>
  );
}

function FooterButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="transition-colors hover:text-lime-300">
      {children}
    </button>
  );
}

function FooterLink({ children, href, external = false }: { children: string; href: string; external?: boolean }) {
  return (
    <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="transition-colors hover:text-lime-300">
      {children}
    </a>
  );
}

const projectLanguageLogoSources: Record<string, string> = {
  php: "https://cdn.simpleicons.org/php/777BB4",
  mysql: "https://cdn.simpleicons.org/mysql/4479A1",
  html: "https://cdn.simpleicons.org/html5/E34F26",
  html5: "https://cdn.simpleicons.org/html5/E34F26",
  css: "/css-3.svg",
  css3: "/css-3.svg",
  javascript: "https://cdn.simpleicons.org/javascript/F7DF1E",
  unity: "https://cdn.simpleicons.org/unity/FFFFFF",
  "c#": "/csharp.webp",
};

function skillLogoSource(tag: string) {
  return projectLanguageLogoSources[tag.trim().toLowerCase()] ?? null;
}

function languageDisplayTags(tags: string[]) {
  return Array.from(new Set(tags));
}

function SwipeProjectShowcase({ projects }: { projects: Project[] }) {
  const initialDeck = [...projects].reverse();
  const [cards, setCards] = useState<Project[]>(initialDeck);
  const activeProject = cards[cards.length - 1] ?? projects[0];

  if (!activeProject) return null;

  const displayedLanguageTags = languageDisplayTags(activeProject.tags);
  const activeLanguageLogoSources = displayedLanguageTags
    .map(skillLogoSource)
    .filter((source): source is string => Boolean(source));

  const handleSwipe = (title: string) => {
    setCards((currentCards) => {
      const nextCards = currentCards.filter((project) => project.title !== title);
      return nextCards.length > 0 ? nextCards : [...projects].reverse();
    });
  };

  return (
    <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
      <div>
        <div className="relative mx-auto aspect-[16/10] w-full max-w-[42rem]">
          {cards.map((project, index) => (
            <SwipeProjectCard
              key={project.title}
              project={project}
              cards={cards}
              cardIndex={index}
              onSwipe={handleSwipe}
            />
          ))}
        </div>

      </div>

      <motion.div
        key={activeProject.title}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        aria-live="polite"
        className="min-w-0"
      >
        <TextGenerateEffect
          words={activeProject.description}
          className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg"
        />

        <div className="mt-7 space-y-6 border-t border-white/10 pt-6">
          <div>
            <TextGenerateEffect
              words="PROJECT FOCUS"
              duration={0.22}
              staggerDelay={0.06}
              className="text-[10px] font-bold uppercase leading-5 tracking-[0.2em] text-slate-500"
            />
            <TextGenerateEffect
              words={activeProject.detail}
              className="mt-2 text-base leading-8 text-slate-200 sm:text-lg"
            />
          </div>
          <div className="text-center xl:text-left">
            <TextGenerateEffect
              words="LANGUAGES USED"
              duration={0.22}
              staggerDelay={0.06}
              className="text-center text-[10px] font-bold uppercase leading-5 tracking-[0.2em] text-slate-500 xl:text-left"
            />
            <div className="mt-3 flex w-full justify-center xl:justify-start">
              <LogoRolodex
                labels={displayedLanguageTags}
                preloadSources={activeLanguageLogoSources}
                items={displayedLanguageTags.map((tag) => {
                  const source = skillLogoSource(tag);
                  return (
                    <LogoItem key={tag} className="bg-[#0d192b] text-white shadow-inner shadow-black/20">
                      {source ? (
                        <img src={source} alt={`${tag} logo`} className="h-20 w-20 object-contain" loading="eager" decoding="async" />
                      ) : (
                        <span className="text-xl font-bold">{tag}</span>
                      )}
                    </LogoItem>
                  );
                })}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
function SwipeProjectCard({
  project,
  cards,
  cardIndex,
  onSwipe,
}: {
  project: Project;
  cards: Project[];
  cardIndex: number;
  onSwipe: (title: string) => void;
}) {
  const x = useMotionValue(0);
  const dragControls = useDragControls();
  const rotateRaw = useTransform(x, [-180, 180], [-16, 16]);
  const opacity = useTransform(x, [-180, 0, 180], [0, 1, 0]);
  const frontProject = cards[cards.length - 1];
  const isFront = frontProject?.title === project.title;
  const Icon = project.icon;
  const accent = accentClasses[project.accent];
  const rotate = useTransform(() => {
    const offset = isFront ? 0 : cardIndex % 2 ? 5 : -5;
    return `${rotateRaw.get() + offset}deg`;
  });

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isFront) dragControls.start(event, { distanceThreshold: 0 });
  };

  const handleDragEnd = () => {
    if (Math.abs(x.get()) > 60) onSwipe(project.title);
  };

  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: isFront ? cards.length : cardIndex }}>
      <motion.div
        draggable={false}
        role="img"
        aria-hidden={!isFront}
        aria-label={isFront ? `${project.title} project preview` : undefined}
        onPointerDown={handlePointerDown}
        className="relative aspect-[16/10] w-[min(100%,40rem)] origin-bottom touch-pan-y select-none overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#0d192b] shadow-2xl shadow-black/45 hover:cursor-grab active:cursor-grabbing"
        style={{
          pointerEvents: isFront ? "auto" : "none",
          x,
          opacity,
          rotate,
        }}
        animate={{
          scale: isFront ? 1 : 0.965,
          y: isFront ? 0 : cardIndex % 2 ? 7 : -7,
        }}
        drag={isFront ? "x" : false}
        dragDirectionLock
        dragControls={dragControls}
        dragListener={false}
        dragMomentum={false}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={isFront ? project.imageAlt ?? `${project.title} preview` : ""}
            fill
            sizes="(max-width: 1024px) 92vw, 40rem"
            className="pointer-events-none object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-white/[0.08] via-[#0d192b] to-black/30 px-8 text-center text-slate-500">
            <span className={`flex h-16 w-16 items-center justify-center rounded-2xl ${accent.icon}`}><Icon size={28} /></span>
            <span className="text-xs font-semibold uppercase tracking-[0.22em]">{project.title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08111f] via-[#08111f]/15 to-white/[0.08]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 pt-24">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-300/80">{project.category}</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">{project.title}</p>
        </div>
      </motion.div>
    </div>
  );
}
